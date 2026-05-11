(function () {
  ClinicData.ensureClinicSeed();

  const queueEl = document.getElementById("queue");
  const next7El = document.getElementById("next7");
  const metricsEl = document.getElementById("metrics");
  const sub = document.getElementById("sub");

  const clinic = ClinicData.getClinicProfile();
  if (sub) {
    sub.textContent = clinic?.active
      ? `Clínica ativa: ${clinic.name}`
      : "Finalize o onboarding da clínica para ativar o painel.";
  }

  const queue = ClinicData.getClinicQueue().filter(x => x.status === "espera");
  queueEl.innerHTML = queue.slice(0, 5).map(p => `
    <div class="kitem">
      <strong>${p.time} — ${p.name}</strong>
      <div class="kmeta">${p.pcd ? `PCD (${p.pcdType}) • Prioridade` : "Paciente"}</div>
    </div>
  `).join("") || `<div class="kmeta">Fila vazia.</div>`;

  // próximos 7 dias (fake)
  next7El.innerHTML = `
    <div class="kitem"><strong>Ter 08:00 — Luísa A.</strong><div class="kmeta">PCD (Auditiva)</div></div>
    <div class="kitem"><strong>Qua 10:00 — Rafael S.</strong><div class="kmeta">PCD (Cognitiva)</div></div>
    <div class="kitem"><strong>Qui 11:00 — Fernanda L.</strong><div class="kmeta">Consulta padrão</div></div>
  `;

  const s = StorageLayer.read();
  const m = s.clinicMetrics || {};
  metricsEl.innerHTML = `
    <div class="kitem"><strong>${m.pcdPerMonth || 0} pacientes PCD/mês</strong><div class="kmeta">Atendimento prioritário monitorado</div></div>
    <div class="kitem"><strong>${m.satisfactionPCD || 0}% satisfação PCD</strong><div class="kmeta">Feedback acessível pós-consulta</div></div>
    <div class="kitem"><strong>${m.mostCommon || "-"}</strong><div class="kmeta">Recurso mais utilizado</div></div>
    <div class="kitem"><strong>${m.extraResources || 0} recursos extras</strong><div class="kmeta">Apoios e adaptações</div></div>
  `;
})();