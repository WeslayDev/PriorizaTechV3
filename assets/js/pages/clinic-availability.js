(function () {
  SchedulingData.seedDbIfMissing();

  const s = StorageLayer.read();
  const email = s.auth?.user?.email || "";
  const clinicId = SchedulingData.ensureClinicAccountLink(email);
  const data = SchedulingData.getClinicData(clinicId);

  const form = document.getElementById("availForm");
  if (!form) return;

  const a = data.availability || {};

  // hydrate
  ["mon","tue","wed","thu","fri","sat","sun"].forEach(k => {
    if (form[k]) form[k].checked = !!a[k];
  });
  if (form.start) form.start.value = a.start || "08:00";
  if (form.end) form.end.value = a.end || "17:00";
  if (form.slotMinutes) form.slotMinutes.value = a.slotMinutes || 30;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    data.availability = {
      mon: !!form.mon.checked,
      tue: !!form.tue.checked,
      wed: !!form.wed.checked,
      thu: !!form.thu.checked,
      fri: !!form.fri.checked,
      sat: !!form.sat.checked,
      sun: !!form.sun.checked,
      start: form.start.value || "08:00",
      end: form.end.value || "17:00",
      slotMinutes: Number(form.slotMinutes.value || 30)
    };

    const db = SchedulingData.getDb();
    db.clinicData[clinicId] = data;
    SchedulingData.setDb(db);
    SchedulingData.syncClinicToPublicCatalog(clinicId);

    alert("Disponibilidade salva.");
  });
})();