(function () {
  const form = document.getElementById("f2");
  const chips = document.getElementById("accChips");
  if (!form || !chips) return;

  AuthUI.bindChips(chips);

  const draft = ClinicData.getClinicDraft() || {};
  const selected = new Set(draft.accessibility || []);

  chips.querySelectorAll("input[type='checkbox']").forEach(i => {
    i.checked = selected.has(i.value);
    i.closest(".chip").dataset.checked = i.checked ? "true" : "false";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const accessibility = [...chips.querySelectorAll("input[type='checkbox']:checked")].map(i => i.value);
    ClinicData.setClinicDraft({ ...draft, accessibility, step: 2 });
    location.href = "step3.html";
  });
})();