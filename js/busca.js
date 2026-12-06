(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { normalizar } = BTI.util;

  function pontuar(material, tokens) {
    const titulo = normalizar(material.titulo);
    const autor = normalizar(material.autor);
    const outros = normalizar([material.tema].concat(material.palavrasChave || []).join(' '));
    let pontos = 0;
    for (const token of tokens) {
      let achou = false;
      if (titulo.includes(token)) {
        pontos += 3;
        achou = true;
      }
      if (autor.includes(token)) {
        pontos += 2;
        achou = true;
      }
      if (outros.includes(token)) {
        pontos += 1;
        achou = true;
      }
      if (!achou) return 0;
    }
    return pontos;
  }

  function comparar(a, b) {
    return String(a.titulo || '').localeCompare(String(b.titulo || ''), 'pt-BR', { sensitivity: 'base' });
  }

  function pesquisar(materiais, criterios) {
    const { termo = '', areaId = '', nivel = '', acesso = '' } = criterios || {};
    const tokens = normalizar(termo).split(/\s+/).filter(Boolean);

    const filtrados = materiais.filter(
      (m) =>
        (!areaId || m.areaId === areaId) &&
        (!nivel || m.nivel === nivel) &&
        (!acesso || m.acesso === acesso)
    );

    if (tokens.length === 0) return filtrados.slice().sort(comparar);

    return filtrados
      .map((material) => ({ material, pontos: pontuar(material, tokens) }))
      .filter((item) => item.pontos > 0)
      .sort((a, b) => b.pontos - a.pontos || comparar(a.material, b.material))
      .map((item) => item.material);
  }

  function listarTemas(materiais) {
    const temas = new Map();
    for (const m of materiais) {
      if (m.tema) temas.set(normalizar(m.tema), m.tema);
    }
    return Array.from(temas.values()).sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
  }

  BTI.busca = { pesquisar, listarTemas };
})(window);
