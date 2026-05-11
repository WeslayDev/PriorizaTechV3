(function () {
  // Marca a etapa como visitada (útil pro backend depois)
  StorageLayer.patch({
    onboarding: { ...(StorageLayer.read().onboarding || {}), step2VisitedAt: new Date().toISOString() }
  });
})();