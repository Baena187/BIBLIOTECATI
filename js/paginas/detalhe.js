(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h, normalizarUrl } = BTI.util;
  const { criar: icone } = BTI.icones;

  const EXPLICACAO_NIVEL = {
    basico: 'Indicado para quem está começando no assunto e não precisa de conhecimento prévio.',
    intermediario: 'Indicado para quem já conhece os fundamentos e quer aprofundar.',
    avancado: 'Indicado para quem já tem experiência e busca conteúdo técnico detalhado.'
  };

  const EXPLICACAO_ACESSO = {
    gratuito: 'O conteúdo é disponibilizado gratuitamente pela fonte oficial.',
    pago: 'O acesso completo exige compra ou assinatura junto à fonte oficial. O BibliotecaTI não vende nem distribui a obra.',
    biblioteca: 'O material costuma estar disponível por empréstimo. Consulte a biblioteca da sua instituição.'
  };

  function nomeDoSite(url) {
    const normalizada = normalizarUrl(url);
    return normalizada ? new URL(normalizada).hostname : null;
  }

  async function detalhe({ parametros }) {
    const [material, areas] = await Promise.all([BTI.repo.obterMaterial(parametros.id), BTI.repo.listarAreas()]);

    if (!material) {
      return {
        titulo: 'Material não encontrado',
        no: h(
          'div',
          { class: 'container' },
          BTI.ui.estadoErro('Material não encontrado', 'Este material não existe ou foi removido.', h('a', { class: 'botao', href: '#/catalogo' }, 'Voltar ao catálogo'))
        )
      };
    }

    const area = areas.find((item) => item.id === material.areaId);
    const naoInformado = 'Não informado';
    const site = nomeDoSite(material.url);
    const estadoLink = BTI.verificacao.descrever(material);

    const linha = (rotulo, valor) => [h('dt', null, rotulo), h('dd', null, valor || naoInformado)];

    const lateral = h(
      'aside',
      { class: 'painel pilha', 'aria-label': 'Informações e acesso' },
      h(
        'dl',
        { class: 'lista-definicoes' },
        linha('Autor ou instituição', material.autor),
        linha('Área', area ? area.nome : ''),
        linha('Tema', material.tema),
        linha('Nível', material.nivel ? BTI.dominio.rotuloNivel(material.nivel) : ''),
        linha('Tipo de acesso', material.acesso ? BTI.dominio.rotuloAcesso(material.acesso) : ''),
        linha('Idioma', material.idioma ? BTI.dominio.rotuloIdioma(material.idioma) : ''),
        linha('Site da fonte', site)
      ),
      h('div', { class: 'linha' }, BTI.ui.botaoFonte(material), BTI.ui.botaoFavorito(material)),
      h('p', { class: 'alerta ' + estadoLink.classe, 'data-verificacao': BTI.verificacao.consultar(material).estado }, estadoLink.texto)
    );

    const principal = h(
      'div',
      { class: 'pilha' },
      material.incompleto
        ? h('p', { class: 'alerta alerta-aviso', role: 'note' }, 'Este registro está com dados incompletos. Alguns campos aparecem como “Não informado”.')
        : null,
      h('section', { 'aria-labelledby': 'titulo-sobre' }, h('h2', { id: 'titulo-sobre' }, 'Sobre este material'), h('p', null, material.descricao || 'Descrição não informada.')),
      h(
        'section',
        { 'aria-labelledby': 'titulo-nivel' },
        h('h2', { id: 'titulo-nivel' }, 'Nível de conhecimento'),
        h('p', null, EXPLICACAO_NIVEL[material.nivel] || 'Nível não informado.'),
        h('p', { class: 'texto-pequeno texto-suave' }, 'A classificação de nível é uma indicação editorial do catálogo, não uma definição da fonte.')
      ),
      h('section', { 'aria-labelledby': 'titulo-acesso' }, h('h2', { id: 'titulo-acesso' }, 'Como acessar'), h('p', null, EXPLICACAO_ACESSO[material.acesso] || 'Tipo de acesso não informado.')),
      material.palavrasChave.length
        ? h('section', { 'aria-labelledby': 'titulo-palavras' }, h('h2', { id: 'titulo-palavras' }, 'Palavras-chave'), h('div', { class: 'selos' }, material.palavrasChave.map((palavra) => BTI.ui.selo(palavra))))
        : null
    );

    const no = h(
      'div',
      { class: 'container' },
      BTI.ui.migalhas([
        { texto: 'Catálogo', href: '#/catalogo' },
        area ? { texto: area.nome, href: '#/area/' + encodeURIComponent(area.id) } : null,
        { texto: material.titulo || 'Material' }
      ].filter(Boolean)),
      h(
        'header',
        { class: 'pilha' },
        h('h1', null, material.titulo || 'Material sem título'),
        h('div', { class: 'selos' }, area ? BTI.ui.selo(area.nome) : null, BTI.ui.selo(BTI.dominio.rotuloNivel(material.nivel)), BTI.ui.seloAcesso(material.acesso), material.origem === 'local' ? BTI.ui.selo('Cadastrado localmente') : null)
      ),
      h('div', { class: 'detalhe' }, principal, lateral)
    );
    return { titulo: material.titulo || 'Material', no };
  }

  BTI.paginas.detalhe = detalhe;
})(window);
