(function () {
  SchedulingData.seedDbIfMissing();

  // garante appointments array
  const s0 = StorageLayer.read();
  if (!Array.isArray(s0.appointments)) StorageLayer.patch({ appointments: [] });

  const s = StorageLayer.read();
  const email = s.auth?.user?.email || "";
  const clinicId = SchedulingData.ensureClinicAccountLink(email);
  const clinic = SchedulingData.getClinicById(clinicId);

  // atualiza catálogo público com o que a clínica cadastrou
  SchedulingData.syncClinicToPublicCatalog(clinicId);

  const clinicName = document.getElementById("clinicName");
  if (clinicName) clinicName.textContent = clinic?.name || "Dashboard da clínica";

  const appts = (StorageLayer.read().appointments || []).filter(a => a.clinicId === clinicId);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = appts.filter(a => (a.status || "upcoming") === "upcoming");
  const todayAppts = upcoming.filter(a => a.date === today);

  const uniquePatients = new Set(
    appts.map(a => a.patientEmail || a.patientName || a.patientId || "Paciente")
  );

  const kpiUpcoming = document.getElementById("kpiUpcoming");
  const kpiToday = document.getElementById("kpiToday");
  const kpiPatients = document.getElementById("kpiPatients");
  if (kpiUpcoming) kpiUpcoming.textContent = String(upcoming.length);
  if (kpiToday) kpiToday.textContent = String(todayAppts.length);
  if (kpiPatients) kpiPatients.textContent = String(uniquePatients.size);

  const apptsList = document.getElementById("apptsList");
  if (apptsList) {
    if (!upcoming.length) {
      apptsList.innerHTML = `<div class="muted">Nenhuma consulta marcada ainda.</div>`;
    } else {
      apptsList.innerHTML = upcoming
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
        .map(a => `
          <div class="list-item" style="display:flex; justify-content:space-between; gap:12px">
            <div>
              <b>${a.date} • ${a.time}</b>
              <div class="muted">${a.specialty || "—"}${a.doctor ? ` • ${a.doctor}` : ""}</div>
              <div class="muted">Paciente: ${a.patientName || a.patientEmail || "Paciente"}</div>
            </div>
            <div class="pills">
              ${a.priorityPCD ? `<span class="pill pill-strong">Prioridade</span>` : ``}
              ${a.telemedicine ? `<span class="pill">Telemedicina</span>` : ``}
            </div>
          </div>
        `).join("");
    }
  }

  const patientsList = document.getElementById("patientsList");
  if (patientsList) {
    const byPatient = {};
    for (const a of appts) {
      const key = a.patientEmail || a.patientName || a.patientId || "Paciente";
      byPatient[key] = (byPatient[key] || 0) + 1;
    }
    const entries = Object.entries(byPatient);

    patientsList.innerHTML = entries.length
      ? entries.map(([name, count]) => `
          <div class="list-item" style="display:flex; justify-content:space-between; gap:12px">
            <div><b>${name}</b></div>
            <div class="muted">${count} consulta(s)</div>
          </div>
        `).join("")
      : `<div class="muted">Nenhum paciente ainda (crie agendamentos no lado do paciente para aparecer aqui).</div>`;
  }
})();