(function () {
  const map = document.getElementById("map");
  if (!map) return;

  const nodes = [
    "Landing/Home",
    "Config. Acessibilidade (Fluxo 01)",
    "Cadastro/Login (Fluxo 02)",
    "Dashboard/Buscar (Fluxo 03)",
    "Meus Agendamentos (Fluxo 04)",
    "Notificações (Fluxo 06)",
    "Área da Clínica (Fluxo 05)",
    "Agendamento Confirmado (PCD)"
  ];

  map.innerHTML = nodes.map((n, idx) => `
    <div class="titem">
      <b>${idx + 1}.</b> <span class="muted">${n}</span>
    </div>
  `).join("");
})();