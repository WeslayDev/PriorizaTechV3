(function () {
  SchedulingData.seedDbIfMissing();

  const s = StorageLayer.read();
  const email = s.auth?.user?.email || "";
  const clinicId = SchedulingData.ensureClinicAccountLink(email);

  const data = SchedulingData.getClinicData(clinicId);

  const specForm = document.getElementById("specForm");
  const docForm = document.getElementById("docForm");
  const specList = document.getElementById("specList");
  const docList = document.getElementById("docList");
  const tele = document.getElementById("telemedicine");
  const accChecks = document.getElementById("accChecks");
  const saveServices = document.getElementById("saveServices");

  const ACC_OPTIONS = [
    "Rampa/Elevador",
    "Banheiro Adaptado",
    "Vaga PCD",
    "Atend. Prioritário",
    "Intérprete Libras",
    "Sinalização Tátil"
  ];

  function renderList(el, items, onRemove) {
    if (!el) return;
    if (!items.length) {
      el.innerHTML = `<div class="muted">Nenhum item cadastrado.</div>`;
      return;
    }
    el.innerHTML = items.map((x, i) => `
      <div class="list-item" style="display:flex; align-items:center; justify-content:space-between; gap:12px">
        <div><b>${x}</b></div>
        <button class="btn btn-light" type="button" data-remove="${i}">Remover</button>
      </div>
    `).join("");

    el.onclick = (e) => {
      const idx = e.target.closest("[data-remove]")?.getAttribute("data-remove");
      if (idx == null) return;
      onRemove(Number(idx));
    };
  }

  function render() {
    renderList(specList, data.specialties, (i) => {
      data.specialties.splice(i, 1);
      StorageLayer.patch({ db: SchedulingData.getDb() }); // garantir persistência do objeto atual
      // melhor: re-salvar pelo setDb
      const db = SchedulingData.getDb();
      db.clinicData[clinicId] = data;
      SchedulingData.setDb(db);
      SchedulingData.syncClinicToPublicCatalog(clinicId);
      render();
    });

    renderList(docList, data.doctors, (i) => {
      data.doctors.splice(i, 1);
      const db = SchedulingData.getDb();
      db.clinicData[clinicId] = data;
      SchedulingData.setDb(db);
      SchedulingData.syncClinicToPublicCatalog(clinicId);
      render();
    });

    if (tele) tele.checked = !!data.telemedicine;

    if (accChecks) {
      accChecks.innerHTML = ACC_OPTIONS.map(opt => {
        const checked = (data.accessibility || []).includes(opt);
        return `
          <label style="display:flex; gap:10px; align-items:center">
            <input type="checkbox" value="${opt}" ${checked ? "checked" : ""}/>
            ${opt}
          </label>
        `;
      }).join("");
    }
  }

  specForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (specForm.name.value || "").trim();
    if (!name) return;
    if (!data.specialties.includes(name)) data.specialties.push(name);
    specForm.reset();

    const db = SchedulingData.getDb();
    db.clinicData[clinicId] = data;
    SchedulingData.setDb(db);
    SchedulingData.syncClinicToPublicCatalog(clinicId);
    render();
  });

  docForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (docForm.name.value || "").trim();
    if (!name) return;
    if (!data.doctors.includes(name)) data.doctors.push(name);
    docForm.reset();

    const db = SchedulingData.getDb();
    db.clinicData[clinicId] = data;
    SchedulingData.setDb(db);
    SchedulingData.syncClinicToPublicCatalog(clinicId);
    render();
  });

  saveServices?.addEventListener("click", () => {
    data.telemedicine = !!tele.checked;

    const selectedAcc = accChecks
      ? [...accChecks.querySelectorAll("input[type='checkbox']:checked")].map(x => x.value)
      : [];
    data.accessibility = selectedAcc;

    const db = SchedulingData.getDb();
    db.clinicData[clinicId] = data;
    SchedulingData.setDb(db);
    SchedulingData.syncClinicToPublicCatalog(clinicId);

    alert("Cadastro salvo e publicado na busca do paciente.");
  });

  render();
})();