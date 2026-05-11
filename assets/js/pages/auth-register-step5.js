(function () {
  const form = document.getElementById("step5Form");
  const chips = document.getElementById("altChips");
  const warnBox = document.getElementById("warnBox");
  const warnText = document.getElementById("warnText");
  if (!form || !chips) return;

  AuthUI.bindChips(chips);

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};
  const selected = new Set(draft.altAuth || []);

  chips.querySelectorAll("input[type='checkbox']").forEach(i => {
    i.checked = selected.has(i.value);
    i.closest(".chip").dataset.checked = i.checked ? "true" : "false";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    warnBox.hidden = true;

    if (form.pass.value !== form.pass2.value) {
      warnText.textContent = "As senhas não conferem.";
      warnBox.hidden = false;
      return;
    }

    const altAuth = [...chips.querySelectorAll("input[type='checkbox']:checked")].map(i => i.value);

    StorageLayer.patch({
      registerDraft: {
        ...draft,
        altAuth,
        // não guardamos senha real aqui no front; backend vai armazenar.
        passwordSet: true,
        step: 5
      }
    });

    location.href = "register-step6.html";
  });
})();