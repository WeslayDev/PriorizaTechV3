(function () {
  const summary = document.getElementById("summary");
  const form = document.getElementById("cForm");
  const backLink = document.getElementById("backLink");
  if (!summary || !form || !backLink) return;

  const url = new URL(location.href);
  const id = url.searchParams.get("id");

  const appts = SchedulingData.getAppointments();
  const a = appts.find(x => x.id === id);

  if (!a) {
    summary.innerHTML = `<div class="notice notice-warn"><strong>Agendamento não encontrado.</strong></div>`;
    return;
  }

  backLink.href = `/meus-agendamentos/detalhes.html?id=${encodeURIComponent(id)}`;

  summary.innerHTML = `
    <div class="summary-row"><strong>Clínica</strong><span>${a.clinic}</span></div>
    <div class="summary-row"><strong>Data/Hora</strong><span>${a.date} • ${a.time}</span></div>
    <div class="summary-row"><strong>Status</strong><span>${a.status}</span></div>
  `;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const reason = form.reason.value;
    const details = form.details.value.trim();

    StorageLayer.patch({
      cancelDraft: { id, reason, details }
    });

    location.href = `/meus-agendamentos/cancelar-confirmar.html?id=${encodeURIComponent(id)}`;
  });
})();