(function () {
  AdminData.ensureSeed();

  const form = document.getElementById("form");
  if (!form) return;

  const rules = AdminData.getRules();
  form.enabled.checked = !!rules.pcdPriorityEnabled;
  form.requireProfile.checked = !!rules.requirePCDProfileForPriority;
  form.allowOverride.checked = !!rules.allowClinicOverride;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    AdminData.saveRules({
      pcdPriorityEnabled: form.enabled.checked,
      requirePCDProfileForPriority: form.requireProfile.checked,
      allowClinicOverride: form.allowOverride.checked
    });
    alert("Regras salvas.");
  });
})();