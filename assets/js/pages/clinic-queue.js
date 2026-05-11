(function () {
  ClinicData.ensureClinicSeed();

  const wrap = document.getElementById("queue");
  if (!wrap) return;

  const clinic = ClinicData.getClinicProfile() || {};
  const priorityOn = !!clinic.pcdPriority;

  const q = ClinicData.getClinicQueue();

  function sortQueue(list) {
    if (!priorityOn) return list;
    // PCD primeiro, mantendo ordem por horário
    return [...list].sort((a, b) => {
      if (a.pcd === b.pcd) return a.time.localeCompare(b.time);
      return a.pcd ? -1 : 1;
    });
  }

  function render() {
    const waiting = sortQueue(q.filter(x => x.status === "espera"));
    wrap.innerHTML = waiting.map(p => `
      <div class="kitem">
        <strong>${p.time} — ${p.name}</strong>
        <div class="kmeta">${p.pcd ? `PCD (${p.pcdType})` : "Paciente"}</div>
        <div class="actions" style="margin-top:10px">
          <button class="btn btn-primary" data-call="${p.id}">Chamar</button>
          <button class="btn btn-light" data-done="${p.id}">Finalizar</button>
        </div>
      </div>
    `).join("") || `<div class="kmeta">Fila vazia.</div>`;
  }

  wrap.addEventListener("click", (e) => {
    const callId = e.target.closest("[data-call]")?.getAttribute("data-call");
    const doneId = e.target.closest("[data-done]")?.getAttribute("data-done");
    if (!callId && !doneId) return;

    const id = callId || doneId;
    const next = q.map(p => {
      if (p.id !== id) return p;
      if (callId) return { ...p, status: "chamado", calledAt: new Date().toISOString() };
      return { ...p, status: "finalizado", doneAt: new Date().toISOString() };
    });

    ClinicData.setClinicQueue(next);
    location.reload();
  });

  render();
})();