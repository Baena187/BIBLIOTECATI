(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  BTI.paginas = BTI.paginas || {};
  const { h, limpar } = BTI.util;
  const { criar: icone } = BTI.icones;

  function criarCampo({ id, rotulo, tipo, ajuda, lista, obrigatorio, largo }) {
    let entrada;
    if (tipo === 'select') entrada = h('select', { id, name: id, class: 'entrada' });
    else if (tipo === 'textarea') entrada = h('textarea', { id, name: id, class: 'entrada', rows: 4 });
    else entrada = h('input', { id, name: id, class: 'entrada', type: tipo || 'text', list: lista, autocomplete: 'off' });

    const erro = h('p', { id: id + '-erro', class: 'erro-campo', hidden: true });
    const descricoes = [];
    if (ajuda) descricoes.push(id + '-ajuda');
    entrada.setAttribute('aria-describedby', descricoes.concat(id + '-erro').join(' '));

    const no = h(
      'div',
      { class: 'campo' + (largo ? ' campo-largo' : '') },
      h('label', { for: id }, rotulo, obrigatorio ? h('span', { class: 'texto-suave' }, ' (obrigatório)') : null),
      entrada,
      ajuda ? h('p', { id: id + '-ajuda', class: 'ajuda' }, ajuda) : null,
      erro
    );

    function definirErro(mensagem) {
      erro.textContent = mensagem || '';
      erro.hidden = !mensagem;
      if (mensagem) entrada.setAttribute('aria-invalid', 'true');
      else entrada.removeAttribute('aria-invalid');
    }

    return { no, entrada, definirErro };
  }

  function preencherOpcoes(selecao, opcoes, textoInicial) {
    const valorAtual = selecao.value;
    limpar(selecao);
    selecao.append(h('option', { value: '' }, textoInicial));
    for (const opcao of opcoes) selecao.append(h('option', { value: opcao.id }, opcao.rotulo));
    selecao.value = opcoes.some((opcao) => opcao.id === valorAtual) ? valorAtual : '';
  }

  async function admin() {
    let areas = await BTI.repo.listarAreas();
    let materiais = await BTI.repo.listarMateriais();
    let editandoId = null;

    const status = h('div', { role: 'status', 'data-status': 'admin' });

    function avisar(texto, tipo) {
      limpar(status);
      if (texto) status.append(h('p', { class: 'alerta alerta-' + (tipo || 'sucesso') }, texto));
    }

    function avisarPersistencia(persistido) {
      if (persistido === false) {
        avisar('A alteração foi aplicada, mas não pôde ser salva neste navegador. Ela será perdida ao fechar a página.', 'aviso');
      }
    }

    /* Formulário de material */
    const campos = {
      titulo: criarCampo({ id: 'm-titulo', rotulo: 'Título', obrigatorio: true, largo: true }),
      autor: criarCampo({ id: 'm-autor', rotulo: 'Autor ou instituição responsável', obrigatorio: true }),
      areaId: criarCampo({ id: 'm-area', rotulo: 'Área de conhecimento', tipo: 'select', obrigatorio: true }),
      tema: criarCampo({ id: 'm-tema', rotulo: 'Tema', lista: 'temas-sugeridos', obrigatorio: true, ajuda: 'Escolha uma sugestão ou digite um tema novo.' }),
      nivel: criarCampo({ id: 'm-nivel', rotulo: 'Nível de conhecimento', tipo: 'select', obrigatorio: true }),
      acesso: criarCampo({ id: 'm-acesso', rotulo: 'Tipo de acesso', tipo: 'select', obrigatorio: true }),
      idioma: criarCampo({ id: 'm-idioma', rotulo: 'Idioma', tipo: 'select' }),
      url: criarCampo({ id: 'm-url', rotulo: 'Link da fonte oficial', tipo: 'url', obrigatorio: true, ajuda: 'Use o endereço completo, começando com https://.', largo: true }),
      descricao: criarCampo({ id: 'm-descricao', rotulo: 'Descrição breve', tipo: 'textarea', obrigatorio: true, ajuda: 'De 10 a 500 caracteres.', largo: true }),
      palavrasChave: criarCampo({ id: 'm-palavras', rotulo: 'Palavras-chave', ajuda: 'Separe por vírgulas. Máximo de 10.', largo: true })
    };
    const listaTemas = h('datalist', { id: 'temas-sugeridos' });
    preencherOpcoes(campos.nivel.entrada, BTI.dominio.NIVEIS, 'Selecione');
    preencherOpcoes(campos.acesso.entrada, BTI.dominio.ACESSOS, 'Selecione');
    preencherOpcoes(campos.idioma.entrada, BTI.dominio.IDIOMAS, 'Não informado');

    const tituloFormulario = h('h2', { id: 'titulo-form-material' });
    const resumoErros = h('div', { role: 'alert', 'data-erros': 'material' });
    const botaoSalvar = h('button', { type: 'submit', class: 'botao' });
    const botaoCancelar = h('button', { type: 'button', class: 'botao botao-secundario', hidden: true, onclick: () => iniciarEdicao(null) }, 'Cancelar edição');

    const formulario = h(
      'form',
      { class: 'painel pilha', id: 'form-material', novalidate: true, 'aria-labelledby': 'titulo-form-material' },
      tituloFormulario,
      resumoErros,
      h('div', { class: 'formulario-grade' }, Object.values(campos).map((campo) => campo.no)),
      listaTemas,
      h('div', { class: 'linha' }, botaoSalvar, botaoCancelar)
    );

    function atualizarOpcoesDependentes() {
      preencherOpcoes(campos.areaId.entrada, areas.map((area) => ({ id: area.id, rotulo: area.nome })), 'Selecione');
      limpar(listaTemas);
      for (const tema of BTI.busca.listarTemas(materiais)) listaTemas.append(h('option', { value: tema }));
    }

    function limparErros() {
      limpar(resumoErros);
      for (const campo of Object.values(campos)) campo.definirErro('');
    }

    function mostrarErros(erros) {
      limparErros();
      let primeiro = null;
      for (const [chave, campo] of Object.entries(campos)) {
        if (erros[chave]) {
          campo.definirErro(erros[chave]);
          primeiro = primeiro || campo.entrada;
        }
      }
      resumoErros.append(h('p', { class: 'alerta alerta-erro' }, erros.geral || 'Corrija os campos destacados para continuar.'));
      if (primeiro) primeiro.focus();
    }

    function iniciarEdicao(id) {
      editandoId = id;
      limparErros();
      const material = id ? materiais.find((item) => item.id === id) : null;
      for (const [chave, campo] of Object.entries(campos)) {
        const valor = material ? material[chave] : '';
        campo.entrada.value = Array.isArray(valor) ? valor.join(', ') : valor || '';
      }
      tituloFormulario.textContent = material ? 'Editar material' : 'Adicionar material';
      botaoSalvar.textContent = material ? 'Salvar alterações' : 'Adicionar material';
      botaoCancelar.hidden = !material;
      if (material) {
        formulario.scrollIntoView({ block: 'start' });
        campos.titulo.entrada.focus();
      }
    }

    formulario.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const entrada = {};
      for (const [chave, campo] of Object.entries(campos)) entrada[chave] = campo.entrada.value;
      const resultado = editandoId
        ? await BTI.repo.atualizarMaterial(editandoId, entrada)
        : await BTI.repo.criarMaterial(entrada);
      if (!resultado.ok) {
        mostrarErros(resultado.erros);
        return;
      }
      const editado = Boolean(editandoId);
      materiais = await BTI.repo.listarMateriais();
      iniciarEdicao(null);
      desenharTudo();
      avisar(editado ? 'Material atualizado.' : 'Material adicionado ao catálogo.');
      avisarPersistencia(resultado.persistido);
    });

    /* Lista de materiais */
    const corpoTabela = h('tbody');
    const tabela = h(
      'div',
      { class: 'tabela-rolavel' },
      h(
        'table',
        { class: 'tabela' },
        h('caption', { class: 'visualmente-oculto' }, 'Materiais cadastrados'),
        h('thead', null, h('tr', null, ['Título', 'Área', 'Nível', 'Acesso', 'Ações'].map((titulo) => h('th', { scope: 'col' }, titulo)))),
        corpoTabela
      )
    );
    const vazioMateriais = h('div');

    async function excluirMaterial(material) {
      const confirmado = await BTI.ui.confirmar('Excluir material?', 'O material “' + (material.titulo || 'sem título') + '” será removido do catálogo deste navegador.', 'Excluir');
      if (!confirmado) return;
      const resultado = await BTI.repo.excluirMaterial(material.id);
      if (!resultado.ok) {
        avisar(resultado.erros.geral, 'erro');
        return;
      }
      BTI.favoritos.remover(material.id);
      global.dispatchEvent(new CustomEvent('bti:favoritos'));
      materiais = await BTI.repo.listarMateriais();
      if (editandoId === material.id) iniciarEdicao(null);
      desenharTudo();
      avisar('Material excluído.');
      avisarPersistencia(resultado.persistido);
    }

    function desenharMateriais() {
      limpar(corpoTabela);
      limpar(vazioMateriais);
      const areasPorId = new Map(areas.map((area) => [area.id, area]));
      for (const material of materiais) {
        const nome = material.titulo || 'material sem título';
        corpoTabela.append(
          h(
            'tr',
            { 'data-material-id': material.id },
            h('td', null, h('a', { href: BTI.ui.rotaDetalhe(material.id) }, material.titulo || 'Material sem título'), material.incompleto ? h('span', { class: 'texto-pequeno texto-suave' }, ' (incompleto)') : null),
            h('td', null, areasPorId.has(material.areaId) ? areasPorId.get(material.areaId).nome : 'Não informado'),
            h('td', null, BTI.dominio.rotuloNivel(material.nivel)),
            h('td', null, BTI.dominio.rotuloAcesso(material.acesso)),
            h(
              'td',
              null,
              h(
                'div',
                { class: 'linha' },
                h('button', { type: 'button', class: 'botao botao-secundario botao-pequeno', 'data-acao': 'editar', onclick: () => iniciarEdicao(material.id) }, icone('lapis'), 'Editar', h('span', { class: 'visualmente-oculto' }, ' ' + nome)),
                h('button', { type: 'button', class: 'botao botao-perigo botao-pequeno', 'data-acao': 'excluir', onclick: () => excluirMaterial(material) }, icone('lixeira'), 'Excluir', h('span', { class: 'visualmente-oculto' }, ' ' + nome))
              )
            )
          )
        );
      }
      tabela.hidden = materiais.length === 0;
      if (materiais.length === 0) {
        vazioMateriais.append(BTI.ui.estado('livro', 'O catálogo está vazio', 'Use o formulário acima para adicionar o primeiro material ou restaure o catálogo de demonstração.'));
      }
    }

    /* Áreas */
    const listaAreas = h('ul', { class: 'pilha', role: 'list', 'data-lista': 'areas' });
    const campoNomeArea = criarCampo({ id: 'a-nome', rotulo: 'Nome da nova área', obrigatorio: true });
    const campoDescricaoArea = criarCampo({ id: 'a-descricao', rotulo: 'Descrição', ajuda: 'Opcional, até 200 caracteres.' });
    const formularioArea = h(
      'form',
      { class: 'painel pilha', id: 'form-area', novalidate: true, 'aria-labelledby': 'titulo-form-area' },
      h('h3', { id: 'titulo-form-area' }, 'Cadastrar área'),
      campoNomeArea.no,
      campoDescricaoArea.no,
      h('div', { class: 'linha' }, h('button', { type: 'submit', class: 'botao' }, icone('mais'), 'Adicionar área'))
    );

    formularioArea.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      campoNomeArea.definirErro('');
      campoDescricaoArea.definirErro('');
      const resultado = await BTI.repo.criarArea({ nome: campoNomeArea.entrada.value, descricao: campoDescricaoArea.entrada.value });
      if (!resultado.ok) {
        campoNomeArea.definirErro(resultado.erros.nome);
        campoDescricaoArea.definirErro(resultado.erros.descricao);
        (resultado.erros.nome ? campoNomeArea : campoDescricaoArea).entrada.focus();
        return;
      }
      campoNomeArea.entrada.value = '';
      campoDescricaoArea.entrada.value = '';
      areas = await BTI.repo.listarAreas();
      desenharTudo();
      avisar('Área cadastrada.');
      avisarPersistencia(resultado.persistido);
    });

    async function excluirArea(area) {
      const confirmado = await BTI.ui.confirmar('Excluir área?', 'A área “' + area.nome + '” será removida. Só é possível excluir áreas sem materiais.', 'Excluir');
      if (!confirmado) return;
      const resultado = await BTI.repo.excluirArea(area.id);
      if (!resultado.ok) {
        avisar(resultado.erros.geral, 'erro');
        return;
      }
      areas = await BTI.repo.listarAreas();
      desenharTudo();
      avisar('Área excluída.');
      avisarPersistencia(resultado.persistido);
    }

    function desenharAreas() {
      limpar(listaAreas);
      for (const area of areas) {
        const total = materiais.filter((material) => material.areaId === area.id).length;
        listaAreas.append(
          h(
            'li',
            { class: 'cartao', 'data-area-id': area.id },
            h('div', { class: 'cartao-topo' }, h('div', null, h('h3', { class: 'cartao-titulo' }, area.nome), h('p', { class: 'texto-pequeno texto-suave' }, total === 1 ? '1 material' : total + ' materiais')), h('button', { type: 'button', class: 'botao botao-perigo botao-pequeno', 'data-acao': 'excluir-area', onclick: () => excluirArea(area) }, icone('lixeira'), 'Excluir', h('span', { class: 'visualmente-oculto' }, ' área ' + area.nome)))
          )
        );
      }
    }

    function desenharTudo() {
      atualizarOpcoesDependentes();
      desenharMateriais();
      desenharAreas();
    }

    async function restaurar() {
      const confirmado = await BTI.ui.confirmar('Restaurar catálogo de demonstração?', 'Todas as alterações feitas neste navegador (materiais e áreas) serão descartadas. Os favoritos de materiais que deixarem de existir também serão removidos.', 'Restaurar');
      if (!confirmado) return;
      const resultado = await BTI.repo.restaurarDemonstracao();
      areas = await BTI.repo.listarAreas();
      materiais = await BTI.repo.listarMateriais();
      const existentes = new Set(materiais.map((material) => material.id));
      for (const id of BTI.favoritos.listar()) if (!existentes.has(id)) BTI.favoritos.remover(id);
      global.dispatchEvent(new CustomEvent('bti:favoritos'));
      iniciarEdicao(null);
      desenharTudo();
      avisar('Catálogo de demonstração restaurado.');
      avisarPersistencia(resultado.persistido);
    }

    iniciarEdicao(null);
    desenharTudo();

    const no = h(
      'div',
      { class: 'container pilha' },
      h('header', null, h('h1', null, 'Curadoria local (demonstração)')),
      h(
        'div',
        { class: 'alerta alerta-aviso', role: 'note' },
        h('strong', null, 'Ferramenta demonstrativa. '),
        'Não há login nem servidor: quem abrir o aplicativo neste navegador pode alterar o catálogo, e as alterações ficam salvas apenas neste navegador e neste dispositivo. Esta tela não deve ser considerada uma administração segura.'
      ),
      status,
      h('section', { class: 'pilha', 'aria-labelledby': 'titulo-materiais' }, h('h2', { id: 'titulo-materiais' }, 'Materiais'), formulario, vazioMateriais, tabela),
      h('section', { class: 'pilha', 'aria-labelledby': 'titulo-areas-admin' }, h('h2', { id: 'titulo-areas-admin' }, 'Áreas de conhecimento'), listaAreas, formularioArea),
      h(
        'section',
        { class: 'pilha', 'aria-labelledby': 'titulo-dados' },
        h('h2', { id: 'titulo-dados' }, 'Dados locais'),
        h('p', { class: 'texto-suave' }, 'Descarta tudo o que foi cadastrado ou editado e volta ao catálogo de demonstração original.'),
        h('div', { class: 'linha' }, h('button', { type: 'button', class: 'botao botao-perigo', 'data-acao': 'restaurar', onclick: restaurar }, 'Restaurar catálogo de demonstração'))
      )
    );
    return { titulo: 'Curadoria local', no };
  }

  BTI.paginas.admin = admin;
})(window);
