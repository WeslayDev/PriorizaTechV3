(function () {
  SchedulingData.seedDbIfMissing();

  const form = document.getElementById("searchForm");
  const mode = document.getElementById("mode");
  const q = document.getElementById("q");
  const accWrap = document.getElementById("accFilters");

  // Se existir no HTML (opcional)
  const citySel = document.getElementById("city");
  const districtSel = document.getElementById("district");
  const teleChk = document.getElementById("telemedicine");

  // Popular selects se existirem
  const catalog = SchedulingData.getFiltersCatalog();
  if (citySel) {
    citySel.innerHTML = `<option value="">Todas</option>` + catalog.cities.map(c => `<option value="${c}">${c}</option>`).join("");
  }
  if (districtSel) {
    districtSel.innerHTML = `<option value="">Todos</option>` + catalog.districts.map(d => `<option value="${d}">${d}</option>`).join("");
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const acc = accWrap
      ? [...accWrap.querySelectorAll("input[type='checkbox']:checked")].map(x => x.value)
      : [];

    StorageLayer.patch({
      searchFilters: {
        mode: mode?.value || "especialidade",
        q: q?.value || "",
        accessibility: acc,
        city: citySel?.value || "",
        district: districtSel?.value || "",
        telemedicine: teleChk ? !!teleChk.checked : (mode?.value === "telemedicina")
      }
    });

    location.href = "/agendamento/resultados.html";
  });
})();