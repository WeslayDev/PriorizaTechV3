(function () {
  SchedulingData.ensureSeedAppointments();

  const tbody = document.getElementById("tbody");
  const q = document.getElementById("q");

  function read() {
    const s = StorageLayer.read();
    return Array.isArray(s.appointments) ? s.appointments : [];
  }
  function write(list) {
    StorageLayer.patch({ appointments: list });
  }

  function render() {
    const query = (q?.value || "").toLowerCase();
    const list = read().filter(a => {
      if (!query) return true;
      return ((a.clinic || "") + " " + (a.doctor || "") + " " + (a.specialty || "")).toLowerCase().includes(query);
    });

    tbody.innerHTML = list.map(a => `
      <tr>
        <td>${a.clinic || "-"}</td>
        <td>${a.date || "-"} • ${a.time || "-"}</td>
        <td>${a.specialty || "-"}</td>
        <td>${a.priorityPCD ? "Sim" : "Não"}</td>
        <td>${a.status}</td>
        <td>
          <div class="actions" style="margin:0">
            <button class="btn btn-danger" data-cancel="${a.id}" ${a.status !== "upcoming" ? "disabled" : ""}>Cancelar</button>
          </div>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="6" class="muted">Nenhum agendamento.</td></tr>`;
  }

  tbody.addEventListener("click", (e) => {
    const id = e.target.closest("[data-cancel]")?.getAttribute("data-cancel");
    if (!id) return;

    if (!confirm("Cancelar este agendamento?")) return;

    const list = read().map(a => a.id === id ? ({
      ...a,
      status: "canceled",
      cancelReason: "Cancelado pelo administrador",
      canceledAt: new Date().toISOString()
    }) : a);

    write(list);
    render();
  });

  q?.addEventListener("input", render);
  render();
})();