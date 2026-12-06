(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});

  const NIVEIS = [
    { id: 'basico', rotulo: 'Básico' },
    { id: 'intermediario', rotulo: 'Intermediário' },
    { id: 'avancado', rotulo: 'Avançado' }
  ];

  const ACESSOS = [
    { id: 'gratuito', rotulo: 'Gratuito' },
    { id: 'pago', rotulo: 'Pago' },
    { id: 'biblioteca', rotulo: 'Biblioteca' }
  ];

  const IDIOMAS = [
    { id: 'pt-BR', rotulo: 'Português' },
    { id: 'en', rotulo: 'Inglês' }
  ];

  function rotulo(lista, id, padrao) {
    const item = lista.find((entrada) => entrada.id === id);
    return item ? item.rotulo : padrao || 'Não informado';
  }

  BTI.dominio = {
    NIVEIS,
    ACESSOS,
    IDIOMAS,
    rotuloNivel: (id) => rotulo(NIVEIS, id),
    rotuloAcesso: (id) => rotulo(ACESSOS, id),
    rotuloIdioma: (id) => rotulo(IDIOMAS, id)
  };
})(window);
