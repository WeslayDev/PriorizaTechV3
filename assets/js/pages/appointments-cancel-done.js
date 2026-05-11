(function () {
  const summary = document.getElementById("summary");
  if (!summary) return;

  const url = new URL(location.href);
  const id = url.searchParams.get("id");

  const appts = SchedulingData.getAppointments();
  const a = appts.find(x => x.id === id);

  if (!a) {
    summary.innerHTML = `<div class="notice notice-warn"><strong>Agendamento não encontrado.</strong></div>`;
    return;
  }

  summary.innerHTML = `
    <div class="summary-row"><strong>Clínica</strong><span>${a.clinic}</span></div>
    <div class="summary-row"><strong>Data/Hora</strong><span>${a.date} • ${a.time}</span></div>
    <div class="summary-row"><strong>Status</strong><span>${a.status}</span></div>
    <div class="summary-row"><strong>Motivo</strong><span>${a.cancelReason || "-"}</span></div>
  `;
})();