(function () {
  SchedulingData.seedDbIfMissing();
  SchedulingData.ensureAppointmentsArray();

  const DB_KEY = "db";
  const APPTS_KEY = "appointments";

  const DISABILITIES = ["Motora", "Visual", "Auditiva", "Intelectual", "TEA", "Múltipla"];

  function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function ageBucket(age) {
    if (age <= 17) return "0-17";
    if (age <= 29) return "18-29";
    if (age <= 44) return "30-44";
    if (age <= 59) return "45-59";
    return "60+";
  }

  function seedFictitiousData(force = false) {
    const s = StorageLayer.read();
    const db = s[DB_KEY] || SchedulingData.getDb();

    const already = !!db.__seededAdminV3;
    if (already && !force) return;

    db.clinics = Array.isArray(db.clinics) ? db.clinics : [];

    // garante um conjunto maior de clínicas (sem duplicar)
    const extraClinics = [
      { id: "cl_sp_zn_auditus", name: "Centro Auditivo Aurora (Zona Norte)", city:"São Paulo", district:"Santana", address:"Rua do Som, 45", phone:"(11) 3555-5555", telemedicine:true, accessibility:["Rampa/Elevador","Atend. Prioritário","Intérprete Libras"], specialties:["Otorrinolaringologia","Fonoaudiologia"], doctors:["Dra. Marina Azevedo"], active:true },
      { id: "cl_sp_leste_neuro", name: "NeuroBem (Zona Leste)", city:"São Paulo", district:"Tatuapé", address:"Rua Saúde, 800", phone:"(11) 3222-1000", telemedicine:true, accessibility:["Rampa/Elevador","Banheiro Adaptado"], specialties:["Neurologia","Psiquiatria"], doctors:["Dr. Paulo Nunes","Dra. Camila Rocha"], active:true },
      { id: "cl_sp_oeste_visao", name: "Visão Clara (Zona Oeste)", city:"São Paulo", district:"Lapa", address:"Av. Vista, 120", phone:"(11) 3111-9090", telemedicine:false, accessibility:["Vaga PCD","Banheiro Adaptado"], specialties:["Oftalmologia"], doctors:["Dra. Bruna Torres"], active:true },
      { id: "cl_sp_sul_respira", name: "Respira+ (Zona Sul)", city:"São Paulo", district:"Jabaquara", address:"Rua Ar, 33", phone:"(11) 3003-3030", telemedicine:true, accessibility:["Rampa/Elevador","Atend. Prioritário"], specialties:["Pneumologia","Clínico Geral"], doctors:["Dr. Lucas Prado","Dra. Elisa Mota"], active:true },
      { id: "cl_sp_centro_vida2", name: "Clínica BemViver (Centro)", city:"São Paulo", district:"Sé", address:"Rua Central, 12", phone:"(11) 2999-0000", telemedicine:true, accessibility:["Rampa/Elevador","Banheiro Adaptado","Atend. Prioritário"], specialties:["Clínico Geral","Endocrinologia"], doctors:["Dr. Renato Alves"], active:true },
      { id: "cl_sp_abc_ortho", name: "Ortho ABC (Santo André)", city:"Santo André", district:"Centro", address:"Av. ABC, 210", phone:"(11) 2333-2323", telemedicine:false, accessibility:["Vaga PCD"], specialties:["Ortopedia","Fisioterapia"], doctors:["Dra. Juliana Pires","Dr. Vitor Lima"], active:true }
    ];
    const ids = new Set(db.clinics.map(c => c.id));
    extraClinics.forEach(c => { if (!ids.has(c.id)) db.clinics.push(c); });

    // users/patients
    const firstNames = ["Ana","Bruno","Carla","Diego","Ester","Felipe","Giovana","Henrique","Isabela","João","Karen","Luiz","Mariana","Nicolas","Olivia","Paulo","Rafaela","Sofia","Thiago","Valentina"];
    const lastNames = ["Silva","Souza","Oliveira","Santos","Pereira","Costa","Rodrigues","Almeida","Ferreira","Gomes"];
    const users = [];

    for (let i = 1; i <= 80; i++) {
      const name = `${randItem(firstNames)} ${randItem(lastNames)}`;
      const age = randInt(16, 82);
      const pcd = Math.random() < 0.42; // mais PCD para visual
      const disabilityType = pcd ? randItem(DISABILITIES) : "";
      users.push({
        id: `u_seed_${i}`,
        role: "user",
        name,
        email: `user${i}@mail.com`,
        active: true,
        age,
        pcd,
        disabilityType
      });
    }
    db.users = users;

    // appointments
    const clinics = db.clinics;
    const clinicIds = clinics.map(c => c.id);
    const allSpecialties = [...new Set(clinics.flatMap(c => c.specialties || []))];

    const appointments = [];
    for (let i = 1; i <= 220; i++) {
      const clinicId = randItem(clinicIds);
      const clinic = clinics.find(c => c.id === clinicId);
      const user = randItem(users);

      const teleAllowed = !!clinic?.telemedicine;
      const type = teleAllowed && Math.random() < 0.55 ? "telemedicina" : "presencial";
      const specialty = randItem((clinic?.specialties || []).length ? clinic.specialties : allSpecialties);

      appointments.push({
        id: `ap_seed_${i}`,
        clinicId,
        clinicName: clinic?.name,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userPCD: !!user.pcd,
        userAge: user.age,
        userDisabilityType: user.disabilityType || "",
        specialty,
        type,
        createdAt: new Date(Date.now() - randInt(0, 120) * 86400000).toISOString()
      });
    }

    db.__seededAdminV3 = true;
    StorageLayer.patch({ [DB_KEY]: db, [APPTS_KEY]: appointments });
  }

  function getData() {
    const s = StorageLayer.read();
    const db = s[DB_KEY] || SchedulingData.getDb();
    const appts = Array.isArray(s[APPTS_KEY]) ? s[APPTS_KEY] : [];
    const clinics = Array.isArray(db.clinics) ? db.clinics : [];
    const users = Array.isArray(db.users) ? db.users : [];
    return { db, clinics, users, appts };
  }

  function countDoctorsForClinic(clinic) {
    const docs = Array.isArray(clinic.doctors) ? clinic.doctors : [];
    return docs.length;
  }

  function withinLastDays(iso, days) {
    if (!days || days >= 9999) return true;
    const t = new Date(iso).getTime();
    const limit = Date.now() - days * 86400000;
    return t >= limit;
  }

  function getFiltersEls() {
    return {
      fClinic: document.getElementById("fClinic"),
      fType: document.getElementById("fType"),
      fSpecialty: document.getElementById("fSpecialty"),
      fPcd: document.getElementById("fPcd"),
      fDisability: document.getElementById("fDisability"),
      fAge: document.getElementById("fAge"),
      fDays: document.getElementById("fDays"),
      fQuery: document.getElementById("fQuery")
    };
  }

  function readFilters() {
    const el = getFiltersEls();
    return {
      clinicId: el.fClinic?.value || "",
      type: el.fType?.value || "",
      specialty: el.fSpecialty?.value || "",
      pcd: el.fPcd?.value || "",
      disability: el.fDisability?.value || "",
      ageBucket: el.fAge?.value || "",
      days: Number(el.fDays?.value || 9999),
      query: (el.fQuery?.value || "").toLowerCase().trim()
    };
  }

  function applyFilters({ clinics, users, appts }, filters) {
    const apptsFiltered = appts.filter(a => {
      if (!withinLastDays(a.createdAt, filters.days)) return false;
      if (filters.clinicId && a.clinicId !== filters.clinicId) return false;
      if (filters.type && a.type !== filters.type) return false;
      if (filters.specialty && a.specialty !== filters.specialty) return false;

      if (filters.pcd === "pcd" && !a.userPCD) return false;
      if (filters.pcd === "nao_pcd" && a.userPCD) return false;

      if (filters.disability && (a.userDisabilityType || "") !== filters.disability) return false;

      if (filters.ageBucket) {
        const b = ageBucket(Number(a.userAge ?? 0));
        if (b !== filters.ageBucket) return false;
      }

      if (filters.query) {
        const hay = `${a.userName || ""} ${a.userEmail || ""}`.toLowerCase();
        if (!hay.includes(filters.query)) return false;
      }

      return true;
    });

    // usuários que aparecem nas consultas filtradas (para gráficos/stack)
    const userIds = new Set(apptsFiltered.map(a => a.userId));
    const usersFiltered = users.filter(u => userIds.has(u.id));

    // clínicas que aparecem nas consultas filtradas
    const clinicIds = new Set(apptsFiltered.map(a => a.clinicId));
    const clinicsFiltered = clinics.filter(c => clinicIds.has(c.id));

    return { clinicsFiltered, usersFiltered, apptsFiltered };
  }

  function fillSelect(el, options, placeholder = "Todas") {
    if (!el) return;
    el.innerHTML = [
      `<option value="">${placeholder}</option>`,
      ...options.map(o => `<option value="${String(o.value)}">${o.label}</option>`)
    ].join("");
  }

  function initFiltersUI() {
    const { clinics, appts } = getData();
    const el = getFiltersEls();

    fillSelect(el.fClinic, clinics.map(c => ({ value: c.id, label: c.name })), "Todas");
    const allSpecialties = [...new Set(appts.map(a => a.specialty).filter(Boolean))].sort();
    fillSelect(el.fSpecialty, allSpecialties.map(s => ({ value: s, label: s })), "Todas");

    fillSelect(el.fDisability, DISABILITIES.map(d => ({ value: d, label: d })), "Todas");

    // listeners
    Object.values(el).forEach(x => x?.addEventListener("input", render));
    Object.values(el).forEach(x => x?.addEventListener("change", render));

    document.getElementById("clearFiltersBtn")?.addEventListener("click", () => {
      if (el.fClinic) el.fClinic.value = "";
      if (el.fType) el.fType.value = "";
      if (el.fSpecialty) el.fSpecialty.value = "";
      if (el.fPcd) el.fPcd.value = "";
      if (el.fDisability) el.fDisability.value = "";
      if (el.fAge) el.fAge.value = "";
      if (el.fDays) el.fDays.value = "30";
      if (el.fQuery) el.fQuery.value = "";
      render();
    });
  }

  // charts
  let chartApptType, chartSpecialties, chartPcd, chartAges;

  function destroyCharts() {
    chartApptType?.destroy?.(); chartApptType = null;
    chartSpecialties?.destroy?.(); chartSpecialties = null;
    chartPcd?.destroy?.(); chartPcd = null;
    chartAges?.destroy?.(); chartAges = null;
  }

  function topNCount(items, keyFn, n = 6) {
    const map = new Map();
    items.forEach(it => {
      const k = keyFn(it);
      if (!k) return;
      map.set(k, (map.get(k) || 0) + 1);
    });
    const sorted = [...map.entries()].sort((a,b) => b[1] - a[1]).slice(0, n);
    return { labels: sorted.map(x => x[0]), values: sorted.map(x => x[1]) };
  }

  function renderCharts(apptsFiltered, usersFiltered) {
    if (!window.Chart) return;

    // 1) Tipo de consulta (pie)
    const tele = apptsFiltered.filter(a => a.type === "telemedicina").length;
    const pres = apptsFiltered.length - tele;
    const ctx1 = document.getElementById("chartApptType");
    if (ctx1) {
      chartApptType?.destroy?.();
      chartApptType = new Chart(ctx1, {
        type: "pie",
        data: {
          labels: ["Presencial", "Telemedicina"],
          datasets: [{ data: [pres, tele], backgroundColor: ["#7c3aed", "#38bdf8"] }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }

    // 2) Especialidades Top 6 (doughnut)
    const topSpec = topNCount(apptsFiltered, a => a.specialty, 6);
    const ctx2 = document.getElementById("chartSpecialties");
    if (ctx2) {
      chartSpecialties?.destroy?.();
      chartSpecialties = new Chart(ctx2, {
        type: "doughnut",
        data: {
          labels: topSpec.labels.length ? topSpec.labels : ["Sem dados"],
          datasets: [{
            data: topSpec.values.length ? topSpec.values : [1],
            backgroundColor: ["#1d4ed8","#38bdf8","#7c3aed","#fde047","#16a34a","#ea580c"]
          }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }

    // 3) PCD vs não PCD (pie)
    const pcdYes = usersFiltered.filter(u => !!u.pcd).length;
    const pcdNo = usersFiltered.length - pcdYes;
    const ctx3 = document.getElementById("chartPcd");
    if (ctx3) {
      chartPcd?.destroy?.();
      chartPcd = new Chart(ctx3, {
        type: "pie",
        data: {
          labels: ["PCD", "Não PCD"],
          datasets: [{ data: [pcdYes, pcdNo], backgroundColor: ["#fde047", "#1d4ed8"] }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }

    // 4) Faixa etária (doughnut)
    const buckets = ["0-17","18-29","30-44","45-59","60+"];
    const counts = buckets.map(b => usersFiltered.filter(u => ageBucket(Number(u.age ?? 0)) === b).length);
    const ctx4 = document.getElementById("chartAges");
    if (ctx4) {
      chartAges?.destroy?.();
      chartAges = new Chart(ctx4, {
        type: "doughnut",
        data: {
          labels: buckets,
          datasets: [{ data: counts, backgroundColor: ["#38bdf8","#7c3aed","#1d4ed8","#16a34a","#ea580c"] }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }
  }

  function renderStacks({ clinicsFiltered, usersFiltered, apptsFiltered }) {
    const clinicsStack = document.getElementById("clinicsStack");
    const patientsStack = document.getElementById("patientsStack");

    if (clinicsStack) {
      clinicsStack.innerHTML = clinicsFiltered.map(c => {
        const my = apptsFiltered.filter(a => a.clinicId === c.id);
        const topSpec = topNCount(my, a => a.specialty, 3);
        const tele = my.filter(a => a.type === "telemedicina").length;
        const pres = my.length - tele;
        const pcd = my.filter(a => a.userPCD).length;

        return `
          <details class="compact">
            <summary>
              <span>${c.name}</span>
              <span class="compact-meta">
                <span class="tag">${countDoctorsForClinic(c)} médicos</span>
                <span class="tag">${my.length} consultas</span>
              </span>
            </summary>
            <div class="compact-body">
              <div><b>Local:</b> ${c.city} • ${c.district}</div>
              <div><b>Telemedicina:</b> ${c.telemedicine ? "Sim" : "Não"}</div>
              <div><b>Consultas:</b> <span class="tag">${pres} presencial</span> <span class="tag">${tele} tele</span></div>
              <div><b>PCD atendidos (estimado):</b> <span class="tag">${pcd}</span></div>
              <div><b>Especialidades mais procuradas:</b> ${topSpec.labels.map((l,i)=>`<span class="tag">${l} (${topSpec.values[i]})</span>`).join(" ") || "—"}</div>
              <div class="muted" style="margin-top:6px"><b>ID:</b> ${c.id}</div>
            </div>
          </details>
        `;
      }).join("") || `<div class="muted">Sem clínicas no filtro.</div>`;
    }

    if (patientsStack) {
      patientsStack.innerHTML = usersFiltered.slice(0, 60).map(u => {
        const my = apptsFiltered.filter(a => a.userId === u.id);
        const clinics = [...new Set(my.map(a => a.clinicName).filter(Boolean))].slice(0, 3);
        const types = topNCount(my, a => a.type, 2);
        const specs = topNCount(my, a => a.specialty, 2);

        return `
          <details class="compact">
            <summary>
              <span>${u.name}</span>
              <span class="compact-meta">
                <span class="tag">${u.age ?? "—"} anos</span>
                ${u.pcd ? `<span class="tag">PCD</span>` : `<span class="tag">Não PCD</span>`}
              </span>
            </summary>
            <div class="compact-body">
              <div><b>Email:</b> ${u.email}</div>
              <div><b>Deficiência:</b> ${u.pcd ? (u.disabilityType || "—") : "—"}</div>
              <div><b>Clínicas usadas:</b> ${clinics.map(c=>`<span class="tag">${c}</span>`).join(" ") || "—"}</div>
              <div><b>Tipos de consulta:</b> ${types.labels.map((l,i)=>`<span class="tag">${l} (${types.values[i]})</span>`).join(" ") || "—"}</div>
              <div><b>Especialidades:</b> ${specs.labels.map((l,i)=>`<span class="tag">${l} (${specs.values[i]})</span>`).join(" ") || "—"}</div>
              <div class="muted" style="margin-top:6px"><b>ID:</b> ${u.id}</div>
            </div>
          </details>
        `;
      }).join("") || `<div class="muted">Sem pacientes no filtro.</div>`;
    }
  }

  function render() {
    const data = getData();
    const filters = readFilters();
    const filtered = applyFilters(data, filters);

    // KPIs
    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = `${v}`; };
    setText("kpiClinics", data.clinics.length);
    setText("kpiDoctors", data.clinics.reduce((acc, c) => acc + countDoctorsForClinic(c), 0));
    setText("kpiPatients", data.users.length);
    setText("kpiAppointments", filtered.apptsFiltered.length);

    destroyCharts();
    renderCharts(filtered.apptsFiltered, filtered.usersFiltered);
    renderStacks(filtered);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("seedBtn")?.addEventListener("click", () => {
      seedFictitiousData(true);
      initFiltersUI(); // re-preenche selects com novos dados
      render();
    });

    seedFictitiousData(false);
    initFiltersUI();
    render();
  });
})();