window.PostAuthRedirect = {
  go: function (fallbackUrl) {
    const s = StorageLayer.read();
    const to = s.postAuthRedirect || fallbackUrl || "/index.html";
    StorageLayer.patch({ postAuthRedirect: null });
    location.href = to;
  }
};