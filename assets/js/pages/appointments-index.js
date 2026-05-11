(function () {
  // garante array
  const s0 = StorageLayer.read();
  if (!Array.isArray(s0.appointments)) StorageLayer.patch({ appointments: [] });

  const list = document.getElementById("list");
  const tabs = document.querySelectorAll("[data-tab]");
  if (!list) return;

  function getActiveTab() {
    const btn = document.querySelector("[data-tab][data-active='true']");
    return btn?.getAttribute("data-tab") || "upcoming";
  }
  function tabToStatus(tab) {
    if (tab === "upcoming") return "upcoming";
    if (tab === "done") return "done";
    if (tab === "canceled") return "canceled";
    return "upcoming";
  }

  function render() {
    const s = StorageLayer.read();
    const appts = Array.isArray(s.appointments) ? s.appointments : [];
    const status = tabToStatus(getActiveTab());

    const items = appts.filter(a => a.status === status);

    if (!items.length) {
      list.innerHTML = `
        <div class="notice">
          <strong>Nenhum agendamento aqui.</strong>
          <p class="muted" style="margin:6px 0 0">
            ${status === "upcoming" ? `Que tal <a href="/agendamento/dashboard.html">agendar uma consulta</a>?` : `Assim que houver itens, eles aparecerão aqui.`}
          </p>
        </div>
      `;
      return;
    }

    list.innerHTML = items.map(a => `
      <div class="list-item" style="display:flex; align-items:flex-start; justify-content:space-between; gap:12px">
        <div>
          <b>${a.clinic || "Clínica"}</b>
          <div class="muted">${a.date || "—"} • ${a.time || "—"}</div>
          <div class="muted">${a.specialty || "—"}${a.doctor ? ` • ${a.doctor}` : ""}</div>
        </div>

        <div class="actions" style="margin:0">
          <!-- RELATIVO: garante que vai para /meus-agendamentos/detalhe.html -->
          <a class="btn btn-light" href="detalhe.html?id=${encodeURIComponent(a.id)}">Detalhes</a>
        </div>
      </div>
    `).join("");
  }

  tabs.forEach(t => {
    t.addEventListener("click", () => {
      tabs.forEach(x => x.removeAttribute("data-active"));
      t.setAttribute("data-active", "true");
      render();
    });
  });

  render();
})();