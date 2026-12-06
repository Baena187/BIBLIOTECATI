(function () {
  'use strict';

  const { teste, afirmar, igual } = T;
  const G = 'Lógica';

  function memoriaFalsa(opcoes) {
    const dados = new Map();
    const config = Object.assign({ falharAoGravar: false }, opcoes);
    return {
      dados,
      getItem: (chave) => (dados.has(chave) ? dados.get(chave) : null),
      setItem(chave, valor) {
        if (config.falharAoGravar) throw new DOMException('cheio', 'QuotaExceededError');
        dados.set(chave, String(valor));
      },
      removeItem: (chave) => dados.delete(chave)
    };
  }

  function entradaValida(sobrescrever) {
    return Object.assign(
      {
        titulo: 'Título de teste',
        autor: 'Autor de teste',
        areaId: 'web',
        tema: 'Tema',
        nivel: 'basico',
        acesso: 'gratuito',
        idioma: 'pt-BR',
        descricao: 'Descrição com mais de dez caracteres.',
        url: 'https://example.com/material',
        palavrasChave: 'um, dois'
      },
      sobrescrever
    );
  }

  /* Validação de URL (RF07) */
  teste(G, 'normalizarUrl aceita apenas http/https completos', () => {
    const { normalizarUrl } = BTI.util;
    igual(normalizarUrl('https://developer.mozilla.org/pt-BR/'), 'https://developer.mozilla.org/pt-BR/');
    afirmar(normalizarUrl('http://exemplo.com.br') !== null, 'http deve ser aceito');
    for (const ruim of ['javascript:alert(1)', 'data:text/html,<b>x</b>', 'ftp://exemplo.com', 'exemplo.com', '', '   ', null, undefined, 42, 'https://localhost/x', 'https://user:senha@exemplo.com', 'https://exemplo .com', 'https://']) {
      igual(normalizarUrl(ruim), null, 'URL deveria ser rejeitada: ' + String(ruim));
    }
  });

  teste(G, 'h() insere dados como texto e não interpreta HTML', () => {
    const no = BTI.util.h('div', null, '<img src=x onerror="window.__xss=1">');
    igual(no.querySelectorAll('img').length, 0);
    igual(no.textContent, '<img src=x onerror="window.__xss=1">');
    afirmar(!window.__xss, 'script não deve executar');
  });

  teste(G, 'normalizar remove acentos e caixa', () => {
    igual(BTI.util.normalizar('  Cibersegurança  '), 'ciberseguranca');
  });

  /* Pesquisa e filtros (RF04, RF05) */
  const base = [
    { id: '1', titulo: 'Python para Dados', autor: 'Ana Souza', areaId: 'dados', tema: 'Python', nivel: 'basico', acesso: 'gratuito', palavrasChave: ['pandas'] },
    { id: '2', titulo: 'Segurança Web', autor: 'Instituto Alfa', areaId: 'ciber', tema: 'OWASP', nivel: 'intermediario', acesso: 'pago', palavrasChave: ['injeção'] },
    { id: '3', titulo: 'CSS Moderno', autor: 'Ana Lima', areaId: 'web', tema: 'CSS', nivel: 'basico', acesso: 'gratuito', palavrasChave: [] },
    { id: '4', titulo: 'Banco de Dados', autor: 'Beto Dias', areaId: 'dados', tema: 'SQL', nivel: 'avancado', acesso: 'biblioteca', palavrasChave: ['postgres'] }
  ];
  const ids = (lista) => lista.map((m) => m.id).sort();

  teste(G, 'busca por título, autor e palavra-chave', () => {
    const { pesquisar } = BTI.busca;
    igual(ids(pesquisar(base, { termo: 'python' })), ['1']);
    igual(ids(pesquisar(base, { termo: 'ana' })), ['1', '3']);
    igual(ids(pesquisar(base, { termo: 'postgres' })), ['4']);
    igual(ids(pesquisar(base, { termo: 'injecao' })), ['2'], 'deve ignorar acentos');
    igual(ids(pesquisar(base, { termo: 'SEGURANCA' })), ['2'], 'deve ignorar caixa e acentos');
    igual(pesquisar(base, { termo: 'inexistente' }).length, 0);
  });

  teste(G, 'busca com vários termos exige todos (E lógico) e prioriza título', () => {
    const { pesquisar } = BTI.busca;
    igual(ids(pesquisar(base, { termo: 'ana python' })), ['1']);
    const extra = base.concat({ id: '5', titulo: 'SQL na prática', autor: 'Carla', areaId: 'dados', tema: 'Bancos', nivel: 'basico', acesso: 'gratuito', palavrasChave: [] });
    igual(pesquisar(extra, { termo: 'sql' }).map((m) => m.id), ['5', '4'], 'título com o termo vem antes de tema');
  });

  teste(G, 'filtros por área, nível e acesso combinam entre si e com a pesquisa', () => {
    const { pesquisar } = BTI.busca;
    igual(ids(pesquisar(base, { areaId: 'dados' })), ['1', '4']);
    igual(ids(pesquisar(base, { nivel: 'basico' })), ['1', '3']);
    igual(ids(pesquisar(base, { acesso: 'pago' })), ['2']);
    igual(ids(pesquisar(base, { areaId: 'dados', nivel: 'basico' })), ['1']);
    igual(ids(pesquisar(base, { areaId: 'dados', nivel: 'basico', acesso: 'pago' })), []);
    igual(ids(pesquisar(base, { termo: 'ana', nivel: 'basico', acesso: 'gratuito' })), ['1', '3']);
    igual(ids(pesquisar(base, {})), ['1', '2', '3', '4'], 'sem critérios retorna tudo');
  });

  /* Validação de formulários (RF09) */
  const areasDeTeste = [{ id: 'web', nome: 'Desenvolvimento Web' }];

  teste(G, 'validarMaterial aceita dados corretos e normaliza URL e palavras-chave', () => {
    const r = BTI.validacao.validarMaterial(entradaValida({ palavrasChave: ' a, b , a ,, c ' }), areasDeTeste);
    afirmar(r.valido, 'deveria ser válido: ' + JSON.stringify(r.erros));
    igual(r.dados.palavrasChave, ['a', 'b', 'c']);
    igual(r.dados.url, 'https://example.com/material');
  });

  teste(G, 'validarMaterial rejeita campos obrigatórios vazios e URL inválida', () => {
    const r = BTI.validacao.validarMaterial({}, areasDeTeste);
    afirmar(!r.valido);
    for (const campo of ['titulo', 'autor', 'areaId', 'tema', 'nivel', 'acesso', 'descricao', 'url']) {
      afirmar(r.erros[campo], 'esperava erro em ' + campo);
    }
    for (const ruim of ['javascript:alert(1)', 'sem-protocolo.com', 'https://']) {
      afirmar(BTI.validacao.validarMaterial(entradaValida({ url: ruim }), areasDeTeste).erros.url, 'URL deveria falhar: ' + ruim);
    }
    afirmar(BTI.validacao.validarMaterial(entradaValida({ areaId: 'nao-existe' }), areasDeTeste).erros.areaId);
    afirmar(BTI.validacao.validarMaterial(entradaValida({ nivel: 'mestre' }), areasDeTeste).erros.nivel);
    afirmar(BTI.validacao.validarMaterial(entradaValida({ descricao: 'curta' }), areasDeTeste).erros.descricao);
  });

  teste(G, 'validarArea bloqueia nome curto e nome duplicado', () => {
    const { validarArea } = BTI.validacao;
    afirmar(validarArea({ nome: 'ab' }, areasDeTeste).erros.nome);
    afirmar(validarArea({ nome: 'desenvolvimento web' }, areasDeTeste).erros.nome, 'duplicata ignora caixa');
    afirmar(validarArea({ nome: 'Redes de Computadores' }, areasDeTeste).valido);
  });

  /* Repositório e armazenamento (RF08, RF09, RF10) */
  teste(G, 'repositório: criar, editar, excluir e persistir entre "sessões"', async () => {
    const memoria = memoriaFalsa();
    BTI.storage.usarArmazenamento(memoria);
    BTI.repo.reiniciarMemoria();
    const inicial = (await BTI.repo.listarMateriais()).length;
    igual(inicial, BTI.SEED.materiais.length);

    const criado = await BTI.repo.criarMaterial(entradaValida({ areaId: 'web' }));
    afirmar(criado.ok && criado.persistido);
    igual((await BTI.repo.listarMateriais()).length, inicial + 1);

    BTI.repo.reiniciarMemoria();
    const lidoDeNovo = await BTI.repo.obterMaterial(criado.dado.id);
    afirmar(lidoDeNovo, 'material deve sobreviver à releitura do armazenamento');
    igual(lidoDeNovo.origem, 'local');

    const editado = await BTI.repo.atualizarMaterial(criado.dado.id, entradaValida({ titulo: 'Título alterado' }));
    afirmar(editado.ok);
    igual((await BTI.repo.obterMaterial(criado.dado.id)).titulo, 'Título alterado');

    const invalido = await BTI.repo.atualizarMaterial(criado.dado.id, entradaValida({ url: 'x' }));
    afirmar(!invalido.ok && invalido.erros.url);
    igual((await BTI.repo.obterMaterial(criado.dado.id)).titulo, 'Título alterado', 'edição inválida não altera');

    const removido = await BTI.repo.excluirMaterial(criado.dado.id);
    afirmar(removido.ok);
    igual(await BTI.repo.obterMaterial(criado.dado.id), null);
    afirmar(!(await BTI.repo.excluirMaterial('nao-existe')).ok);

    await BTI.repo.restaurarDemonstracao();
    igual((await BTI.repo.listarMateriais()).length, BTI.SEED.materiais.length);
  });

  teste(G, 'repositório: áreas não podem ser excluídas enquanto têm materiais', async () => {
    BTI.storage.usarArmazenamento(memoriaFalsa());
    BTI.repo.reiniciarMemoria();
    const bloqueada = await BTI.repo.excluirArea('web');
    afirmar(!bloqueada.ok && bloqueada.erros.geral);
    const nova = await BTI.repo.criarArea({ nome: 'Redes de Computadores', descricao: '' });
    afirmar(nova.ok);
    igual(nova.dado.id, 'redes-de-computadores');
    const outra = await BTI.repo.criarArea({ nome: 'Redes de computadores!', descricao: '' });
    afirmar(outra.ok && outra.dado.id !== nova.dado.id, 'identificadores de área devem ser únicos');
    afirmar((await BTI.repo.excluirArea(nova.dado.id)).ok);
  });

  teste(G, 'armazenamento: falha de gravação é sinalizada sem perder dados em memória', async () => {
    BTI.storage.usarArmazenamento(memoriaFalsa({ falharAoGravar: true }));
    BTI.repo.reiniciarMemoria();
    let falhas = 0;
    BTI.storage.aoFalhar(() => (falhas += 1));
    const r = await BTI.repo.criarMaterial(entradaValida());
    afirmar(r.ok, 'a operação continua válida');
    igual(r.persistido, false);
    afirmar(falhas > 0, 'ouvinte de falha deve ser acionado');
    igual((await BTI.repo.listarMateriais()).length, BTI.SEED.materiais.length + 1);
  });

  teste(G, 'armazenamento: dados corrompidos ou de versão antiga voltam ao catálogo de demonstração', async () => {
    const memoria = memoriaFalsa();
    memoria.dados.set('bibliotecati:v1:catalogo', '{não é json');
    BTI.storage.usarArmazenamento(memoria);
    BTI.repo.reiniciarMemoria();
    igual((await BTI.repo.listarMateriais()).length, BTI.SEED.materiais.length);
    memoria.dados.set('bibliotecati:v1:catalogo', JSON.stringify({ versao: 99, areas: [], materiais: [] }));
    BTI.repo.reiniciarMemoria();
    igual((await BTI.repo.listarMateriais()).length, BTI.SEED.materiais.length);
  });

  teste(G, 'favoritos: alternar, listar e persistir', () => {
    const memoria = memoriaFalsa();
    BTI.storage.usarArmazenamento(memoria);
    igual(BTI.favoritos.listar(), []);
    igual(BTI.favoritos.alternar('a').favorito, true);
    igual(BTI.favoritos.alternar('b').favorito, true);
    igual(BTI.favoritos.listar(), ['a', 'b']);
    igual(BTI.favoritos.alternar('a').favorito, false);
    igual(BTI.favoritos.listar(), ['b']);
    afirmar(BTI.favoritos.contem('b'));
    memoria.dados.set('bibliotecati:v1:favoritos', '"lixo"');
    igual(BTI.favoritos.listar(), [], 'valor inesperado não quebra');
  });

  /* Integridade do catálogo (RF02, RF03, RF07) */
  teste(G, 'catálogo de demonstração: três áreas, campos completos, ids únicos e URLs válidas', () => {
    const { areas, materiais } = BTI.SEED;
    igual(areas.map((a) => a.id), ['web', 'dados', 'ciberseguranca']);
    const idsVistos = new Set();
    for (const m of materiais) {
      afirmar(!idsVistos.has(m.id), 'id duplicado: ' + m.id);
      idsVistos.add(m.id);
      afirmar(BTI.validacao.materialCompleto(m), 'material incompleto: ' + m.id);
      afirmar(areas.some((a) => a.id === m.areaId), 'área inexistente em ' + m.id);
      afirmar(BTI.util.normalizarUrl(m.url) === m.url, 'URL fora do formato canônico em ' + m.id + ': ' + m.url);
      afirmar(m.url.startsWith('https://'), 'URL sem https em ' + m.id);
      afirmar(BTI.validacao.validarMaterial(m, areas).valido, 'não passa na validação do formulário: ' + m.id);
    }
    for (const area of areas) {
      afirmar(materiais.filter((m) => m.areaId === area.id).length >= 5, 'área com poucos materiais: ' + area.id);
    }
    for (const nivel of ['basico', 'intermediario', 'avancado']) {
      afirmar(materiais.some((m) => m.nivel === nivel), 'nenhum material de nível ' + nivel);
    }
  });

  teste(G, 'verificação de links: só marca "verificado" com registro para o mesmo endereço', () => {
    const material = BTI.SEED.materiais[0];
    const registro = BTI.VERIFICACAO.resultados[material.id];
    afirmar(registro, 'deve existir registro de verificação para o primeiro item');
    igual(BTI.verificacao.consultar(material).estado, registro.status === 'ok' ? 'verificado' : 'sem_resposta');
    igual(BTI.verificacao.consultar(Object.assign({}, material, { url: 'https://outro-endereco.example.org/' })).estado, 'nao_verificado');
    igual(BTI.verificacao.consultar(Object.assign({}, material, { id: 'sem-registro' })).estado, 'nao_verificado');
    igual(BTI.verificacao.consultar(Object.assign({}, material, { url: 'javascript:alert(1)' })).estado, 'invalido');
    for (const m of BTI.SEED.materiais) {
      afirmar(BTI.VERIFICACAO.resultados[m.id], 'sem registro de verificação: ' + m.id);
      igual(BTI.VERIFICACAO.resultados[m.id].url, m.url, 'registro desatualizado para ' + m.id);
    }
  });
})();
