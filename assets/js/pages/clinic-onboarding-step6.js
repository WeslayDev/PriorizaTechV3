(function () {
  ClinicData.ensureClinicSeed();

  const d = ClinicData.getClinicDraft();
  if (!d) {
    location.href = "step1.html";
    return;
  }

  // ativa “perfil da clínica”
  ClinicData.setClinicProfile({
    id: "clinic_" + Math.random().toString(16).slice(2),
    name: d.name,
    cnpj: d.cnpj,
    address: d.address,
    accessibility: d.accessibility || [],
    team: d.team || [],
    open: d.open,
    close: d.close,
    pcdPriority: !!d.pcdPriority,
    active: true,
    activatedAt: new Date().toISOString()
  });

  ClinicData.clearClinicDraft();
})();