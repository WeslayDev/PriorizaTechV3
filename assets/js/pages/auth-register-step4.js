(function () {
  const form = document.getElementById("step4Form");
  if (!form) return;

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};

  form.cep.value = draft.cep || "";
  form.city.value = draft.city || "";
  form.district.value = draft.district || "";
  form.street.value = draft.street || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    StorageLayer.patch({
      registerDraft: {
        ...draft,
        cep: form.cep.value.trim(),
        city: form.city.value.trim(),
        district: form.district.value.trim(),
        street: form.street.value.trim(),
        step: 4
      }
    });

    location.href = "register-step5.html";
  });
})();