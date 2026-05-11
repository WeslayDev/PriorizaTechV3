(function () {
  // Garante que exista pelo menos 1 agendamento pra Fluxo 04 não ficar vazio
  SchedulingData.ensureSeedAppointments();

  // Se tiver um rascunho antigo travado, você pode decidir limpar.
  // Aqui vou manter, mas você pode limpar se quiser:
  // SchedulingData.clearDraft();
})();