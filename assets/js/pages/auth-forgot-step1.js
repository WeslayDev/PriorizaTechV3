(function () {
  const form = document.getElementById("f1");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    StorageLayer.patch({
      forgotDraft: {
        channel: form.channel.value,
        target: form.target.value.trim()
      }
    });
    location.href = "forgot-step2.html";
  });
})();