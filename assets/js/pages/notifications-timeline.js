(function () {
  const wrap = document.getElementById("timeline");
  if (!wrap) return;

  const items = [
    { when: "7 dias antes", what: "Lembrete da consulta + preparação necessária" },
    { when: "1 dia antes", what: "Confirmação + rota acessível até a clínica" },
    { when: "2h antes", what: "Lembrete urgente + check-in no app" },
    { when: "Após consulta", what: "Solicitação de avaliação + docs disponíveis" },
    { when: "30 dias depois", what: "Sugestão de retorno / nova consulta" }
  ];

  wrap.innerHTML = items.map(i => `
    <div class="titem">
      <b>${i.when}</b><span class="muted">${i.what}</span>
    </div>
  `).join("");
})();