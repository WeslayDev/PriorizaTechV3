(function () {
  const s = StorageLayer.read();
  const auth = s.auth || { loggedIn: false, user: null };
  const role = auth.user?.role || "user";

  const ctaRegister = document.querySelector("[data-cta-register]");
  if (ctaRegister) {
    ctaRegister.style.display = auth.loggedIn ? "none" : "";
  }

  // área clínica: só admin (como você pediu)
  const clinicOnly = document.querySelector("[data-clinic-only]");
  if (clinicOnly) {
    clinicOnly.hidden = !(auth.loggedIn && role === "admin");
  }
})();