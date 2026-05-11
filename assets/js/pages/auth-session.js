(function () {
  window.AuthSession = {
    get() {
      const s = StorageLayer.read();
      return s.auth || { loggedIn: false, user: null, token: null };
    },
    set(auth) {
      StorageLayer.patch({ auth });
      return auth;
    },
    logout() {
      const s = StorageLayer.read();
      StorageLayer.patch({ auth: { loggedIn: false, user: null, token: null }, registerDraft: s.registerDraft || null });
    }
  };
})();