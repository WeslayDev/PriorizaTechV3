(function () {
  SchedulingData.seedDbIfMissing();

  const subtitle = document.getElementById("subtitle");
  const list = document.getElementById("resultsList");

  const s = StorageLayer.read();
  const filters = s.searchFilters || { mode: "especialidade", q: "", accessibility: [] };

  const clinics = SchedulingData.getClinics();
  const results = clinics.filter(c => SchedulingData.clinicMatchesFilters(c, filters));

  if (subtitle) {
    subtitle.textContent = results.length
      ? `${results.length} clínica(s) encontrada(s).`
      : "Nenhuma clínica encontrada. Tente remover filtros ou refazer a busca.";
  }

  if (!list) return;

  list.innerHTML = results.map(c => `
    <div class="list-item" style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px">
      <div>
        <b>${c.name}</b>
        <div class="muted">${c.city} • ${c.district} • ${c.address}</div>
        <div class="pills" style="margin-top:8px">
          ${(c.accessibility || []).slice(0, 4).map(x => `<span class="pill">${x}</span>`).join("")}
          ${c.telemedicine ? `<span class="pill pill-strong">Telemedicina</span>` : ``}
        </div>
        <div class="muted" style="margin-top:8px">
          <b>Especialidades:</b> ${(c.specialties || []).slice(0, 3).join(", ")}${(c.specialties || []).length > 3 ? "…" : ""}
        </div>
      </div>
      <div class="actions" style="margin:0; flex:0 0 auto">
        <a class="btn btn-primary" href="/agendamento/clinica.html" data-open="${c.id}">Ver detalhes</a>
      </div>
    </div>
  `).join("");

  list.addEventListener("click", (e) => {
    const id = e.target.closest("[data-open]")?.getAttribute("data-open");
    if (!id) return;
    StorageLayer.patch({ selectedClinic: id });
  });
})();