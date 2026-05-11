(function () {
  const form = document.getElementById("f1");
  if (!form) return;

  const draft = ClinicData.getClinicDraft() || {};
  form.name.value = draft.name || "";
  form.cnpj.value = draft.cnpj || "";
  form.addr.value = draft.address || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    ClinicData.setClinicDraft({
      ...draft,
      name: form.name.value.trim(),
      cnpj: form.cnpj.value.trim(),
      address: form.addr.value.trim(),
      step: 1
    });
    location.href = "step2.html";
  });
})();