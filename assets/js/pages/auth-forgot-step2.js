(function () {
  const info = document.getElementById("infoBox");
  const form = document.getElementById("f2");
  if (!info || !form) return;

  const state = StorageLayer.read();
  const d = state.forgotDraft || {};
  info.innerHTML = `<strong>Código enviado.</strong> <p class="muted" style="margin:6px 0 0">Canal: ${d.channel || "-"} — Destino: ${d.target || "-"}</p>`;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = "forgot-step3.html";
  });
})();