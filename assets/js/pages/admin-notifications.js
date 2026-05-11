(function () {
  AdminData.ensureSeed();

  const form = document.getElementById("form");
  if (!form) return;

  const t = AdminData.getTemplates();

  form.emailEnabled.checked = !!t.email?.enabled;
  form.emailSubject.value = t.email?.subject || "";
  form.emailBody.value = t.email?.body || "";

  form.smsEnabled.checked = !!t.sms?.enabled;
  form.smsBody.value = t.sms?.body || "";

  form.waEnabled.checked = !!t.whatsapp?.enabled;
  form.waBody.value = t.whatsapp?.body || "";

  form.pushEnabled.checked = !!t.push?.enabled;
  form.pushBody.value = t.push?.body || "";

  form.librasEnabled.checked = !!t.libras?.enabled;
  form.librasBody.value = t.libras?.body || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    AdminData.saveTemplates({
      email: { enabled: form.emailEnabled.checked, subject: form.emailSubject.value.trim(), body: form.emailBody.value.trim() },
      sms: { enabled: form.smsEnabled.checked, body: form.smsBody.value.trim() },
      whatsapp: { enabled: form.waEnabled.checked, body: form.waBody.value.trim() },
      push: { enabled: form.pushEnabled.checked, body: form.pushBody.value.trim() },
      libras: { enabled: form.librasEnabled.checked, body: form.librasBody.value.trim() }
    });

    alert("Templates salvos.");
  });
})();