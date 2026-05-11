(function () {
  const s = StorageLayer.read();
  const draft = s.bookingDraft;

  const summary = document.getElementById("summary");
  const dateSel = document.getElementById("date");
  const timeSel = document.getElementById("time");
  const form = document.getElementById("dtForm");

  if (!draft) {
    location.href = "/agendamento/busca.html";
    return;
  }

  // Disponibilidade simples (front-only)
  const dates = SchedulingData?.getNextDates?.() || [
    "2026-05-06", "2026-05-07", "2026-05-08", "2026-05-09"
  ];
  const times = SchedulingData?.getDefaultTimes?.() || [
    "08:00", "09:30", "11:00", "14:00", "15:30", "17:00"
  ];

  dateSel.innerHTML = dates.map(d => `<option value="${d}">${d}</option>`).join("");
  timeSel.innerHTML = times.map(t => `<option value="${t}">${t}</option>`).join("");

  function renderSummary() {
    if (!summary) return;
    summary.innerHTML = `
      <div><strong>Clínica:</strong> <span class="muted">${draft.clinic}</span></div>
      <div><strong>Médico:</strong> <span class="muted">${draft.doctor || "A definir"}</span></div>
      <div><strong>Especialidade:</strong> <span class="muted">${draft.specialty || "A definir"}</span></div>
      <div><strong>Data/Hora:</strong> <span class="muted">${dateSel.value} • ${timeSel.value}</span></div>
    `;
  }

  dateSel.addEventListener("change", renderSummary);
  timeSel.addEventListener("change", renderSummary);
  renderSummary();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    StorageLayer.patch({
      bookingDraft: {
        ...draft,
        date: dateSel.value,
        time: timeSel.value
      }
    });
    location.href = "/agendamento/prioridade.html";
  });
})();