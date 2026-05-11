(function () {
  const form = document.getElementById("f4");
  if (!form) return;

  const draft = ClinicData.getClinicDraft() || {};
  form.open.value = draft.open || "08:00";
  form.close.value = draft.close || "18:00";
  form.pcdPriority.checked = !!draft.pcdPriority;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    ClinicData.setClinicDraft({
      ...draft,
      open: form.open.value,
      close: form.close.value,
      pcdPriority: form.pcdPriority.checked,
      step: 4
    });
    location.href = "step5.html";
  });
})();