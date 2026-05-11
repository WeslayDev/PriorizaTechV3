(function () {
  const form = document.getElementById("nForm");
  if (!form) return;

  const s = StorageLayer.read();
  const prefs = s.notificationPrefs || {
    push: true, sms: true, email: true, whatsapp: false, libras: false
  };

  form.push.checked = !!prefs.push;
  form.sms.checked = !!prefs.sms;
  form.email.checked = !!prefs.email;
  form.whatsapp.checked = !!prefs.whatsapp;
  form.libras.checked = !!prefs.libras;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    StorageLayer.patch({
      notificationPrefs: {
        push: form.push.checked,
        sms: form.sms.checked,
        email: form.email.checked,
        whatsapp: form.whatsapp.checked,
        libras: form.libras.checked
      }
    });
    alert("Preferências de notificação salvas.");
  });
})();