window.SchedulingData = (() => {
  const DB_KEY = "db";
  const APPTS_KEY = "appointments";

  function seedDbIfMissing() {
    const s = StorageLayer.read();
    if (s[DB_KEY]?.clinics?.length) return;

    const db = {
      clinics: [
        {
          id: "cl_sp_centro_vida",
          name: "Clínica Vida+ (Centro)",
          city: "São Paulo",
          district: "Centro",
          address: "Rua Exemplo, 100",
          phone: "(11) 3000-0000",
          telemedicine: true,
          accessibility: ["Rampa/Elevador", "Banheiro Adaptado", "Atend. Prioritário", "Intérprete Libras"],
          specialties: ["Cardiologia", "Clínico Geral", "Endocrinologia"],
          doctors: ["Dra. Ana Souza", "Dr. Bruno Silva"],
          active: true
        },
        {
          id: "cl_sp_zs_orthocare",
          name: "OrthoCare (Zona Sul)",
          city: "São Paulo",
          district: "Santo Amaro",
          address: "Av. Modelo, 2000",
          phone: "(11) 4000-0000",
          telemedicine: false,
          accessibility: ["Vaga PCD", "Equipamentos Adapt.", "Banheiro Adaptado"],
          specialties: ["Ortopedia", "Fisioterapia"],
          doctors: ["Dr. Carlos Lima"],
          active: true
        }
      ],

      // dados editáveis por clínica
      clinicData: {
        // [clinicId]: { specialties:[], doctors:[], availability:{...}, telemedicine:true/false, accessibility:[] }
      },

      // ligação do usuário clinic logado com uma clinicId
      clinicAccounts: {
        // "email@clinic.com": { clinicId: "cl_sp_centro_vida" }
      }
    };

    StorageLayer.patch({ [DB_KEY]: db });
  }

  function ensureAppointmentsArray() {
    const s = StorageLayer.read();
    if (!Array.isArray(s[APPTS_KEY])) StorageLayer.patch({ [APPTS_KEY]: [] });
  }

  function getDb() {
    seedDbIfMissing();
    return StorageLayer.read()[DB_KEY];
  }

  function setDb(db) {
    StorageLayer.patch({ [DB_KEY]: db });
  }

  function getClinics() {
    const db = getDb();
    return (db.clinics || []).filter(c => c.active !== false);
  }

  function getClinicById(clinicId) {
    const db = getDb();
    return (db.clinics || []).find(c => c.id === clinicId) || null;
  }

  function getClinicData(clinicId) {
    const db = getDb();
    db.clinicData = db.clinicData || {};
    if (!db.clinicData[clinicId]) {
      db.clinicData[clinicId] = {
        specialties: [],
        doctors: [],
        availability: {
          // simples: dias habilitados
          mon: true, tue: true, wed: true, thu: true, fri: true, sat: false, sun: false,
          start: "08:00",
          end: "17:00",
          slotMinutes: 30
        },
        telemedicine: false,
        accessibility: []
      };
      setDb(db);
    }
    return db.clinicData[clinicId];
  }

  // Atualiza o catálogo público da clínica com base em clinicData
  function syncClinicToPublicCatalog(clinicId) {
    const db = getDb();
    const clinic = (db.clinics || []).find(c => c.id === clinicId);
    if (!clinic) return;

    const data = getClinicData(clinicId);

    clinic.specialties = data.specialties.length ? [...data.specialties] : (clinic.specialties || []);
    clinic.doctors = data.doctors.length ? [...data.doctors] : (clinic.doctors || []);
    clinic.telemedicine = !!data.telemedicine;
    clinic.accessibility = data.accessibility.length ? [...data.accessibility] : (clinic.accessibility || []);

    setDb(db);
  }

  // vínculo do clinic logado -> clinicId
  function ensureClinicAccountLink(email) {
    const db = getDb();
    db.clinicAccounts = db.clinicAccounts || {};

    if (!db.clinicAccounts[email]) {
      // padrão: primeira clínica do catálogo (para protótipo)
      const first = (db.clinics || [])[0];
      if (!first) throw new Error("Não há clínicas no catálogo para vincular.");
      db.clinicAccounts[email] = { clinicId: first.id };
      setDb(db);
    }
    return db.clinicAccounts[email].clinicId;
  }

  function getNextDates(days = 8) {
    const out = [];
    const d = new Date();
    for (let i = 0; i < days; i++) {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      out.push(x.toISOString().slice(0, 10));
    }
    return out;
  }

  function getDefaultTimes() {
    return ["08:00", "09:30", "11:00", "14:00", "15:30", "17:00"];
  }

  function uniqueSorted(arr) {
    return [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }

  function getFiltersCatalog() {
    const clinics = getClinics();
    const specialties = uniqueSorted(clinics.flatMap(c => c.specialties || []));
    const doctors = uniqueSorted(clinics.flatMap(c => c.doctors || []));
    const cities = uniqueSorted(clinics.map(c => c.city));
    const districts = uniqueSorted(clinics.map(c => `${c.city} • ${c.district}`));
    return { specialties, doctors, cities, districts };
  }

  function clinicMatchesFilters(clinic, filters) {
    const mode = filters.mode || "especialidade";
    const q = (filters.q || "").toLowerCase().trim();
    const acc = Array.isArray(filters.accessibility) ? filters.accessibility : [];
    const city = (filters.city || "").trim();
    const district = (filters.district || "").trim();
    const tele = !!filters.telemedicine;

    const accOk = !acc.length || acc.every(a => (clinic.accessibility || []).includes(a));
    const cityOk = !city || clinic.city === city;
    const districtOk = !district || `${clinic.city} • ${clinic.district}` === district;
    const teleOk = !tele || clinic.telemedicine === true;

    const hay = `${clinic.name} ${clinic.city} ${clinic.district} ${(clinic.specialties || []).join(" ")} ${(clinic.doctors || []).join(" ")}`.toLowerCase();

    let qOk = true;
    if (q) {
      if (mode === "especialidade") qOk = (clinic.specialties || []).some(s => s.toLowerCase().includes(q)) || hay.includes(q);
      else if (mode === "medico") qOk = (clinic.doctors || []).some(d => d.toLowerCase().includes(q)) || hay.includes(q);
      else if (mode === "localidade") qOk = `${clinic.city} ${clinic.district}`.toLowerCase().includes(q) || hay.includes(q);
      else if (mode === "telemedicina") qOk = clinic.telemedicine === true && hay.includes(q || "");
      else qOk = hay.includes(q);
    }

    const modeOk = mode !== "telemedicina" ? true : clinic.telemedicine === true;

    return accOk && cityOk && districtOk && teleOk && qOk && modeOk;
  }

  return {
    seedDbIfMissing,
    ensureAppointmentsArray,
    getDb,
    setDb,
    getClinics,
    getClinicById,
    getClinicData,
    syncClinicToPublicCatalog,
    ensureClinicAccountLink,
    getNextDates,
    getDefaultTimes,
    getFiltersCatalog,
    clinicMatchesFilters
  };
})();