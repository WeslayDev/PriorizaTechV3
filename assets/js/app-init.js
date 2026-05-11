(function () {
  // Aplica prefs de acessibilidade salvas (inclui reading)
  const s = window.StorageLayer?.read?.() || {};
  const prefs = s.accessibilityPrefs;

  if (prefs) {
    if (window.Accessibility?.applyPrefs) window.Accessibility.applyPrefs(prefs);
    else {
      document.documentElement.dataset.contrast = prefs.contrast === "high" ? "high" : "normal";
      document.documentElement.dataset.font = prefs.font || "md";
      document.documentElement.dataset.reduceMotion = prefs.reduceMotion ? "true" : "false";
    }
    document.documentElement.dataset.reading = prefs.reading ? "true" : "false";
  }

  // Carrega assets com caminhos relativos por pasta
  function depthPrefix() {
    const p = location.pathname.replace(/\\/g, "/");
    const parts = p.split("/").filter(Boolean);
    const depth = Math.max(0, parts.length - 1);
    return depth ? "../".repeat(depth) : "";
  }

  const prefix = depthPrefix();

  // (A) CSS fix de alto contraste (carregar sempre; só aplica quando dataset=high)
  const hcHref = prefix + "assets/css/high-contrast.css";
  if (!document.querySelector(`link[href="${hcHref}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = hcHref;
    document.head.appendChild(link);
  }

  // (B) JS authz (roles/guards/helpers)
  const authzSrc = prefix + "assets/js/authz.js";
  const hasAuthz =
    !!document.querySelector('script[src$="/assets/js/authz.js"]') ||
    !!document.querySelector('script[src$="assets/js/authz.js"]') ||
    [...document.scripts].some(sc => (sc.src || "").includes("/assets/js/authz.js") || (sc.src || "").endsWith("assets/js/authz.js"));

  if (!hasAuthz) {
    const sc = document.createElement("script");
    sc.src = authzSrc;
    sc.defer = true;
    document.head.appendChild(sc);
  }

  // Header
  window.addEventListener("DOMContentLoaded", () => {
    window.SiteNav?.renderHeader?.();
  });

  // Widget de acessibilidade global (CSS + JS)
  const cssHref = prefix + "assets/css/accessibility-widget.css";
  if (!document.querySelector(`link[href="${cssHref}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = cssHref;
    document.head.appendChild(link);
  }

  const jsSrc = prefix + "assets/js/accessibility-widget.js";
  if (!document.querySelector(`script[src="${jsSrc}"]`)) {
    const script = document.createElement("script");
    script.src = jsSrc;
    script.defer = true;
    document.head.appendChild(script);
  }
})();