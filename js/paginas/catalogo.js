(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h } = BTI.util;
  const { criar: icone } = BTI.icones;

  function campoSelecao(id, rotulo, opcoes, valor) {
    const selecao = h(
      'select',
      { id, class: 'entrada', name: id },
      h('option', { value: '' }, 'Todos'),
      opcoes.map((opcao) => h('option', { value: opcao.id }, opcao.rotulo))
    );
    selecao.value = opcoes.some((opcao) => opcao.id === valor) ? valor : '';
    return { selecao, campo: h('div', { class: 'campo' }, h('label', { for: id }, rotulo), selecao) };
  }

  async function catalogo({ consulta }) {
    const [areas, materiais] = await Promise.all([BTI.repo.listarAreas(), BTI.repo.listarMateriais()]);
    const areasPorId = new Map(areas.map((area) => [area.id, area]));

    const acessosPresentes = BTI.dominio.ACESSOS.filter((acesso) => materiais.some((m) => m.acesso === acesso.id));

    const entradaBusca = h('input', {
      id: 'busca',
      class: 'entrada',
      type: 'search',
      name: 'q',
      autocomplete: 'off',
      placeholder: 'Ex.: python, OWASP, Mozilla'
    });
    entradaBusca.value = consulta.get('q') || '';

    const filtroArea = campoSelecao('filtro-area', 'Área', areas.map((a) => ({ id: a.id, rotulo: a.nome })), consulta.get('area'));
    const filtroNivel = campoSelecao('filtro-nivel', 'Nível', BTI.dominio.NIVEIS, consulta.get('nivel'));
    const filtroAcesso = campoSelecao('filtro-acesso', 'Tipo de acesso', acessosPresentes, consulta.get('acesso'));
    const limpar = h('button', { type: 'button', class: 'botao botao-secundario', 'data-acao': 'limpar' }, 'Limpar filtros');

    const contagem = h('p', { class: 'texto-suave', 'aria-live': 'polite', 'data-contagem': 'resultados' });
    const resultados = h('div', { class: 'grade grade-3', 'data-lista': 'materiais' });
    const vazio = h('div');

    function criterios() {
      return {
        termo: entradaBusca.value,
        areaId: filtroArea.selecao.value,
        nivel: filtroNivel.selecao.value,
        acesso: filtroAcesso.selecao.value
      };
    }

    function desenhar() {
      const atual = criterios();
      BTI.roteador.atualizarConsulta({ q: atual.termo.trim(), area: atual.areaId, nivel: atual.nivel, acesso: atual.acesso });
      const encontrados = BTI.busca.pesquisar(materiais, atual);
      const filtrando = Boolean(atual.termo.trim() || atual.areaId || atual.nivel || atual.acesso);
      limpar.disabled = !filtrando;

      BTI.util.limpar(resultados);
      BTI.util.limpar(vazio);
      for (const material of encontrados) resultados.append(BTI.ui.cartaoMaterial(material, areasPorId));

      if (materiais.length === 0) {
        contagem.textContent = 'O catálogo está vazio.';
        vazio.append(
          BTI.ui.estado('livro', 'O catálogo está vazio', 'Ainda não há materiais cadastrados. Use a curadoria local para adicionar o primeiro.', h('a', { class: 'botao', href: '#/admin' }, 'Abrir curadoria local'))
        );
      } else if (encontrados.length === 0) {
        contagem.textContent = 'Nenhum material encontrado.';
        vazio.append(
          BTI.ui.estado('lupa', 'Nenhum material encontrado', 'Não encontramos materiais para essa combinação de pesquisa e filtros. Revise o termo digitado ou limpe os filtros.', h('button', { type: 'button', class: 'botao', 'data-acao': 'limpar-vazio', onclick: reiniciar }, 'Limpar pesquisa e filtros'))
        );
      } else {
        contagem.textContent = encontrados.length === 1 ? '1 material encontrado.' : encontrados.length + ' materiais encontrados.';
      }
    }

    function reiniciar() {
      entradaBusca.value = '';
      filtroArea.selecao.value = '';
      filtroNivel.selecao.value = '';
      filtroAcesso.selecao.value = '';
      desenhar();
      entradaBusca.focus();
    }

    entradaBusca.addEventListener('input', desenhar);
    for (const filtro of [filtroArea, filtroNivel, filtroAcesso]) filtro.selecao.addEventListener('change', desenhar);
    limpar.addEventListener('click', reiniciar);

    const formulario = h(
      'form',
      { class: 'painel', role: 'search', 'aria-label': 'Pesquisar materiais', onsubmit: (evento) => evento.preventDefault() },
      h('div', { class: 'campo' }, h('label', { for: 'busca' }, 'Pesquisar por título, autor ou palavra-chave'), h('div', { class: 'busca' }, icone('lupa'), entradaBusca)),
      h('div', { class: 'filtros' }, filtroArea.campo, filtroNivel.campo, filtroAcesso.campo, limpar)
    );

    desenhar();

    const no = h(
      'div',
      { class: 'container pilha' },
      h('header', null, h('h1', null, 'Catálogo de materiais'), h('p', { class: 'texto-suave' }, 'Pesquise e filtre os materiais disponíveis. Cada item leva à fonte oficial.')),
      formulario,
      contagem,
      vazio,
      resultados
    );
    return { titulo: 'Catálogo', no };
  }

  BTI.paginas.catalogo = catalogo;
})(window);
