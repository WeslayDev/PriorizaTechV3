window.Authz = (() => {
  function readAuth() {
    const s = StorageLayer.read();
    return s.auth || { loggedIn: false, user: null, token: null };
  }

  function isLoggedIn() {
    return !!readAuth().loggedIn;
  }

  function role() {
    return readAuth().user?.role || "guest";
  }

  function hasRole(allowed) {
    const r = role();
    return Array.isArray(allowed) ? allowed.includes(r) : r === allowed;
  }

  function requireLogin(redirectTo) {
    if (isLoggedIn()) return true;
    StorageLayer.patch({ postAuthRedirect: redirectTo || (location.pathname + location.search + location.hash) });
    location.href = "/auth/login.html";
    return false;
  }

  function requireRole(allowedRoles, redirectTo) {
    if (!requireLogin(redirectTo)) return false;
    if (hasRole(allowedRoles)) return true;

    // sem permissão -> manda para início (ou uma página 403, se você criar)
    location.href = "/index.html";
    return false;
  }

  function goPostAuth(fallbackUrl) {
    const s = StorageLayer.read();
    const to = s.postAuthRedirect || fallbackUrl || "/index.html";
    StorageLayer.patch({ postAuthRedirect: null });
    location.href = to;
  }

  return { readAuth, isLoggedIn, role, hasRole, requireLogin, requireRole, goPostAuth };
})();