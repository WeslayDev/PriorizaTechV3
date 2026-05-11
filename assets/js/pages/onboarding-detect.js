(function () {
  const form = document.getElementById("detectForm");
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

    // deixa rastreável para backend depois
    StorageLayer.patch({
      onboarding: { ...(StorageLayer.read().onboarding || {}), step1DoneAt: new Date().toISOString() }
    });

    location.href = "welcome.html";
  });
})();