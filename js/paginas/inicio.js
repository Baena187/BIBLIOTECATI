(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h } = BTI.util;
  const { criar: icone } = BTI.icones;

  function cartaoArea(area, total) {
    return h(
      'article',
      { class: 'cartao cartao-area', 'data-area': area.id },
      icone(area.icone || 'livro', 'icone icone-area'),
      h('h3', { class: 'cartao-titulo' }, area.nome),
      h('p', { class: 'texto-suave' }, area.descricao || ''),
      h(
        'div',
        { class: 'cartao-rodape' },
        h('span', { class: 'selo' }, total === 1 ? '1 material' : total + ' materiais'),
        h('a', { class: 'botao botao-secundario botao-pequeno', href: '#/area/' + encodeURIComponent(area.id) }, 'Ver materiais', h('span', { class: 'visualmente-oculto' }, ' de ' + area.nome))
      )
    );
  }

  async function inicio() {
    const [areas, materiais] = await Promise.all([BTI.repo.listarAreas(), BTI.repo.listarMateriais()]);

    const secaoAreas = h('section', { class: 'secao container', 'aria-labelledby': 'titulo-areas' }, h('div', { class: 'secao-cabecalho' }, h('h2', { id: 'titulo-areas' }, 'Áreas de conhecimento')));
    if (areas.length === 0) {
      secaoAreas.append(
        BTI.ui.estado('livro', 'Nenhuma área cadastrada', 'Cadastre uma área na curadoria local para organizar os materiais.', h('a', { class: 'botao', href: '#/admin' }, 'Abrir curadoria local'))
      );
    } else {
      secaoAreas.append(
        h('div', { class: 'grade grade-3' }, areas.map((area) => cartaoArea(area, materiais.filter((m) => m.areaId === area.id).length)))
      );
    }

    const passos = h(
      'section',
      { class: 'secao container', 'aria-labelledby': 'titulo-como' },
      h('div', { class: 'secao-cabecalho' }, h('h2', { id: 'titulo-como' }, 'Como usar')),
      h(
        'ol',
        { class: 'grade grade-3', role: 'list' },
        [
          ['Pesquise ou filtre', 'Procure por título, autor ou palavra-chave e refine por área, nível e tipo de acesso.'],
          ['Confira os detalhes', 'Veja a descrição, o nível indicado e como o material pode ser acessado.'],
          ['Vá à fonte oficial', 'Abra o material no site de quem o publica e salve os favoritos para voltar depois.']
        ].map(([titulo, texto], indice) =>
          h('li', { class: 'cartao' }, h('span', { class: 'selo' }, 'Passo ' + (indice + 1)), h('h3', { class: 'cartao-titulo' }, titulo), h('p', { class: 'texto-suave' }, texto))
        )
      )
    );

    const aviso = h(
      'section',
      { class: 'secao container', 'aria-labelledby': 'titulo-aviso' },
      h(
        'div',
        { class: 'aviso-legal' },
        icone('info', 'icone'),
        h(
          'div',
          null,
          h('h2', { id: 'titulo-aviso', class: 'cartao-titulo' }, 'Conteúdo legítimo, sem cópias'),
          h('p', { class: 'texto-suave' }, 'O BibliotecaTI não hospeda nem distribui livros protegidos por direitos autorais. Ele organiza materiais e direciona você para as fontes oficiais.')
        )
      )
    );

    const hero = h(
      'section',
      { class: 'hero', 'aria-labelledby': 'titulo-hero' },
      h(
        'div',
        { class: 'container' },
        h(
          'div',
          { class: 'hero-conteudo' },
          h('h1', { id: 'titulo-hero' }, 'BibliotecaTI'),
          h('p', null, 'Um catálogo de livros, documentações e cursos de Tecnologia da Informação para estudantes, com indicação de nível, tipo de acesso e link para a fonte oficial.'),
          h(
            'div',
            { class: 'linha' },
            h('a', { class: 'botao', href: '#/catalogo' }, icone('lupa'), 'Explorar o catálogo'),
            h('a', { class: 'botao botao-secundario', href: '#/favoritos' }, icone('estrela'), 'Meus favoritos')
          )
        )
      )
    );

    const no = h('div', null, hero, secaoAreas, passos, aviso);
    return { titulo: 'Início', no };
  }

  BTI.paginas.inicio = inicio;
})(window);
