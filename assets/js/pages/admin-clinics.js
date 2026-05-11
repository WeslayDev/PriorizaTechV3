(function () {
  AdminData.ensureSeed();

  const tbody = document.getElementById("tbody");
  const q = document.getElementById("q");
  const newBtn = document.getElementById("newBtn");

  const modal = document.getElementById("modal");
  const closeBtn = document.getElementById("closeBtn");
  const form = document.getElementById("form");

  function openModal() { modal.dataset.open = "true"; modal.setAttribute("aria-hidden","false"); }
  function closeModal() { modal.dataset.open = "false"; modal.setAttribute("aria-hidden","true"); form.reset(); }

  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  newBtn?.addEventListener("click", openModal);

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    AdminData.createClinic({
      name: form.name.value.trim(),
      cnpj: form.cnpj.value.trim()
    });
    closeModal();
    render();
  });

  function badge(status) {
    if (status === "verified") return "Verificada";
    if (status === "pending") return "Pendente";
    if (status === "rejected") return "Rejeitada";
    return status;
  }

  function render() {
    const query = (q?.value || "").toLowerCase();
    const list = AdminData.listClinics().filter(c => {
      if (!query) return true;
      return (c.name + " " + c.cnpj).toLowerCase().includes(query);
    });

    tbody.innerHTML = list.map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.cnpj}</td>
        <td>${badge(c.status)}</td>
        <td>${c.active ? "Sim" : "Não"}</td>
        <td>
          <div class="actions" style="margin:0">
            <button class="btn btn-light" data-verify="${c.id}">Verificar</button>
            <button class="btn btn-light" data-approve="${c.id}">Aprovar</button>
            <button class="btn btn-light" data-toggle="${c.id}">${c.active ? "Desativar" : "Ativar"}</button>
            <button class="btn btn-danger" data-del="${c.id}">Excluir</button>
          </div>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="5" class="muted">Nenhuma clínica.</td></tr>`;
  }

  tbody.addEventListener("click", (e) => {
    const id =
      e.target.closest("[data-verify]")?.getAttribute("data-verify") ||
      e.target.closest("[data-approve]")?.getAttribute("data-approve") ||
      e.target.closest("[data-toggle]")?.getAttribute("data-toggle") ||
      e.target.closest("[data-del]")?.getAttribute("data-del");

    if (!id) return;

    const list = AdminData.listClinics();
    const idx = list.findIndex(c => c.id === id);
    if (idx < 0) return;

    if (e.target.closest("[data-verify]")) {
      list[idx] = { ...list[idx], status: "verified" };
    }
    if (e.target.closest("[data-approve]")) {
      list[idx] = { ...list[idx], status: "verified", active: true };
    }
    if (e.target.closest("[data-toggle]")) {
      list[idx] = { ...list[idx], active: !list[idx].active };
    }
    if (e.target.closest("[data-del]")) {
      if (!confirm("Excluir esta clínica?")) return;
      list.splice(idx, 1);
    }

    AdminData.saveClinics(list);
    render();
  });

  q?.addEventListener("input", render);
  render();
})();