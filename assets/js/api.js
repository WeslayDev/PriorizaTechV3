window.Api = (() => {
  /**
   * Quando tiver backend Node:
   * - coloque enabled=true
   * - ajuste baseUrl
   */
  const config = {
    enabled: false,
    baseUrl: "http://localhost:3000/api"
  };

  async function request(method, path, body) {
    if (!config.enabled) {
      // Fallback local (front-only)
      return { ok: true, data: body ?? null };
    }

    const res = await fetch(config.baseUrl + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });

    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  }

  const get = (path) => request("GET", path);
  const post = (path, body) => request("POST", path, body);
  const patch = (path, body) => request("PATCH", path, body);
  const del = (path) => request("DELETE", path);

  return { config, get, post, patch, del };
})();