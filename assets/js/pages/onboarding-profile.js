(function () {
  const form = document.getElementById("profileForm");
  const chipsWrap = document.getElementById("profileChips");
  const recoText = document.getElementById("recoText");
  const recoChips = document.getElementById("recoChips");

  if (!form || !chipsWrap) return;

  const suggestions = {
    visual: ["Alto contraste", "Fonte ampliada", "Leitura clara"],
    auditiva: ["Legendas", "Alertas visuais", "Comunicação por texto"],
    motora: ["Botões maiores", "Navegação simples", "Atalhos"],
    cognitiva: ["Linguagem simples", "Passo a passo", "Ícones claros"],
    multipla: ["Personalização avançada", "Atalhos", "Suporte híbrido"],
  };

  function setChipChecked(label, checked) {
    label.dataset.checked = checked ? "true" : "false";
  }

  function syncChipsUI() {
    chipsWrap.querySelectorAll(".chip").forEach(label => {
      const input = label.querySelector("input");
      setChipChecked(label, !!input?.checked);
    });
  }

  function getSelected() {
    return chipsWrap.querySelector("input[name='disability']:checked")?.value || "";
  }

  function renderReco(type) {
    recoChips.innerHTML = "";
    if (!type) {
      recoText.textContent = "Selecione um perfil para ver sugestões.";
      return;
    }
    recoText.textContent = "Sugestões para melhorar sua experiência:";
    (suggestions[type] || []).forEach(t => {
      const span = document.createElement("span");
      span.className = "chip";
      span.dataset.checked = "true";
      span.textContent = t;
      recoChips.appendChild(span);
    });
  }

  // preload state
  const state = StorageLayer.read();
  const profile = state.profile || {};
  if (profile.disability) {
    const input = chipsWrap.querySelector(`input[value="${profile.disability}"]`);
    if (input) input.checked = true;
  }
  form.notes.value = profile.notes || "";

  syncChipsUI();
  renderReco(getSelected());

  chipsWrap.addEventListener("click", () => {
    syncChipsUI();
    renderReco(getSelected());
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const disability = getSelected();
    if (!disability) {
      recoText.textContent = "Selecione um tipo de deficiência para continuar.";
      return;
    }

    StorageLayer.patch({
      profile: {
        ...profile,
        disability,
        notes: form.notes.value.trim()
      },
      onboarding: { ...(state.onboarding || {}), step3DoneAt: new Date().toISOString() }
    });

    location.href = "interface.html";
  });
})();