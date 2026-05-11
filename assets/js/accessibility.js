window.Accessibility = (() => {
  const DEFAULTS = {
    contrast: "normal",   // normal | high
    font: "md",           // md | lg | xl
    reduceMotion: false
  };

  function getPrefs() {
    const state = StorageLayer.read();
    return { ...DEFAULTS, ...(state.accessibility || {}) };
  }

  function apply(prefs) {
    const html = document.documentElement;
    html.dataset.contrast = prefs.contrast || "normal";
    html.dataset.font = prefs.font || "md";
    html.dataset.reduceMotion = String(!!prefs.reduceMotion);
  }

  function save(prefs) {
    const next = { ...getPrefs(), ...prefs };
    StorageLayer.patch({ accessibility: next });
    apply(next);
    return next;
  }

  return { getPrefs, apply, save };
})();