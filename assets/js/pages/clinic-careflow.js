(function () {
  const form = document.getElementById("f");
  const recent = document.getElementById("recent");
  if (!form || !recent) return;

  const s = StorageLayer.read();
  const history = Array.isArray(s.clinicCareHistory) ? s.clinicCareHistory : [];

  function render() {
    recent.innerHTML = history.slice(0, 6).map(h => `
      <div class="kitem">
        <strong>${h.patient}</strong>
        <div class="kmeta">Etapa: ${h.stageLabel} • ${new Date(h.at).toLocaleString()}</div>
      </div>
    `).join("") || `<div class="kmeta">Nenhum atendimento registrado ainda.</div>`;
  }

  const labels = {
    chegada: "Chegada",
    triagem: "Triagem PCD",
    chamada: "Chamada Prioritária",
    consulta: "Consulta Realizada",
    docs: "Docs/Receitas Digitais",
    avaliacao: "Avaliação"
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = {
      id: "care_" + Math.random().toString(16).slice(2),
      patient: form.patient.value.trim(),
      stage: form.stage.value,
      stageLabel: labels[form.stage.value] || form.stage.value,
      at: new Date().toISOString()
    };

    const next = [entry, ...history];
    StorageLayer.patch({ clinicCareHistory: next });
    location.reload();
  });

  render();
})();