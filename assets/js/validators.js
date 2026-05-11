window.Validators = (() => {
  const isNonEmpty = (v) => String(v || "").trim().length > 0;

  return { isNonEmpty };
})();