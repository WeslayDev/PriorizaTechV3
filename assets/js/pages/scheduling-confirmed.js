(function () {
  const s = StorageLayer.read();
  const draft = s.bookingDraft;

  const summary = document.getElementById("summary");
  if (!summary) return;

  if (!draft || !draft.date || !draft.time) {
    summary.innerHTML = `<span class="muted">Não foi possível carregar o resumo do agendamento.</span>`;
    return;
  }

  summary.innerHTML = `
    <div><strong>Clínica:</strong> <span class="muted">${draft.clinic}</span></div>
    <div><strong>Data/Hora:</strong> <span class="muted">${draft.date} • ${draft.time}</span></div>
    <div><strong>Médico:</strong> <span class="muted">${draft.doctor || "—"}</span></div>
    <div><strong>Especialidade:</strong> <span class="muted">${draft.specialty || "—"}</span></div>
    <div><strong>Prioridade:</strong> <span class="muted">${draft.priorityPCD ? "Ativada" : "Não"}</span></div>
  `;
})();