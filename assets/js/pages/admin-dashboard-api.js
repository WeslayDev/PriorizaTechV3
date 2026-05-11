(function () {
  const API = "http://localhost:3001";

  async function getJSON(path) {
    const res = await fetch(API + path);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  }

  async function postJSON(path, body) {
    const res = await fetch(API + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  }

  function setText(id, v) {
    const el = document.getElementById(id);
    if (el) el.textContent = `${v}`;
  }

  // Charts
  let chartClinics, chartPatients;

  function renderCharts({ clinics, users }) {
    if (!window.Chart) return;

    // Clinics: telemedicina sim/não
    const yes = clinics.filter(c => Number(c.telemedicine) === 1 || c.telemedicine === true).length;
    const no = clinics.length - yes;

    const ctxClinics = document.getElementById("chartClinics");
    if (ctxClinics) {
      chartClinics?.destroy?.();
      chartClinics = new Chart(ctxClinics, {
        type: "pie",
        data: {
          labels: ["Com telemedicina", "Sem telemedicina"],
          datasets: [{ data: [yes, no], backgroundColor: ["#38bdf8", "#7c3aed"] }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }

    // Patients: PCD sim/não
    const pcdYes = users.filter(u => Number(u.pcd) === 1).length;
    const pcdNo = users.length - pcdYes;

    const ctxPatients = document.getElementById("chartPatients");
    if (ctxPatients) {
      chartPatients?.destroy?.();
      chartPatients = new Chart(ctxPatients, {
        type: "pie",
        data: {
          labels: ["PCD", "Não PCD"],
          datasets: [{ data: [pcdYes, pcdNo], backgroundColor: ["#fde047", "#1d4ed8"] }]
        },
        options: { plugins: { legend: { position: "bottom" } } }
      });
    }
  }

  async function render() {
    const summary = await getJSON("/admin/summary");
    setText("kpiClinics", summary.kpis.clinics);
    setText("kpiDoctors", summary.kpis.doctors);
    setText("kpiPatients", summary.kpis.users);
    setText("kpiAppointments", summary.kpis.appointments);

    const clinicsRes = await getJSON("/admin/clinics");
    const usersRes = await getJSON("/admin/users");
    const apptsRes = await getJSON("/admin/appointments");

    const clinics = clinicsRes.clinics || [];
    const users = usersRes.users || [];
    const appts = apptsRes.appointments || [];

    setText("clinicsCount", clinics.length);
    setText("usersCount", users.length);

    // Render listas/tabelas se existirem no HTML
    const clinicsList = document.getElementById("clinicsList");
    if (clinicsList) {
      clinicsList.innerHTML = clinics.map(c => `
        <div class="list-item">
          <b>${c.name}</b>
          <div class="muted">${c.city} • ${c.district}</div>
          <div class="muted">${c.address || ""}</div>
          <div class="muted">Telefone: ${c.phone || "—"}</div>
          <div class="muted">Telemedicina: ${Number(c.telemedicine) === 1 ? "Sim" : "Não"}</div>
          <div class="muted">Ativa: ${Number(c.active) === 1 ? "Sim" : "Não"}</div>
          <div class="muted"><b>ID:</b> ${c.id}</div>
        </div>
      `).join("") || `<div class="muted">Nenhuma clínica.</div>`;
    }

    const usersList = document.getElementById("usersList");
    if (usersList) {
      usersList.innerHTML = users.map(u => `
        <div class="list-item">
          <b>${u.name}</b>
          <div class="muted">${u.email}</div>
          <div class="muted">Idade: ${u.age ?? "—"}</div>
          <div class="muted">PCD: ${Number(u.pcd) === 1 ? "Sim" : "Não"}</div>
          <div class="muted"><b>ID:</b> ${u.id}</div>
        </div>
      `).join("") || `<div class="muted">Nenhum usuário.</div>`;
    }

    // Se você estiver usando a versão “nova” com tabelas:
    const clinicsTbody = document.getElementById("clinicsTbody");
    if (clinicsTbody) {
      clinicsTbody.innerHTML = clinics.map(c => {
        const my = appts.filter(a => a.clinicId === c.id);
        const tele = my.filter(a => a.type === "telemedicina").length;
        const pres = my.length - tele;
        return `
          <tr>
            <td><strong>${c.name}</strong><br/><span class="muted">ID: ${c.id}</span></td>
            <td class="muted">${c.city} • ${c.district}</td>
            <td><span class="tag">—</span></td>
            <td>${Number(c.telemedicine) === 1 ? `<span class="tag">Sim</span>` : `<span class="tag">Não</span>`}</td>
            <td class="muted">${my.length} total<br/>
              <span class="tag">${pres} presencial</span>
              <span class="tag">${tele} tele</span>
            </td>
          </tr>
        `;
      }).join("") || `<tr><td colspan="5" class="muted">Sem clínicas.</td></tr>`;
    }

    const patientsTbody = document.getElementById("patientsTbody");
    if (patientsTbody) {
      patientsTbody.innerHTML = users.map(u => {
        const my = appts.filter(a => a.userId === u.id);
        const clinicNames = [...new Set(my.map(a => a.clinicName).filter(Boolean))];
        const types = [...new Set(my.map(a => a.type).filter(Boolean))];
        return `
          <tr>
            <td><strong>${u.name}</strong><br/><span class="muted">${u.email}</span></td>
            <td>${u.age ?? "—"}</td>
            <td>${Number(u.pcd) === 1 ? `<span class="tag">PCD</span>` : `<span class="tag">Não PCD</span>`}</td>
            <td class="muted">${clinicNames.slice(0,3).join(", ") || "—"}${clinicNames.length>3?"…":""}</td>
            <td class="muted">${types.join(", ") || "—"}</td>
          </tr>
        `;
      }).join("") || `<tr><td colspan="5" class="muted">Sem pacientes.</td></tr>`;
    }

    renderCharts({ clinics, users });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const seedBtn = document.getElementById("seedBtn");
    seedBtn?.addEventListener("click", async () => {
      seedBtn.disabled = true;
      const old = seedBtn.textContent;
      seedBtn.textContent = "Gerando...";
      try {
        await postJSON("/seed", {});
        await render();
      } catch (e) {
        console.error(e);
        alert("Erro ao gerar seed no backend. Veja o console.");
      } finally {
        seedBtn.disabled = false;
        seedBtn.textContent = old;
      }
    });

    render().catch(err => {
      console.error(err);
      alert("Não consegui carregar dados do backend. Confirme se ele está rodando em http://localhost:3001");
    });
  });
})();