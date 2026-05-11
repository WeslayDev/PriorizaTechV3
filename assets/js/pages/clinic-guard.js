(function () {
  const s = StorageLayer.read();
  const auth = s.auth || { loggedIn: false, user: null };
  const role = auth.user?.role || "user";

  // Regra: somente admin acessa a Área da Clínica
  const ok = auth.loggedIn && role === "admin";

  if (!ok) {
    // se não estiver logado, vai pro login
    location.href = "/auth/login.html";
  }
})();