(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h } = BTI.util;

  async function favoritos() {
    const [areas, materiais] = await Promise.all([BTI.repo.listarAreas(), BTI.repo.listarMateriais()]);
    const areasPorId = new Map(areas.map((area) => [area.id, area]));
    const existentes = new Set(materiais.map((material) => material.id));

    for (const id of BTI.favoritos.listar()) {
      if (!existentes.has(id)) BTI.favoritos.remover(id);
    }

    const contagem = h('p', { class: 'texto-suave', 'aria-live': 'polite', 'data-contagem': 'favoritos' });
    const lista = h('div', { class: 'grade grade-3', 'data-lista': 'favoritos' });
    const vazio = h('div');

    function desenhar() {
      const ids = new Set(BTI.favoritos.listar());
      const salvos = BTI.busca.pesquisar(materiais.filter((material) => ids.has(material.id)), {});
      BTI.util.limpar(lista);
      BTI.util.limpar(vazio);
      for (const material of salvos) lista.append(BTI.ui.cartaoMaterial(material, areasPorId, desenhar));
      if (salvos.length === 0) {
        contagem.textContent = 'Nenhum favorito salvo.';
        vazio.append(BTI.ui.estado('estrela', 'Você ainda não tem favoritos', 'Use a estrela nos cartões do catálogo para guardar materiais e encontrá-los aqui depois.', h('a', { class: 'botao', href: '#/catalogo' }, 'Explorar o catálogo')));
      } else {
        contagem.textContent = salvos.length === 1 ? '1 favorito salvo.' : salvos.length + ' favoritos salvos.';
      }
    }
    desenhar();

    const no = h(
      'div',
      { class: 'container pilha' },
      h('header', null, h('h1', null, 'Meus favoritos'), h('p', { class: 'texto-suave' }, 'Os favoritos ficam salvos apenas neste navegador e neste dispositivo. Eles não são sincronizados com outros aparelhos.')),
      contagem,
      vazio,
      lista
    );
    return { titulo: 'Favoritos', no };
  }

  BTI.paginas.favoritos = favoritos;
})(window);
