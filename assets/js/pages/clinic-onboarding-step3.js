(function () {
  const form = document.getElementById("f3");
  const team = document.getElementById("team");
  if (!form || !team) return;

  const draft = ClinicData.getClinicDraft() || {};
  team.value = (draft.team || []).join("\n");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const arr = team.value.split("\n").map(s => s.trim()).filter(Boolean);
    ClinicData.setClinicDraft({ ...draft, team: arr, step: 3 });
    location.href = "step4.html";
  });
})();