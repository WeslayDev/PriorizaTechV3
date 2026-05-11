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
    AdminData.createUser({
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      role: form.role.value
    });
    closeModal();
    render();
  });

  function render() {
    const query = (q?.value || "").toLowerCase();
    const list = AdminData.listUsers().filter(u => {
      if (!query) return true;
      return (u.name + " " + u.email).toLowerCase().includes(query);
    });

    tbody.innerHTML = list.map(u => `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>${u.status}</td>
        <td>
          <div class="actions" style="margin:0">
            <button class="btn btn-light" data-toggle="${u.id}">${u.status === "active" ? "Bloquear" : "Ativar"}</button>
            <button class="btn btn-danger" data-del="${u.id}">Excluir</button>
          </div>
        </td>
      </tr>
    `).join("") || `<tr><td colspan="5" class="muted">Nenhum usuário.</td></tr>`;
  }

  tbody.addEventListener("click", (e) => {
    const toggleId = e.target.closest("[data-toggle]")?.getAttribute("data-toggle");
    const delId = e.target.closest("[data-del]")?.getAttribute("data-del");
    if (!toggleId && !delId) return;

    const list = AdminData.listUsers();
    const idx = list.findIndex(u => u.id === (toggleId || delId));
    if (idx < 0) return;

    if (toggleId) {
      list[idx] = { ...list[idx], status: list[idx].status === "active" ? "blocked" : "active" };
    }
    if (delId) {
      if (!confirm("Excluir este usuário?")) return;
      list.splice(idx, 1);
    }

    AdminData.saveUsers(list);
    render();
  });

  q?.addEventListener("input", render);
  render();
})();