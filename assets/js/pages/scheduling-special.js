(function () {
  const s0 = StorageLayer.read();
  if (!Array.isArray(s0.appointments)) StorageLayer.patch({ appointments: [] });

  const s = StorageLayer.read();
  const draft = s.bookingDraft;

  const form = document.getElementById("sForm");
  const summary = document.getElementById("summary");

  if (!draft || !draft.date || !draft.time) {
    location.href = "/agendamento/data-hora.html";
    return;
  }

  if (summary) {
    summary.innerHTML = `
      <div><strong>Clínica:</strong> <span class="muted">${draft.clinic}</span></div>
      <div><strong>Data/Hora:</strong> <span class="muted">${draft.date} • ${draft.time}</span></div>
      <div><strong>Prioridade:</strong> <span class="muted">${draft.priorityPCD ? "Ativada" : "Não"}</span></div>
    `;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const specialInfo = (form.info.value || "").trim();

    const store = StorageLayer.read();
    const appts = Array.isArray(store.appointments) ? store.appointments : [];

    const id = "apt_" + Math.random().toString(16).slice(2);

    const item = {
      id,
      clinic: draft.clinic,
      clinicId: draft.clinicId,
      specialty: draft.specialty || "",
      doctor: draft.doctor || "",
      date: draft.date,
      time: draft.time,
      priorityPCD: !!draft.priorityPCD,
      specialInfo,
      status: "upcoming",
      createdAt: new Date().toISOString()
    };

    StorageLayer.patch({
      appointments: [item, ...appts],
      lastConfirmedAppointmentId: id
    });

    location.href = "/agendamento/confirmado.html";
  });
})();