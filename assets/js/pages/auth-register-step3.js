(function () {
  const form = document.getElementById("step3Form");
  const chips = document.getElementById("needsChips");
  if (!form || !chips) return;

  AuthUI.bindChips(chips);

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};
  const selected = new Set(draft.needs || []);

  chips.querySelectorAll("input[type='checkbox']").forEach(i => {
    i.checked = selected.has(i.value);
    i.closest(".chip").dataset.checked = i.checked ? "true" : "false";
  });

  form.notes.value = draft.needsNotes || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const needs = [...chips.querySelectorAll("input[type='checkbox']:checked")].map(i => i.value);

    StorageLayer.patch({
      registerDraft: {
        ...draft,
        needs,
        needsNotes: form.notes.value.trim(),
        step: 3
      }
    });

    location.href = "register-step4.html";
  });
})();