(function () {
  const s = StorageLayer.read();
  const auth = s.auth || { loggedIn: false, user: null };

  if (auth.loggedIn) return;

  // salva para onde voltar depois de logar/criar conta
  StorageLayer.patch({
    postAuthRedirect: location.pathname + location.search + location.hash
  });

  location.href = "/auth/login.html";
})();