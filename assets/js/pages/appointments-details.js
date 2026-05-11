(function () {
  const summary = document.getElementById("summary");
  if (!summary) return;

  const s0 = StorageLayer.read();
  if (!Array.isArray(s0.appointments)) StorageLayer.patch({ appointments: [] });

  const params = new URLSearchParams(location.search);
  const idFromUrl = params.get("id");

  const s = StorageLayer.read();
  const appts = Array.isArray(s.appointments) ? s.appointments : [];

  // fallback: último confirmado
  const id = idFromUrl || s.lastConfirmedAppointmentId || "";

  // DEBUG VISÍVEL (para você ver o que está acontecendo)
  const debugBox = `
    <div class="notice" style="margin-bottom:12px">
      <strong>Diagnóstico (temporário)</strong>
      <p class="muted" style="margin:6px 0 0">
        id na URL: <b>${idFromUrl || "—"}</b><br/>
        lastConfirmedAppointmentId: <b>${s.lastConfirmedAppointmentId || "—"}</b><br/>
        total appointments: <b>${appts.length}</b>
      </p>
    </div>
  `;

  if (!id) {
    summary.innerHTML = debugBox + `
      <div class="notice">
        <strong>Abra um agendamento pela lista.</strong>
        <p class="muted" style="margin:6px 0 0">
          Volte para <a href="/meus-agendamentos/index.html">Meus agendamentos</a>.
        </p>
      </div>
    `;
    return;
  }

  const a = appts.find(x => x.id === id);

  if (!a) {
    summary.innerHTML = debugBox + `
      <div class="notice">
        <strong>Agendamento não encontrado.</strong>
        <p class="muted" style="margin:6px 0 0">
          O ID não bate com o que está salvo no storage.
        </p>
        <div class="muted" style="margin-top:8px"><b>ID:</b> ${id}</div>
      </div>
    `;
    return;
  }

  summary.innerHTML = debugBox + `
    <div><strong>Clínica:</strong> <span class="muted">${a.clinic}</span></div>
    <div><strong>Data/Hora:</strong> <span class="muted">${a.date} • ${a.time}</span></div>
    <div><strong>Especialidade:</strong> <span class="muted">${a.specialty || "—"}</span></div>
    <div><strong>Médico:</strong> <span class="muted">${a.doctor || "—"}</span></div>
    <div><strong>Prioridade:</strong> <span class="muted">${a.priorityPCD ? "Ativada" : "Não"}</span></div>
    <div><strong>Status:</strong> <span class="muted">${a.status}</span></div>
    <div><strong>Informações:</strong> <span class="muted">${a.specialInfo || "—"}</span></div>
  `;
})();