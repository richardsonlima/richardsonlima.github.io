/* Vektia LPI-1, PT -> EN da página pipeline.html (Estudo de caso). Os estágios vêm de pipeline-data.js e
   traduzem por title_en, sub_en e purpose_en; o que não tiver o campo fica em português. */
(function () {
  if (!window.I18N) return;
  window.I18N.register({
    "Estudo de caso, Vektia LPI-1": "Case study, Vektia LPI-1",
    "Estudo de caso · do boot ao hardening": "Case study · from boot to hardening",
    "Servidor Linux": "Linux server",
    "de ponta a ponta": "end to end",
    "Como ler o estudo de caso.": "How to read the case study.",
    "É um desenho didático, não a descrição de um servidor específico.": "This is a teaching design, not the description of a specific server.",
    "Visão geral": "Overview",
    "Estágio a estágio": "Stage by stage",
    "conceitual": "conceptual",
    "executado": "executed",
    "CONCEITUAL": "CONCEPTUAL",
    "EXECUTADO": "EXECUTED",
    "Propósito": "Purpose",
    "Fluxo": "Flow",
    "Objetivos exercitados": "Objectives exercised",
    "Código": "Code",
    "Armadilhas": "Pitfalls",
    "ATENÇÃO": "WARNING",
    "Como conferir": "How to check",
    "Comando": "Command",
    "O que a saída confirma": "What the output confirms",
    "Este estágio não roda em contêiner. Qualquer saída mostrada é um exemplo típico.": "This stage does not run in a container. Any output shown is a typical example.",
    "BASE · máquina, boot e contas": "BASE · machine, boot and accounts",
    "SERVIÇOS · rede e serviços essenciais": "SERVICES · network and essential services",
    "SEGURANÇA · acesso e endurecimento": "SECURITY · access and hardening"
  });
})();
