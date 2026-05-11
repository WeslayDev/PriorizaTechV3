(function () {
  window.AuthUI = {
    setChipChecked(label, checked) {
      label.dataset.checked = checked ? "true" : "false";
    },
    bindChips(container) {
      if (!container) return;
      container.querySelectorAll(".chip").forEach(label => {
        const input = label.querySelector("input");
        label.dataset.checked = input?.checked ? "true" : "false";

        label.addEventListener("click", () => {
          if (!input) return;
          if (input.type === "radio") {
            // radio: desmarca outros
            container.querySelectorAll("input[type='radio'][name='" + input.name + "']").forEach(r => r.checked = false);
            container.querySelectorAll(".chip").forEach(c => c.dataset.checked = "false");
            input.checked = true;
            label.dataset.checked = "true";
          } else {
            input.checked = !input.checked;
            label.dataset.checked = input.checked ? "true" : "false";
          }
        });
      });
    }
  };
})();