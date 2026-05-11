(function () {
  const form = document.getElementById("f");
  const log = document.getElementById("log");
  if (!form || !log) return;

  const s = StorageLayer.read();
  const docs = Array.isArray(s.clinicDocsLog) ? s.clinicDocsLog : [];

  function render() {
    log.innerHTML = docs.slice(0, 8).map(d => `
      <div class="kitem">
        <strong>${d.patient} — ${d.docLabel}</strong>
        <div class="kmeta">${new Date(d.at).toLocaleString()}</div>
      </div>
    `).join("") || `<div class="kmeta">Nenhum registro ainda.</div>`;
  }

  const labels = { receita: "Receita", atestado: "Atestado", laudo: "Laudo" };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = {
      id: "doc_" + Math.random().toString(16).slice(2),
      patient: form.patient.value.trim(),
      doc: form.doc.value,
      docLabel: labels[form.doc.value] || form.doc.value,
      notes: form.notes.value.trim(),
      at: new Date().toISOString()
    };
    StorageLayer.patch({ clinicDocsLog: [entry, ...docs] });
    location.reload();
  });

  render();
})();