(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const CHAVE = 'favoritos';

  function listar() {
    const ids = BTI.storage.ler(CHAVE, []);
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  }

  function contem(id) {
    return listar().includes(id);
  }

  function alternar(id) {
    const ids = listar();
    const favorito = !ids.includes(id);
    const novos = favorito ? ids.concat(id) : ids.filter((item) => item !== id);
    const persistido = BTI.storage.gravar(CHAVE, novos);
    return { favorito, persistido };
  }

  function remover(id) {
    const ids = listar();
    if (ids.includes(id)) BTI.storage.gravar(CHAVE, ids.filter((item) => item !== id));
  }

  BTI.favoritos = { listar, contem, alternar, remover };
})(window);
