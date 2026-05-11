(function () {
  const form = document.getElementById("uiForm");
  if (!form) return;

  const prefs = Accessibility.getPrefs();
  form.contrast.value = prefs.contrast;
  form.font.value = prefs.font;
  form.reduceMotion.checked = !!prefs.reduceMotion;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    Accessibility.save({
      contrast: form.contrast.value,
      font: form.font.value,
      reduceMotion: form.reduceMotion.checked
    });

    const state = StorageLayer.read();
    StorageLayer.patch({
      onboarding: { ...(state.onboarding || {}), step4DoneAt: new Date().toISOString(), completedAt: new Date().toISOString() }
    });

    // Fica no site, sem cara de protótipo: apenas confirma via UI natural
    location.href = "../index.html";
  });
})();