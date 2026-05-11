(function () {
  const form = document.getElementById("otpForm");
  const resendBtn = document.getElementById("resendBtn");
  const sentText = document.getElementById("sentText");
  if (!form) return;

  const state = StorageLayer.read();
  const draft = state.registerDraft || {};

  function updateSentText() {
    const channel = form.channel.value;
    const target = channel === "sms" ? (draft.phone || "seu telefone") : (draft.email || "seu email");
    sentText.textContent = `Enviamos um código para ${target}.`;
  }
  form.channel.addEventListener("change", updateSentText);
  resendBtn.addEventListener("click", updateSentText);
  updateSentText();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Payload de registro (organizado para backend)
    const payload = {
      name: draft.name,
      cpf: draft.cpf,
      birth: draft.birth,
      email: draft.email,
      phone: draft.phone,
      disability: draft.disability,
      cid: draft.cid || null,
      reportFileName: draft.reportFileName || null,
      needs: draft.needs || [],
      needsNotes: draft.needsNotes || "",
      address: {
        cep: draft.cep,
        city: draft.city,
        district: draft.district,
        street: draft.street
      },
      altAuth: draft.altAuth || [],
      verify: {
        channel: form.channel.value,
        otp: form.otp.value.trim()
      }
    };

    // futuro: backend -> /api/auth/register
    const res = await Api.post("/auth/register", payload);
    if (!res.ok) return;

    // front-only: cria sessão e salva perfil
    AuthSession.set({
      loggedIn: true,
      token: "front-only",
      user: { name: payload.name, email: payload.email, role: "user" }
    });

    StorageLayer.patch({
      profile: {
        ...(state.profile || {}),
        disability: payload.disability,
        needs: payload.needs,
        notes: state.profile?.notes || ""
      },
      registerDraft: null
    });

    location.href = "register-success.html";
  });
})();