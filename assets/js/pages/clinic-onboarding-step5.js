(function () {
  const el = document.getElementById("summary");
  if (!el) return;

  const d = ClinicData.getClinicDraft();
  if (!d) {
    location.href = "step1.html";
    return;
  }

  el.innerHTML = `
    <div class="summary-row"><strong>Clínica</strong><span>${d.name || "-"}</span></div>
    <div class="summary-row"><strong>CNPJ</strong><span>${d.cnpj || "-"}</span></div>
    <div class="summary-row"><strong>Endereço</strong><span>${d.address || "-"}</span></div>
    <div class="summary-row"><strong>Acessibilidade</strong><span>${(d.accessibility || []).join(", ") || "-"}</span></div>
    <div class="summary-row"><strong>Equipe</strong><span>${(d.team || []).join(", ") || "-"}</span></div>
    <div class="summary-row"><strong>Agenda</strong><span>${d.open || "-"} — ${d.close || "-"}${d.pcdPriority ? " • Prioridade PCD ativa" : ""}</span></div>
  `;
})();