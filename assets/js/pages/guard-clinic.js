(function () {
  function run() {
    if (!window.Authz) return false;
    window.Authz.requireRole(["clinic", "admin"], location.pathname + location.search + location.hash);
    return true;
  }

  if (!run()) {
    let tries = 0;
    const t = setInterval(() => {
      tries++;
      if (run() || tries > 50) clearInterval(t); // ~5s
    }, 100);
  }
})();