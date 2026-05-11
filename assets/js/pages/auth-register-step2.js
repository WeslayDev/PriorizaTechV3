(function () {
  const form = document.getElementById("step2Form");
  const chips = document.getElementById("disabilityChips");
  if (!form || !chips) return;

  AuthUI.bindChips(chips);

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};

  // preload
  if (draft.disability) {
    const i = chips.querySelector(`input[value="${draft.disability}"]`);
    if (i) i.checked = true;
  }
  form.cid.value = draft.cid || "";

  function syncUI(){
    chips.querySelectorAll(".chip").forEach(label => {
      const input = label.querySelector("input");
      label.dataset.checked = input?.checked ? "true" : "false";
    });
  }
  syncUI();
  chips.addEventListener("click", syncUI);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const disability = chips.querySelector("input[name='disability']:checked")?.value || "";
    if (!disability) return;

    const fileName = form.report.files?.[0]?.name || draft.reportFileName || "";

    StorageLayer.patch({
      registerDraft: {
        ...draft,
        disability,
        cid: form.cid.value.trim(),
        reportFileName: fileName,
        step: 2
      },
      // já alimenta o perfil do site
      profile: {
        ...(state.profile || {}),
        disability
      }
    });

    location.href = "register-step3.html";
  });
})();