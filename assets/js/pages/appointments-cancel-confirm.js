(function () {
  const summary = document.getElementById("summary");
  const confirmBtn = document.getElementById("confirmBtn");
  const backLink = document.getElementById("backLink");
  if (!summary || !confirmBtn || !backLink) return;

  const url = new URL(location.href);
  const id = url.searchParams.get("id");

  const state = StorageLayer.read();
  const cancelDraft = state.cancelDraft || {};
  const appts = SchedulingData.getAppointments();
  const a = appts.find(x => x.id === id);

  if (!a) {
    summary.innerHTML = `<div class="notice notice-warn"><strong>Agendamento não encontrado.</strong></div>`;
    return;
  }

  backLink.href = `/meus-agendamentos/cancelar-motivo.html?id=${encodeURIComponent(id)}`;

  summary.innerHTML = `
    <div class="summary-row"><strong>Clínica</strong><span>${a.clinic}</span></div>
    <div class="summary-row"><strong>Data/Hora</strong><span>${a.date} • ${a.time}</span></div>
    <div class="summary-row"><strong>Motivo</strong><span>${cancelDraft.reason || "-"}</span></div>
    ${cancelDraft.details ? `<div class="summary-row"><strong>Detalhes</strong><span>${cancelDraft.details}</span></div>` : ``}
  `;

  confirmBtn.addEventListener("click", () => {
    const next = appts.map(x => x.id === id ? ({
      ...x,
      status: "canceled",
      cancelReason: cancelDraft.reason || "Cancelado",
      cancelDetails: cancelDraft.details || "",
      canceledAt: new Date().toISOString()
    }) : x);

    StorageLayer.patch({ appointments: next, cancelDraft: null });

    location.href = `/meus-agendamentos/cancelar-finalizado.html?id=${encodeURIComponent(id)}`;
  });
})();