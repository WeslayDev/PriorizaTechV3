(function () {
  const s = StorageLayer.read();
  const auth = s.auth || { loggedIn: false, user: null };

  const ok = auth.loggedIn && auth.user?.role === "admin";
  if (!ok) {
    // volta para login
    location.href = "/auth/login.html";
  }
})();