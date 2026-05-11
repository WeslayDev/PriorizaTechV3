(function () {
  const s = StorageLayer.read();
  const draft = s.bookingDraft;

  const form = document.getElementById("pForm");
  const box = document.getElementById("msgBox");
  const summary = document.getElementById("summary");

  if (!draft || !draft.date || !draft.time) {
    location.href = "/agendamento/data-hora.html";
    return;
  }

  if (box) {
    box.className = "notice";
    box.innerHTML = `
      <strong>Prioridade</strong>
      <p class="muted" style="margin:6px 0 0">
        Se aplicável, essa preferência ajuda a clínica a organizar o atendimento.
      </p>
    `;
  }

  if (summary) {
    summary.innerHTML = `
      <div><strong>Clínica:</strong> <span class="muted">${draft.clinic}</span></div>
      <div><strong>Data/Hora:</strong> <span class="muted">${draft.date} • ${draft.time}</span></div>
      <div><strong>Especialidade:</strong> <span class="muted">${draft.specialty || "—"}</span></div>
    `;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    StorageLayer.patch({
      bookingDraft: { ...draft, priorityPCD: !!form.priority.checked }
    });
    location.href = "/agendamento/infos-especiais.html";
  });
})();