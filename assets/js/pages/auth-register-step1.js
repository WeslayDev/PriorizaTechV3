(function () {
  const form = document.getElementById("step1Form");
  if (!form) return;

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};

  // preload
  form.name.value = draft.name || "";
  form.cpf.value = draft.cpf || "";
  form.birth.value = draft.birth || "";
  form.email.value = draft.email || "";
  form.phone.value = draft.phone || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    StorageLayer.patch({
      registerDraft: {
        ...draft,
        name: form.name.value.trim(),
        cpf: form.cpf.value.trim(),
        birth: form.birth.value,
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        step: 1
      }
    });

    location.href = "register-step2.html";
  });
})();