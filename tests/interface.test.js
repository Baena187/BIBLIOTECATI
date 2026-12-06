(function () {
  'use strict';

  const { teste, afirmar, igual, abrir, ir, esperar, $, $$, digitar, selecionar, clicar, titulosVisiveis } = T;
  const G = 'Interface';

  const CHAVE_CATALOGO = 'bibliotecati:v1:catalogo';

  function luminancia(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contraste(a, b) {
    const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (maior + 0.05) / (menor + 0.05);
  }

  async function preencherFormulario(valores) {
    const mapa = { titulo: 'm-titulo', autor: 'm-autor', areaId: 'm-area', tema: 'm-tema', nivel: 'm-nivel', acesso: 'm-acesso', idioma: 'm-idioma', url: 'm-url', descricao: 'm-descricao', palavrasChave: 'm-palavras' };
    for (const [chave, valor] of Object.entries(valores)) {
      const campo = $('#' + mapa[chave]);
      if (campo.tagName === 'SELECT') selecionar(campo, valor);
      else digitar(campo, valor);
    }
  }

  const novoMaterial = {
    titulo: 'Material de teste local',
    autor: 'Equipe de testes',
    areaId: 'web',
    tema: 'Testes',
    nivel: 'basico',
    acesso: 'gratuito',
    idioma: 'pt-BR',
    descricao: 'Material criado pelo teste automatizado da curadoria.',
    url: 'https://example.com/material-de-teste',
    palavrasChave: 'teste, curadoria'
  };

  /* 1. Inicialização */
  teste(G, '01 Inicialização: página inicial carrega sem erros, com marca e navegação', async () => {
    const { doc } = await abrir('/');
    igual($('h1').textContent, 'BibliotecaTI');
    igual(doc.title, 'Início · BibliotecaTI');
    igual($$('.navegacao a').length, 4);
    afirmar($$('a[href="#/catalogo"]').length >= 1, 'acesso ao catálogo na página inicial');
    igual(doc.documentElement.lang, 'pt-BR');
  });

  /* 2. Três áreas */
  teste(G, '02 Áreas: as três áreas aparecem na página inicial com contagem e levam aos seus materiais', async () => {
    await abrir('/');
    const nomes = $$('[data-area] .cartao-titulo').map((n) => n.textContent);
    igual(nomes, ['Desenvolvimento Web', 'Dados', 'Cibersegurança']);
    clicar($('[data-area="dados"] a'));
    await esperar(() => $('h1') && $('h1').textContent === 'Dados', 'página da área Dados');
    const titulos = titulosVisiveis();
    igual(titulos.length, 8);
    afirmar(titulos.includes('PostgreSQL: Tutorial') && !titulos.includes('OWASP Top 10'), 'somente materiais da área');
  });

  /* 3. Navegação pelo catálogo */
  teste(G, '03 Catálogo: lista todos os materiais, ordenados por título, com os dados do RF03', async () => {
    await abrir('/catalogo');
    igual(titulosVisiveis().length, 25);
    const ordenados = titulosVisiveis().slice().sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }));
    igual(titulosVisiveis(), ordenados);
    const cartao = $('[data-material="owasp-cheat-sheets"]');
    const texto = cartao.textContent;
    for (const trecho of ['OWASP Cheat Sheet Series', 'OWASP Foundation', 'Cibersegurança', 'Segurança de aplicações web', 'Intermediário', 'Gratuito']) {
      afirmar(texto.includes(trecho), 'cartão sem: ' + trecho);
    }
    afirmar(cartao.querySelector('a[href^="https://cheatsheetseries.owasp.org"]'), 'link para a fonte oficial');
    igual($('[data-contagem="resultados"]').textContent, '25 materiais encontrados.');
  });

  /* 4. Pesquisa */
  teste(G, '04 Pesquisa: por título, autor e palavra-chave; sem resultados mostra estado vazio', async () => {
    await abrir('/catalogo');
    const busca = $('#busca');
    digitar(busca, 'postgresql');
    igual(titulosVisiveis(), ['PostgreSQL: A linguagem SQL', 'PostgreSQL: Tutorial']);
    digitar(busca, 'kleppmann');
    igual(titulosVisiveis(), ['Designing Data-Intensive Applications']);
    digitar(busca, 'laboratórios');
    igual(titulosVisiveis(), ['Web Security Academy']);
    digitar(busca, 'seguranca owasp');
    igual(titulosVisiveis().length, 3);
    digitar(busca, 'zzzxyz');
    igual(titulosVisiveis().length, 0);
    afirmar($('.estado h2').textContent === 'Nenhum material encontrado');
    igual($('[data-contagem="resultados"]').textContent, 'Nenhum material encontrado.');
    clicar($('[data-acao="limpar-vazio"]'));
    igual(titulosVisiveis().length, 25);
    igual($('#busca').value, '');
  });

  /* 5. Filtros combinados */
  teste(G, '05 Filtros: área, nível e acesso combinam entre si e com a pesquisa; limpar restaura', async () => {
    const { janela } = await abrir('/catalogo');
    selecionar($('#filtro-area'), 'ciberseguranca');
    igual(titulosVisiveis().length, 8);
    selecionar($('#filtro-nivel'), 'intermediario');
    igual(titulosVisiveis().length, 3);
    selecionar($('#filtro-acesso'), 'pago');
    igual(titulosVisiveis().length, 0);
    selecionar($('#filtro-area'), 'dados');
    selecionar($('#filtro-nivel'), 'avancado');
    igual(titulosVisiveis(), ['Designing Data-Intensive Applications']);
    selecionar($('#filtro-acesso'), '');
    selecionar($('#filtro-nivel'), '');
    digitar($('#busca'), 'python');
    igual(titulosVisiveis().length, 4, 'três materiais de Python e o pandas (palavra-chave python)');
    afirmar(janela.location.hash.includes('q=python') && janela.location.hash.includes('area=dados'), 'filtros refletidos no endereço');
    clicar($('[data-acao="limpar"]'));
    igual(titulosVisiveis().length, 25);
    igual($('#filtro-area').value, '');
    afirmar($('[data-acao="limpar"]').disabled, 'botão limpar desabilitado sem filtros');
  });

  teste(G, '05b Filtros iniciais vêm do endereço (link compartilhável)', async () => {
    await abrir('/catalogo?area=web&nivel=basico');
    igual($('#filtro-area').value, 'web');
    igual(titulosVisiveis().length, 4);
  });

  /* 6. Detalhes */
  teste(G, '06 Detalhes: mostra descrição, nível, acesso, área, autor e fonte', async () => {
    await abrir('/catalogo');
    clicar($('[data-material="python-tutorial"] .cartao-titulo a'));
    await esperar(() => $('h1') && $('h1').textContent === 'O tutorial de Python', 'detalhe');
    const texto = $('main').textContent;
    for (const trecho of ['Python Software Foundation', 'Dados', 'Básico', 'Gratuito', 'Português', 'docs.python.org', 'Sobre este material', 'Como acessar', 'indicação editorial']) {
      afirmar(texto.includes(trecho), 'detalhe sem: ' + trecho);
    }
    afirmar($$('.migalhas a').length === 2, 'trilha de navegação');
  });

  teste(G, '06b Detalhes: material inexistente mostra erro compreensível', async () => {
    await abrir('/material/nao-existe');
    igual($('h1') ? $('h1').textContent : $('.estado h2').textContent, 'Material não encontrado');
    afirmar($('[role="alert"]'), 'mensagem de erro anunciada');
    afirmar($('a[href="#/catalogo"]'), 'caminho de volta');
  });

  /* 7. Links externos */
  teste(G, '07 Acesso externo: link abre em nova aba com rel seguro; status de verificação só aparece com registro', async () => {
    await abrir('/material/mdn-html');
    const link = $('aside a.botao');
    igual(link.getAttribute('href'), 'https://developer.mozilla.org/pt-BR/docs/Web/HTML');
    igual(link.getAttribute('target'), '_blank');
    afirmar(link.rel.includes('noopener') && link.rel.includes('noreferrer'));
    igual($('[data-verificacao]').getAttribute('data-verificacao'), 'verificado');
    afirmar($('[data-verificacao]').textContent.includes('06/12/2026'), 'data da verificação exibida');
  });

  teste(G, '07b URLs inválidas e links não verificados são tratados', async () => {
    const dados = {
      versao: 1,
      areas: [{ id: 'web', nome: 'Desenvolvimento Web', descricao: '', icone: 'web' }],
      materiais: [
        { id: 'ruim', titulo: 'Link quebrado', autor: 'A', areaId: 'web', tema: 'T', nivel: 'basico', acesso: 'gratuito', descricao: 'Descrição com tamanho suficiente.', url: 'javascript:alert(1)', origem: 'local' },
        { id: 'novo', titulo: 'Link novo', autor: 'A', areaId: 'web', tema: 'T', nivel: 'basico', acesso: 'gratuito', descricao: 'Descrição com tamanho suficiente.', url: 'https://example.org/livro', origem: 'local' }
      ]
    };
    localStorage.clear();
    localStorage.setItem(CHAVE_CATALOGO, JSON.stringify(dados));
    await abrir('/catalogo', { manter: true });
    const cartaoRuim = $('[data-material="ruim"]');
    afirmar(!cartaoRuim.querySelector('a[href^="javascript"]'), 'nunca gerar link javascript:');
    const botao = cartaoRuim.querySelector('button[disabled]');
    afirmar(botao && botao.textContent === 'Link indisponível', 'botão desabilitado com explicação');
    await ir('/material/ruim');
    await esperar(() => $('h1') && $('h1').textContent === 'Link quebrado', 'detalhe do material ruim');
    igual($('[data-verificacao]').getAttribute('data-verificacao'), 'invalido');
    afirmar(!$('aside a[target="_blank"]'), 'sem link externo para URL inválida');
    await ir('/material/novo');
    await esperar(() => $('h1') && $('h1').textContent === 'Link novo', 'detalhe do material novo');
    igual($('[data-verificacao]').getAttribute('data-verificacao'), 'nao_verificado');
    afirmar($('[data-verificacao]').textContent.includes('ainda não foi verificado'));
  });

  /* 8 e 9. Favoritos */
  teste(G, '08 Favoritos: adicionar, listar e remover', async () => {
    await abrir('/catalogo');
    const estrela = $('[data-material="mdn-html"] .favorito-botao');
    igual(estrela.getAttribute('aria-pressed'), 'false');
    clicar(estrela);
    igual(estrela.getAttribute('aria-pressed'), 'true');
    afirmar(estrela.getAttribute('aria-label').startsWith('Remover dos favoritos'));
    clicar($('[data-material="python-tutorial"] .favorito-botao'));
    igual($('#contador-favoritos').textContent, '2');
    await ir('/favoritos', '[data-lista="favoritos"]');
    igual(titulosVisiveis(), ['HTML: Linguagem de Marcação de Hipertexto', 'O tutorial de Python']);
    igual($('[data-contagem="favoritos"]').textContent, '2 favoritos salvos.');
    clicar($('[data-material="mdn-html"] .favorito-botao'));
    igual(titulosVisiveis(), ['O tutorial de Python']);
    clicar($('[data-material="python-tutorial"] .favorito-botao'));
    igual(titulosVisiveis().length, 0);
    afirmar($('.estado h2').textContent === 'Você ainda não tem favoritos');
    igual($('#contador-favoritos').textContent, '0');
  });

  teste(G, '09 Persistência: favoritos sobrevivem ao recarregar a página', async () => {
    await abrir('/catalogo');
    clicar($('[data-material="nist-csf"] .favorito-botao'));
    await T.recarregar();
    igual($('#contador-favoritos').textContent, '1');
    await ir('/favoritos', '[data-lista="favoritos"]');
    igual(titulosVisiveis(), ['NIST Cybersecurity Framework']);
  });

  /* 10 e 11. Curadoria local */
  teste(G, '10 Curadoria: cadastrar, editar e excluir material, com persistência', async () => {
    await abrir('/admin');
    afirmar($('main').textContent.includes('não deve ser considerada uma administração segura'), 'aviso de limitação');
    await preencherFormulario(novoMaterial);
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $('[data-status="admin"] .alerta-sucesso'), 'mensagem de sucesso');
    const linha = await esperar(() => $$('tbody tr').find((tr) => tr.textContent.includes('Material de teste local')), 'linha na tabela');
    afirmar(linha);
    igual($$('tbody tr').length, 26);

    await T.recarregar();
    await ir('/catalogo', '#busca');
    digitar($('#busca'), 'material de teste local');
    igual(titulosVisiveis(), ['Material de teste local']);

    await ir('/admin', '#form-material');
    clicar($$('tbody tr').find((tr) => tr.textContent.includes('Material de teste local')).querySelector('[data-acao="editar"]'));
    igual($('#m-titulo').value, 'Material de teste local');
    igual($('#m-palavras').value, 'teste, curadoria');
    digitar($('#m-titulo'), 'Material editado');
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $$('tbody tr').some((tr) => tr.textContent.includes('Material editado')), 'linha editada');
    igual($$('tbody tr').length, 26);

    clicar($$('tbody tr').find((tr) => tr.textContent.includes('Material editado')).querySelector('[data-acao="excluir"]'));
    clicar(await esperar(() => $('dialog[open] [data-confirmar]'), 'diálogo de confirmação'));
    await esperar(() => $$('tbody tr').length === 25, 'exclusão');
    await T.recarregar();
    igual($$('tbody tr').length, 25);
  });

  teste(G, '10b Curadoria: cancelar a confirmação não exclui; excluir remove dos favoritos', async () => {
    await abrir('/catalogo');
    clicar($('[data-material="mdn-css"] .favorito-botao'));
    await ir('/admin', '#form-material');
    const excluirCss = () => $$('tbody tr').find((tr) => tr.textContent.includes('CSS: Folhas')).querySelector('[data-acao="excluir"]');
    clicar(excluirCss());
    const cancelar = await esperar(() => $('dialog[open] .botao-secundario'), 'diálogo');
    clicar(cancelar);
    await esperar(() => !$('dialog'), 'diálogo fechado');
    igual($$('tbody tr').length, 25);
    clicar(excluirCss());
    clicar(await esperar(() => $('dialog[open] [data-confirmar]'), 'diálogo'));
    await esperar(() => $$('tbody tr').length === 24, 'exclusão');
    igual($('#contador-favoritos').textContent, '0');
  });

  teste(G, '11 Validação: campos obrigatórios e URL inválida impedem o cadastro e são anunciados', async () => {
    await abrir('/admin');
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $('[data-erros="material"] .alerta-erro'), 'resumo de erros');
    for (const id of ['m-titulo', 'm-autor', 'm-area', 'm-tema', 'm-nivel', 'm-acesso', 'm-url', 'm-descricao']) {
      igual($('#' + id).getAttribute('aria-invalid'), 'true', 'campo sem aria-invalid: ' + id);
      afirmar(!$('#' + id + '-erro').hidden, 'mensagem de erro oculta: ' + id);
    }
    igual($('#m-titulo').ownerDocument.activeElement.id, 'm-titulo', 'foco no primeiro campo inválido');
    igual($$('tbody tr').length, 25, 'nada foi cadastrado');

    await preencherFormulario(Object.assign({}, novoMaterial, { url: 'javascript:alert(1)' }));
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $('#m-url-erro').textContent.includes('Endereço inválido'), 'erro de URL');
    igual($('#m-titulo').getAttribute('aria-invalid'), null, 'campos corretos não ficam marcados');
    igual($$('tbody tr').length, 25);

    await preencherFormulario({ url: 'https://example.com/ok' });
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $$('tbody tr').length === 26, 'cadastro após correção');
    igual($('#m-url').getAttribute('aria-invalid'), null);
  });

  teste(G, '11b Segurança: HTML digitado no cadastro é exibido como texto, nunca executado', async () => {
    const { janela } = await abrir('/admin');
    await preencherFormulario(Object.assign({}, novoMaterial, { titulo: '<img src=x onerror="window.__xss=1"> Título', autor: '<script>window.__xss=2</script>', descricao: 'Descrição <b>em negrito</b> com tamanho suficiente.' }));
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $$('tbody tr').length === 26, 'cadastro');
    await ir('/catalogo', '#busca');
    digitar($('#busca'), 'onerror');
    const cartao = $('[data-lista="materiais"] .cartao');
    afirmar(cartao, 'cartão encontrado');
    igual(cartao.querySelectorAll('img, script, b').length, 0, 'nenhum elemento injetado');
    afirmar(cartao.textContent.includes('<img src=x onerror='), 'texto literal exibido');
    afirmar(!janela.__xss, 'script não executou');
  });

  teste(G, '12 Áreas: cadastrar nova área, vê-la na página inicial; bloquear exclusão com materiais', async () => {
    await abrir('/admin');
    digitar($('#a-nome'), 'ab');
    clicar($('#form-area button[type="submit"]'));
    await esperar(() => !$('#a-nome-erro').hidden, 'erro de nome curto');
    digitar($('#a-nome'), 'Redes de Computadores');
    digitar($('#a-descricao'), 'Protocolos, infraestrutura e serviços de rede.');
    clicar($('#form-area button[type="submit"]'));
    await esperar(() => $('[data-area-id="redes-de-computadores"]'), 'área listada');
    await ir('/', '[data-area]');
    igual($$('[data-area]').length, 4);
    afirmar($('[data-area="redes-de-computadores"]').textContent.includes('0 materiais'));
    await ir('/area/redes-de-computadores', '.estado');
    afirmar($('.estado h2').textContent.includes('Ainda não há materiais'), 'estado vazio da área');

    await ir('/admin', '#form-area');
    clicar($('[data-area-id="web"] [data-acao="excluir-area"]'));
    clicar(await esperar(() => $('dialog[open] [data-confirmar]'), 'diálogo'));
    await esperar(() => $('[data-status="admin"] .alerta-erro'), 'bloqueio');
    afirmar($('[data-status="admin"]').textContent.includes('ainda possui materiais'));
    igual($$('[data-area-id]').length, 4);

    clicar($('[data-area-id="redes-de-computadores"] [data-acao="excluir-area"]'));
    clicar(await esperar(() => $('dialog[open] [data-confirmar]'), 'diálogo'));
    await esperar(() => $$('[data-area-id]').length === 3, 'área vazia excluída');
  });

  teste(G, '12b Restaurar catálogo de demonstração descarta alterações locais', async () => {
    await abrir('/admin');
    await preencherFormulario(novoMaterial);
    clicar($('#form-material button[type="submit"]'));
    await esperar(() => $$('tbody tr').length === 26, 'cadastro');
    clicar($('[data-acao="restaurar"]'));
    clicar(await esperar(() => $('dialog[open] [data-confirmar]'), 'diálogo'));
    await esperar(() => $$('tbody tr').length === 25, 'restauração');
  });

  /* 13. Erros e estados */
  teste(G, '13 Estados: catálogo vazio e dados incompletos são tratados', async () => {
    localStorage.clear();
    localStorage.setItem(CHAVE_CATALOGO, JSON.stringify({ versao: 1, areas: [{ id: 'web', nome: 'Desenvolvimento Web', descricao: '', icone: 'web' }], materiais: [] }));
    await abrir('/catalogo', { manter: true });
    afirmar($('.estado h2').textContent === 'O catálogo está vazio');
    afirmar($('a[href="#/admin"]'), 'caminho para cadastrar');
    await ir('/area/web', '.estado');
    afirmar($('.estado').textContent.includes('Ainda não há materiais'));

    localStorage.setItem(CHAVE_CATALOGO, JSON.stringify({ versao: 1, areas: [{ id: 'web', nome: 'Desenvolvimento Web', descricao: '', icone: 'web' }], materiais: [{ id: 'x1', titulo: 'Registro parcial', areaId: 'web' }, { id: 'x2' }] }));
    await abrir('/catalogo', { manter: true });
    igual($$('[data-material]').length, 2);
    afirmar($('[data-material="x1"]').textContent.includes('Registro com dados incompletos'));
    afirmar($('[data-material="x2"]').textContent.includes('Material sem título'));
    await ir('/material/x1', 'aside');
    afirmar($('main').textContent.includes('Não informado'));
    afirmar($('main').textContent.includes('dados incompletos'));
  });

  teste(G, '13b Estados: falha de armazenamento avisa o usuário e o app continua funcionando', async () => {
    const { janela } = await abrir('/catalogo');
    janela.BTI.storage.usarArmazenamento({ getItem: () => null, setItem() { throw new Error('cheio'); }, removeItem() {} });
    clicar($('[data-material="mdn-html"] .favorito-botao'));
    await esperar(() => $('[data-aviso="armazenamento"]'), 'aviso de armazenamento');
    afirmar($('[data-aviso="armazenamento"]').textContent.includes('Não foi possível salvar'));
    igual($('[data-material="mdn-html"] .favorito-botao').getAttribute('aria-pressed'), 'true', 'estado em memória continua válido');
  });

  teste(G, '13c Rota desconhecida mostra página de erro com saída', async () => {
    await abrir('/rota/que/nao/existe');
    afirmar($('.estado h2').textContent === 'Página não encontrada');
    afirmar($('a[href="#/"]'));
  });

  /* 12. Responsividade */
  teste(G, '14 Responsividade (390 px): sem rolagem horizontal e com menu recolhível', async () => {
    const { doc } = await abrir('/', { largura: 390, altura: 800 });
    for (const rota of ['/', '/catalogo', '/material/ddia-kleppmann', '/favoritos', '/admin', '/area/web']) {
      await ir(rota);
      await T.pausa(200);
      afirmar(doc.documentElement.scrollWidth <= 390, 'rolagem horizontal em ' + rota + ' (largura ' + doc.documentElement.scrollWidth + ')');
    }
    const botao = $('#menu-botao');
    const janela = T.app.janela;
    afirmar(janela.getComputedStyle(botao).display !== 'none', 'botão de menu visível');
    igual(janela.getComputedStyle($('#navegacao')).display, 'none', 'navegação recolhida');
    clicar(botao);
    igual(botao.getAttribute('aria-expanded'), 'true');
    igual(janela.getComputedStyle($('#navegacao')).display, 'block');
    clicar($('#navegacao a[href="#/catalogo"]'));
    igual(botao.getAttribute('aria-expanded'), 'false', 'menu fecha após navegar');
  });

  teste(G, '14b Responsividade (1024 px): navegação sempre visível, sem botão de menu', async () => {
    const { janela } = await abrir('/', { largura: 1024 });
    igual(janela.getComputedStyle($('#menu-botao')).display, 'none');
    igual(janela.getComputedStyle($('#navegacao')).display, 'block');
  });

  /* 13. Acessibilidade básica */
  teste(G, '15 Acessibilidade: estrutura, rótulos, nomes acessíveis e foco', async () => {
    const { doc } = await abrir('/');
    afirmar($('.pular-conteudo[href="#conteudo"]'), 'link para pular ao conteúdo');
    for (const seletor of ['header', 'nav[aria-label]', 'main#conteudo', 'footer']) afirmar($(seletor), 'landmark ausente: ' + seletor);
    for (const rota of ['/', '/catalogo', '/area/dados', '/material/owasp-top-ten', '/favoritos', '/admin']) {
      await ir(rota);
      await T.pausa(200);
      igual($$('h1').length, 1, 'deve haver exatamente um h1 em ' + rota);
      igual(doc.activeElement.tagName, 'H1', 'foco deve ir ao título em ' + rota);
      afirmar(doc.title.endsWith('BibliotecaTI'), 'título da página em ' + rota);
      for (const campo of $$('input, select, textarea')) {
        const rotulado = (campo.id && doc.querySelector('label[for="' + campo.id + '"]')) || campo.getAttribute('aria-label');
        afirmar(rotulado, 'campo sem rótulo em ' + rota + ': ' + (campo.id || campo.name));
      }
      for (const botao of $$('button, a.botao')) {
        afirmar(botao.textContent.trim() || botao.getAttribute('aria-label'), 'controle sem nome acessível em ' + rota);
      }
      afirmar($$('img').every((img) => img.hasAttribute('alt')), 'imagens sem alt em ' + rota);
    }
    igual($('.navegacao a[aria-current="page"]').getAttribute('href'), '#/admin');
  });

  teste(G, '15b Acessibilidade: favoritos e filtros operáveis pelo teclado e com rótulos descritivos', async () => {
    await abrir('/catalogo');
    const estrela = $('[data-material="mdn-html"] .favorito-botao');
    afirmar(estrela.tagName === 'BUTTON' && estrela.type === 'button', 'favorito é botão nativo');
    afirmar(estrela.getAttribute('aria-label').includes('HTML: Linguagem de Marcação de Hipertexto'), 'rótulo cita o material');
    afirmar($('[role="search"]'), 'região de pesquisa');
    afirmar($('[data-contagem="resultados"]').getAttribute('aria-live') === 'polite', 'resultados anunciados');
    afirmar(T.app.janela.getComputedStyle(estrela).width === '44px', 'alvo de toque de 44px');
  });

  teste(G, '15c Acessibilidade: alvos de toque principais com pelo menos 36 px', async () => {
    const { janela } = await abrir('/catalogo', { largura: 390 });
    for (const el of $$('.botao, .favorito-botao, .navegacao a, .menu-botao, select, input')) {
      if (janela.getComputedStyle(el).display === 'none') continue;
      const caixa = el.getBoundingClientRect();
      if (caixa.height === 0) continue;
      afirmar(caixa.height >= 35.5, 'alvo pequeno (' + Math.round(caixa.height) + 'px): ' + (el.textContent.trim() || el.id));
    }
  });

  /* Identidade visual */
  teste(G, '16 Identidade visual: tokens da paleta Under the Moonlight e contraste mínimo', async () => {
    const { janela, doc } = await abrir('/');
    const raiz = janela.getComputedStyle(doc.documentElement);
    const token = (nome) => raiz.getPropertyValue(nome).trim().toLowerCase();
    igual(token('--cor-lavanda'), '#ccccff');
    igual(token('--cor-lilas'), '#a3a3cc');
    igual(token('--cor-indigo'), '#5c5c99');
    igual(token('--cor-noturno'), '#292966');
    afirmar(contraste('#ffffff', token('--cor-noturno')) >= 7, 'texto branco sobre azul-noturno');
    afirmar(contraste('#ffffff', token('--cor-indigo')) >= 4.5, 'texto branco sobre índigo');
    afirmar(contraste(token('--cor-noturno'), token('--cor-lavanda')) >= 7, 'azul-noturno sobre lavanda');
    afirmar(contraste(token('--cor-texto'), token('--cor-fundo')) >= 7, 'texto sobre fundo');
    afirmar(contraste(token('--cor-texto-suave'), '#ffffff') >= 4.5, 'texto suave sobre branco');
    afirmar(contraste('#a3a3cc', token('--cor-noturno')) >= 4.5, 'lilás sobre azul-noturno (texto do rodapé usa lavanda)');
    afirmar(contraste(token('--cor-lavanda'), token('--cor-noturno')) >= 4.5, 'texto do rodapé');
    const cabecalho = janela.getComputedStyle($('.site-cabecalho')).backgroundColor;
    igual(cabecalho, 'rgb(41, 41, 102)', 'cabeçalho em azul-noturno');
    const primario = janela.getComputedStyle($('.hero .botao')).backgroundColor;
    igual(primario, 'rgb(41, 41, 102)', 'botão primário em azul-noturno');
    igual(janela.getComputedStyle($('.hero')).backgroundColor, 'rgb(204, 204, 255)', 'destaque em lavanda');
  });
})();
