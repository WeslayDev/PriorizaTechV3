(function () {
  if (window.__A11Y_WIDGET_MOUNTED__) return;
  window.__A11Y_WIDGET_MOUNTED__ = true;

  const DEFAULTS = {
    contrast: "normal",   // normal | high
    font: "md",           // md | lg | xl
    reduceMotion: false,  // boolean
    reading: false        // boolean (modo leitura)
  };

  function readPrefs() {
    const s = (window.StorageLayer?.read?.() || {});
    const p = s.accessibilityPrefs || {};
    return {
      contrast: p.contrast ?? DEFAULTS.contrast,
      font: p.font ?? DEFAULTS.font,
      reduceMotion: !!(p.reduceMotion ?? DEFAULTS.reduceMotion),
      reading: !!(p.reading ?? DEFAULTS.reading)
    };
  }

  function applyPrefsToDom(prefs) {
    // Mantém compatível com o que você já usa
    document.documentElement.dataset.contrast = prefs.contrast === "high" ? "high" : "normal";
    document.documentElement.dataset.font = prefs.font || "md";
    document.documentElement.dataset.reduceMotion = prefs.reduceMotion ? "true" : "false";

    // Novo dataset
    document.documentElement.dataset.reading = prefs.reading ? "true" : "false";
  }

  function writePrefs(next) {
    StorageLayer.patch({ accessibilityPrefs: next });

    // Se existir um handler seu, usa (mas garante o reading)
    if (window.Accessibility?.applyPrefs) {
      window.Accessibility.applyPrefs(next);
      // aplica também reading, caso o applyPrefs não conheça
      document.documentElement.dataset.reading = next.reading ? "true" : "false";
      return;
    }

    applyPrefsToDom(next);
  }

  function togglePanel(panel, open) {
    if (open) {
      panel.hidden = false;
      panel.setAttribute("aria-hidden", "false");
      panel.querySelector("button, a, input, select")?.focus();
    } else {
      panel.hidden = true;
      panel.setAttribute("aria-hidden", "true");
    }
  }

  function build() {
    const wrap = document.createElement("div");
    wrap.className = "a11y-widget";
    wrap.innerHTML = `
      <div class="a11y-panel" hidden aria-hidden="true">
        <div class="a11y-head">
          <div>
            <strong>Acessibilidade</strong>
            <span>Ajuste a experiência do site</span>
          </div>
          <button class="a11y-close" type="button" aria-label="Fechar painel">Fechar</button>
        </div>

        <div class="a11y-body">
          <div class="a11y-actions" aria-label="Ações rápidas">
            <button class="a11y-btn" type="button" data-font="md">
              Fonte padrão
              <small>Tamanho normal</small>
            </button>
            <button class="a11y-btn" type="button" data-font="lg">
              Fonte grande
              <small>Melhor leitura</small>
            </button>
            <button class="a11y-btn" type="button" data-font="xl">
              Fonte muito grande
              <small>Maior destaque</small>
            </button>
            <a class="a11y-btn" href="/onboarding/interface.html">
              Preferências completas
              <small>Mais opções</small>
            </a>
          </div>

          <div class="a11y-actions" aria-label="Restaurar configurações">
            <button class="a11y-btn" type="button" data-reset="true">
              Restaurar padrão
              <small>Desfaz todas as alterações</small>
            </button>
            <button class="a11y-btn" type="button" data-reading-jump="true">
              Dicas para leitor de tela
              <small>Atalhos e navegação</small>
            </button>
          </div>

          <div class="a11y-row">
            <div>
              <strong>Alto contraste</strong>
              <span>Melhora a visualização</span>
            </div>
            <button class="a11y-toggle" type="button" role="switch" aria-checked="false" data-key="contrast"></button>
          </div>

          <div class="a11y-row">
            <div>
              <strong>Modo leitura</strong>
              <span>Layout mais simples e legível</span>
            </div>
            <button class="a11y-toggle" type="button" role="switch" aria-checked="false" data-key="reading"></button>
          </div>

          <div class="a11y-row">
            <div>
              <strong>Reduzir animações</strong>
              <span>Menos movimento na tela</span>
            </div>
            <button class="a11y-toggle" type="button" role="switch" aria-checked="false" data-key="motion"></button>
          </div>

          <div class="notice" style="margin-top:2px">
            <strong>Atalho</strong>
            <p class="muted" style="margin:6px 0 0">
              Pressione <b>Alt + A</b> para abrir/fechar este painel.
            </p>
          </div>
        </div>

        <div class="a11y-foot">
          Dica: leitores de tela funcionam melhor com navegação por teclado. Use Tab / Shift+Tab.
        </div>
      </div>

      <button class="a11y-fab" type="button" aria-label="Abrir menu de acessibilidade" title="Acessibilidade (Alt+A)">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path fill="currentColor" d="M12 2a2 2 0 1 0 0 4a2 2 0 0 0 0-4Zm9 7.5c0 .83-.67 1.5-1.5 1.5H15v2.25l2.34 7.02c.26.79-.17 1.65-.96 1.91c-.79.26-1.65-.17-1.91-.96L12.75 16H11.2l-1.72 5.22c-.26.79-1.12 1.22-1.91.96c-.79-.26-1.22-1.12-.96-1.91L9 13.25V11H4.5C3.67 11 3 10.33 3 9.5S3.67 8 4.5 8h15c.83 0 1.5.67 1.5 1.5Z"/>
        </svg>
      </button>
    `;
    document.body.appendChild(wrap);

    const panel = wrap.querySelector(".a11y-panel");
    const fab = wrap.querySelector(".a11y-fab");
    const closeBtn = wrap.querySelector(".a11y-close");

    const toggles = wrap.querySelectorAll(".a11y-toggle");
    const fontBtns = wrap.querySelectorAll("[data-font]");
    const resetBtn = wrap.querySelector("[data-reset='true']");
    const tipsBtn = wrap.querySelector("[data-reading-jump='true']");

    function syncUI() {
      const prefs = readPrefs();

      const setSwitch = (key, on) => {
        const el = wrap.querySelector(`.a11y-toggle[data-key="${key}"]`);
        if (!el) return;
        el.dataset.on = on ? "true" : "false";
        el.setAttribute("aria-checked", on ? "true" : "false");
      };

      setSwitch("contrast", prefs.contrast === "high");
      setSwitch("motion", !!prefs.reduceMotion);
      setSwitch("reading", !!prefs.reading);
    }

    function toggleOpen() {
      togglePanel(panel, panel.hidden);
    }

    fab.addEventListener("click", toggleOpen);
    closeBtn.addEventListener("click", () => togglePanel(panel, false));

    document.addEventListener("click", (e) => {
      if (panel.hidden) return;
      if (!wrap.contains(e.target)) togglePanel(panel, false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) togglePanel(panel, false);
      if (e.altKey && (e.key === "a" || e.key === "A")) {
        e.preventDefault();
        toggleOpen();
      }
    });

    toggles.forEach(btn => {
      btn.addEventListener("click", () => {
        const prefs = readPrefs();

        if (btn.dataset.key === "contrast") {
          writePrefs({ ...prefs, contrast: prefs.contrast === "high" ? "normal" : "high" });
        }
        if (btn.dataset.key === "motion") {
          writePrefs({ ...prefs, reduceMotion: !prefs.reduceMotion });
        }
        if (btn.dataset.key === "reading") {
          writePrefs({ ...prefs, reading: !prefs.reading });
        }

        syncUI();
      });
    });

    fontBtns.forEach(b => {
      b.addEventListener("click", () => {
        const prefs = readPrefs();
        writePrefs({ ...prefs, font: b.dataset.font });
        syncUI();
      });
    });

    resetBtn?.addEventListener("click", () => {
      writePrefs({ ...DEFAULTS });
      syncUI();
    });

    tipsBtn?.addEventListener("click", () => {
      alert(
        "Dicas para leitores de tela e navegação por teclado:\n\n" +
        "• Use TAB para avançar e Shift+TAB para voltar.\n" +
        "• Use Enter para ativar botões/links.\n" +
        "• Use o link 'Pular para o conteúdo' no topo da página.\n" +
        "• Atalho do painel: Alt + A.\n"
      );
    });

    // aplica datasets se prefs já existirem
    applyPrefsToDom(readPrefs());
    syncUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();