(function () {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      email: form.email.value.trim(),
      password: form.password.value
    };

    const res = await Api.post("/auth/login", payload);
    if (!res.ok) return;

    const email = payload.email.toLowerCase();

    let role = "user";
    if (email.endsWith("@admin.com")) role = "admin";
    else if (email.endsWith("@clinic.com")) role = "clinic";

    StorageLayer.patch({
      auth: {
        loggedIn: true,
        token: "front-only",
        user: {
          name: payload.email.split("@")[0] || "Usuário",
          email: payload.email,
          role
        }
      }
    });

    const s = StorageLayer.read();
    const redirectTo = s.postAuthRedirect;
    if (redirectTo) {
      StorageLayer.patch({ postAuthRedirect: null });
      location.href = redirectTo;
      return;
    }

    // fallback
    if (role === "admin") location.href = "/admin/index.html";
    else if (role === "clinic") location.href = "/clinica/painel/dashboard.html";
    else location.href = "/agendamento/dashboard.html";
  });
})();