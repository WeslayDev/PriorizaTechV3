(function () {
  // Lê o ID selecionado (salvo na busca/resultados)
  const s = StorageLayer.read();
  const sel = s.selectedClinic || null;

  const title = document.getElementById("title");
  const subtitle = document.getElementById("subtitle");
  const info = document.getElementById("info");
  const acc = document.getElementById("acc");
  const docs = document.getElementById("docs");
  const specs = document.getElementById("specs");
  const btn = document.getElementById("scheduleBtn");

  const clinics = (s.clinicsCatalog || SchedulingData?.getClinics?.() || []);
  const clinic = clinics.find(c => c.id === sel) || clinics[0];

  if (!clinic) {
    if (title) title.textContent = "Clínica";
    if (subtitle) subtitle.textContent = "Nenhuma clínica selecionada.";
    if (btn) btn.setAttribute("href", "/agendamento/busca.html");
    return;
  }

  // Salva no storage o contexto do agendamento
  StorageLayer.patch({
    bookingDraft: {
      clinicId: clinic.id,
      clinic: clinic.name,
      specialty: clinic.specialties?.[0] || "",
      doctor: clinic.doctors?.[0] || "",
      date: "",
      time: "",
      priorityPCD: false,
      specialInfo: ""
    }
  });

  if (title) title.textContent = clinic.name;
  if (subtitle) subtitle.textContent = "Detalhes e acessibilidade.";

  if (info) {
    info.innerHTML = `
      <div><strong>Endereço:</strong> <span class="muted">${clinic.address || "—"}</span></div>
      <div><strong>Cidade:</strong> <span class="muted">${clinic.city || "—"}</span></div>
      <div><strong>Telefone:</strong> <span class="muted">${clinic.phone || "—"}</span></div>
    `;
  }

  function pillList(el, items) {
    if (!el) return;
    const arr = Array.isArray(items) ? items : [];
    el.innerHTML = arr.length
      ? arr.map(i => `<span class="pill">${i}</span>`).join("")
      : `<span class="muted">Não informado</span>`;
  }

  pillList(acc, clinic.accessibility);
  pillList(docs, clinic.doctors);
  pillList(specs, clinic.specialties);

  // Aqui é o principal: vai para escolher data/hora
  if (btn) btn.setAttribute("href", "/agendamento/data-hora.html");
})();