(function () {
  function getState() { return StorageLayer.read(); }

  function getClinicDraft() {
    const s = getState();
    return s.clinicOnboardingDraft || null;
  }
  function setClinicDraft(d) {
    StorageLayer.patch({ clinicOnboardingDraft: d });
    return d;
  }
  function clearClinicDraft() {
    StorageLayer.patch({ clinicOnboardingDraft: null });
  }

  function getClinicProfile() {
    const s = getState();
    return s.clinicProfile || null; // perfil da clínica ativada
  }
  function setClinicProfile(p) {
    StorageLayer.patch({ clinicProfile: p });
    return p;
  }

  function getClinicQueue() {
    const s = getState();
    return Array.isArray(s.clinicQueue) ? s.clinicQueue : [];
  }
  function setClinicQueue(q) {
    StorageLayer.patch({ clinicQueue: q });
    return q;
  }

  function ensureClinicSeed() {
    const s = getState();

    if (!s.clinicQueue || !Array.isArray(s.clinicQueue) || s.clinicQueue.length === 0) {
      StorageLayer.patch({
        clinicQueue: [
          { id: "q1", time: "09:00", name: "Ana S.", pcd: true, pcdType: "Visual", status: "espera" },
          { id: "q2", time: "09:30", name: "Carlos M.", pcd: true, pcdType: "Motora", status: "espera" },
          { id: "q3", time: "10:00", name: "João Pereira", pcd: false, pcdType: "", status: "espera" },
          { id: "q4", time: "10:30", name: "Maria Santos", pcd: false, pcdType: "", status: "espera" }
        ]
      });
    }

    if (!s.clinicMetrics) {
      StorageLayer.patch({
        clinicMetrics: {
          pcdPerMonth: 12,
          satisfactionPCD: 94,
          mostCommon: "Teclado/Interface simples",
          extraResources: 3
        }
      });
    }
  }

  window.ClinicData = {
    getClinicDraft,
    setClinicDraft,
    clearClinicDraft,
    getClinicProfile,
    setClinicProfile,
    getClinicQueue,
    setClinicQueue,
    ensureClinicSeed
  };
})();