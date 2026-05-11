(function () {
  // Chaves no localStorage (via StorageLayer)
  const KEYS = {
    clinics: "adminClinics",
    users: "adminUsers",
    rules: "adminRules",
    templates: "adminNotificationTemplates"
  };

  function readList(key, fallback = []) {
    const s = StorageLayer.read();
    const v = s[key];
    return Array.isArray(v) ? v : fallback;
  }
  function writeList(key, list) {
    StorageLayer.patch({ [key]: list });
    return list;
  }

  function ensureSeed() {
    const s = StorageLayer.read();

    if (!Array.isArray(s[KEYS.clinics])) {
      StorageLayer.patch({
        [KEYS.clinics]: [
          { id: "cl1", name: "Clínica Vida+ (Centro)", cnpj: "00.000.000/0000-00", status: "verified", active: true, accessibility: ["Rampa/Elevador","Banheiro Adaptado","Atend. Prioritário"] },
          { id: "cl2", name: "OrthoCare (Zona Sul)", cnpj: "11.111.111/1111-11", status: "pending", active: false, accessibility: ["Vaga PCD","Equipamentos Adapt."] }
        ]
      });
    }

    if (!Array.isArray(s[KEYS.users])) {
      StorageLayer.patch({
        [KEYS.users]: [
          { id: "u1", name: "Maria Silva", email: "maria@email.com", role: "user", status: "active" },
          { id: "u2", name: "João Souza", email: "joao@email.com", role: "user", status: "active" }
        ]
      });
    }

    if (!s[KEYS.rules]) {
      StorageLayer.patch({
        [KEYS.rules]: {
          pcdPriorityEnabled: true,
          requirePCDProfileForPriority: true,
          allowClinicOverride: true
        }
      });
    }

    if (!s[KEYS.templates]) {
      StorageLayer.patch({
        [KEYS.templates]: {
          email: { enabled: true, subject: "Lembrete de consulta", body: "Olá, {NOME}. Sua consulta é em {DATA} às {HORA}." },
          sms: { enabled: true, body: "Consulta {DATA} {HORA}. Chegue com antecedência." },
          whatsapp: { enabled: false, body: "Olá {NOME}! Lembrete: consulta {DATA} {HORA}." },
          push: { enabled: true, body: "Lembrete: consulta em breve." },
          libras: { enabled: false, body: "Conteúdo em Libras (link)" }
        }
      });
    }
  }

  function id(prefix) {
    return prefix + "_" + Math.random().toString(16).slice(2);
  }

  window.AdminData = {
    KEYS,
    ensureSeed,

    // Clinics
    listClinics() { return readList(KEYS.clinics); },
    saveClinics(list) { return writeList(KEYS.clinics, list); },
    createClinic(payload) {
      const list = readList(KEYS.clinics);
      const item = { id: id("cl"), status: "pending", active: false, accessibility: [], ...payload };
      writeList(KEYS.clinics, [item, ...list]);
      return item;
    },

    // Users
    listUsers() { return readList(KEYS.users); },
    saveUsers(list) { return writeList(KEYS.users, list); },
    createUser(payload) {
      const list = readList(KEYS.users);
      const item = { id: id("u"), role: "user", status: "active", ...payload };
      writeList(KEYS.users, [item, ...list]);
      return item;
    },

    // Rules
    getRules() {
      const s = StorageLayer.read();
      return s[KEYS.rules] || {};
    },
    saveRules(rules) {
      StorageLayer.patch({ [KEYS.rules]: rules });
      return rules;
    },

    // Templates
    getTemplates() {
      const s = StorageLayer.read();
      return s[KEYS.templates] || {};
    },
    saveTemplates(t) {
      StorageLayer.patch({ [KEYS.templates]: t });
      return t;
    }
  };
})();