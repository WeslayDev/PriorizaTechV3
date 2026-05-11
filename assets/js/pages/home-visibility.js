(function () {
  const s = StorageLayer.read();
  const auth = s.auth || { loggedIn: false, user: null };
  const role = auth.user?.role || "guest";

  // Oculta "Criar conta" se logado (qualquer role)
  if (auth.loggedIn) {
    document.querySelectorAll("[data-hide-when-logged]").forEach(el => {
      el.style.display = "none";
    });
  }

  const patientBlocks = document.querySelectorAll("[data-home-patient]");
  const clinicBlocks = document.querySelectorAll("[data-home-clinic]");
  const banner = document.querySelector("[data-home-ad]");

  if (role === "clinic") {
    patientBlocks.forEach(el => (el.style.display = "none"));
    clinicBlocks.forEach(el => { el.hidden = false; el.style.display = ""; });
    if (banner) banner.style.display = "none";
    return;
  }

  if (role === "admin") {
    clinicBlocks.forEach(el => { el.hidden = true; el.style.display = "none"; });
    patientBlocks.forEach(el => (el.style.display = ""));
    if (banner) banner.style.display = "none";
    return;
  }

  // guest ou user (paciente): mostra banner + blocos paciente
  patientBlocks.forEach(el => (el.style.display = ""));
  clinicBlocks.forEach(el => { el.hidden = true; el.style.display = "none"; });
  if (banner) banner.style.display = "";
})();