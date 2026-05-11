(function () {
  const form = document.getElementById("f3");
  const warnBox = document.getElementById("warnBox");
  const warnText = document.getElementById("warnText");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    warnBox.hidden = true;

    if (form.p1.value !== form.p2.value) {
      warnText.textContent = "As senhas não conferem.";
      warnBox.hidden = false;
      return;
    }

    StorageLayer.patch({ forgotDraft: null });
    location.href = "login.html";
  });
})();