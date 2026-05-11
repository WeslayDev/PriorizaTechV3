window.SiteNav = (() => {
  function setCurrentLink(root) {
    const links = root.querySelectorAll("a[data-nav]");
    links.forEach(a => {
      const href = a.getAttribute("href");
      if (!href) return;
      if (location.pathname === href) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderHeader() {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;

    const auth = window.Authz?.readAuth?.() || (window.StorageLayer?.read?.().auth) || { loggedIn: false, user: null };
    const loggedIn = !!auth.loggedIn;
    const role = auth.user?.role || "guest";
    const firstName = (auth.user?.name || "").split(" ")[0] || "Conta";

    const commonLinks = `
      <a data-nav href="/index.html">Início</a>
      <a data-nav href="/onboarding/interface.html">Acessibilidade</a>
    `;

    const patientLinks = `
      <a data-nav href="/agendamento/dashboard.html">Agendar</a>
      <a data-nav href="/meus-agendamentos/index.html">Meus agendamentos</a>
      <a data-nav href="/notificacoes/index.html">Notificações</a>
    `;

    const clinicLinks = `
      <a data-nav href="/clinica/painel/dashboard.html">Área da Clínica</a>
      <a data-nav href="/clinica/painel/cadastro.html">Cadastro</a>
      <a data-nav href="/clinica/painel/disponibilidade.html">Disponibilidade</a>
    `;

    // ALTERADO: admin não vê mais "Área da Clínica"
    const adminLinks = `
      <a data-nav href="/admin/index.html">Admin</a>
    `;

    const rightGuest = `
      <a data-nav href="/auth/login.html">Entrar</a>
      <a data-nav href="/auth/register-step1.html">Criar conta</a>
    `;

    const rightLogged = `
      <span class="nav__hello" aria-label="Usuário logado">Olá, ${firstName}</span>
      <button class="btn btn-light" type="button" data-logout>Sair</button>
    `;

    let links = commonLinks;
    if (role === "user") links += patientLinks;
    else if (role === "clinic") links += clinicLinks;
    else if (role === "admin") links += adminLinks;

    header.innerHTML = `
      <div class="header-inner">
        <a class="brand" href="/index.html" aria-label="Ir para a página inicial">
          <img class="brand-logo" src="/assets/img/logo.png" alt="PriorizaTech" width="42" height="42" />
          <div class="brand-title">
            <strong>PriorizaTech</strong>
            <span>Prioridade e acessibilidade</span>
          </div>
        </a>

        <nav class="nav" aria-label="Menu principal">
          ${links}
          ${loggedIn ? rightLogged : rightGuest}
        </nav>
      </div>
    `;

    setCurrentLink(header);

    header.querySelector("[data-logout]")?.addEventListener("click", () => {
      StorageLayer.patch({ auth: { loggedIn: false, user: null, token: null } });
      location.href = "/index.html";
    });
  }

  return { renderHeader };
})();