(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h } = BTI.util;

  async function area({ parametros }) {
    const [areas, materiais] = await Promise.all([BTI.repo.listarAreas(), BTI.repo.listarMateriais()]);
    const atual = areas.find((item) => item.id === parametros.id);

    if (!atual) {
      return {
        titulo: 'Área não encontrada',
        no: h(
          'div',
          { class: 'container' },
          BTI.ui.estadoErro('Área não encontrada', 'Esta área não existe ou foi removida.', h('a', { class: 'botao', href: '#/' }, 'Voltar ao início'))
        )
      };
    }

    const areasPorId = new Map(areas.map((item) => [item.id, item]));
    const daArea = BTI.busca.pesquisar(materiais, { areaId: atual.id });
    const lista = h('div', { class: 'grade grade-3', 'data-lista': 'materiais' }, daArea.map((material) => BTI.ui.cartaoMaterial(material, areasPorId)));

    const no = h(
      'div',
      { class: 'container pilha' },
      BTI.ui.migalhas([{ texto: 'Início', href: '#/' }, { texto: atual.nome }]),
      h(
        'header',
        null,
        h('h1', null, atual.nome),
        h('p', { class: 'texto-suave' }, atual.descricao || ''),
        h('p', { class: 'texto-pequeno texto-suave' }, daArea.length === 1 ? '1 material nesta área.' : daArea.length + ' materiais nesta área.')
      ),
      daArea.length
        ? lista
        : BTI.ui.estado('livro', 'Ainda não há materiais nesta área', 'Cadastre materiais na curadoria local para que apareçam aqui.', h('a', { class: 'botao', href: '#/admin' }, 'Abrir curadoria local')),
      daArea.length ? h('a', { class: 'botao botao-secundario', href: '#/catalogo?area=' + encodeURIComponent(atual.id) }, 'Pesquisar e filtrar nesta área') : null
    );
    return { titulo: atual.nome, no };
  }

  BTI.paginas.area = area;
})(window);
