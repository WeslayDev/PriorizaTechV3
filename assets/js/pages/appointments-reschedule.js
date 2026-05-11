(function () {
  const summary = document.getElementById("summary");
  const form = document.getElementById("rForm");
  const backLink = document.getElementById("backLink");
  if (!summary || !form || !backLink) return;

  const url = new URL(location.href);
  const id = url.searchParams.get("id");

  const appts = SchedulingData.getAppointments();
  const a = appts.find(x => x.id === id);

  if (!a) {
    summary.innerHTML = `<div class="notice notice-warn"><strong>Agendamento não encontrado.</strong></div>`;
    return;
  }

  backLink.href = `/meus-agendamentos/detalhes.html?id=${encodeURIComponent(id)}`;

  summary.innerHTML = `
    <div class="summary-row"><strong>Clínica</strong><span>${a.clinic}</span></div>
    <div class="summary-row"><strong>Atual</strong><span>${a.date} • ${a.time}</span></div>
    <div class="summary-row"><strong>Especialidade</strong><span>${a.specialty || "Consulta"}</span></div>
  `;

  // sugestão: data de hoje + 3 dias (front-only)
  const today = new Date();
  today.setDate(today.getDate() + 3);
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  form.date.value = `${yyyy}-${mm}-${dd}`;
  form.time.value = a.time || "10:00";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const newDate = form.date.value;
    const newTime = form.time.value;

    const next = appts.map(x => x.id === id ? { ...x, date: newDate, time: newTime } : x);
    StorageLayer.patch({ appointments: next });

    location.href = `/meus-agendamentos/detalhes.html?id=${encodeURIComponent(id)}`;
  });
})();