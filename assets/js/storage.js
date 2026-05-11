window.StorageLayer = (() => {
  const KEY = "pcdsaude_site_v1";

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch { return {}; }
  }

  function write(next) {
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  }

  function patch(partial) {
    const current = read();
    return write({ ...current, ...partial });
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  return { read, write, patch, clear };
})();