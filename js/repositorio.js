(function (global) {
  'use strict';

  /*
   * Camada de acesso aos dados. A interface é assíncrona de propósito: as telas
   * já aguardam as respostas, então trocar o armazenamento local por uma API
   * exige alterar apenas este módulo.
   */
  const BTI = (global.BTI = global.BTI || {});
  const { clonar, gerarId, gerarSlug } = BTI.util;
  const { validarMaterial, validarArea, materialCompleto } = BTI.validacao;

  const CHAVE = 'catalogo';
  const VERSAO = 1;
  let estado = null;

  function estadoInicial() {
    const seed = BTI.SEED || {};
    return {
      versao: VERSAO,
      areas: clonar(Array.isArray(seed.areas) ? seed.areas : []),
      materiais: clonar(Array.isArray(seed.materiais) ? seed.materiais : [])
    };
  }

  function carregar() {
    if (estado) return estado;
    const salvo = BTI.storage.ler(CHAVE, null);
    const valido =
      salvo && salvo.versao === VERSAO && Array.isArray(salvo.areas) && Array.isArray(salvo.materiais);
    estado = valido ? salvo : estadoInicial();
    return estado;
  }

  function persistir() {
    return BTI.storage.gravar(CHAVE, estado);
  }

  function normalizarMaterial(bruto) {
    const material = Object.assign({}, bruto);
    for (const campo of ['titulo', 'autor', 'areaId', 'tema', 'nivel', 'acesso', 'idioma', 'descricao', 'url']) {
      material[campo] = typeof material[campo] === 'string' ? material[campo] : '';
    }
    material.palavrasChave = Array.isArray(material.palavrasChave) ? material.palavrasChave : [];
    material.incompleto = !materialCompleto(material);
    return material;
  }

  function identificadorUnico(base, existentes) {
    const raiz = gerarSlug(base) || 'area';
    let candidato = raiz;
    let contador = 2;
    while (existentes.some((item) => item.id === candidato)) {
      candidato = raiz + '-' + contador;
      contador += 1;
    }
    return candidato;
  }

  async function listarAreas() {
    return clonar(carregar().areas);
  }

  async function listarMateriais() {
    return carregar().materiais.map(normalizarMaterial);
  }

  async function obterMaterial(id) {
    const encontrado = carregar().materiais.find((material) => material.id === id);
    return encontrado ? normalizarMaterial(encontrado) : null;
  }

  async function obterArea(id) {
    const encontrada = carregar().areas.find((area) => area.id === id);
    return encontrada ? clonar(encontrada) : null;
  }

  async function criarMaterial(entrada) {
    const dados = carregar();
    const resultado = validarMaterial(entrada, dados.areas);
    if (!resultado.valido) return { ok: false, erros: resultado.erros };
    const material = Object.assign({ id: gerarId(), origem: 'local' }, resultado.dados);
    dados.materiais.push(material);
    return { ok: true, dado: normalizarMaterial(material), persistido: persistir() };
  }

  async function atualizarMaterial(id, entrada) {
    const dados = carregar();
    const indice = dados.materiais.findIndex((material) => material.id === id);
    if (indice < 0) return { ok: false, erros: { geral: 'O material não foi encontrado.' } };
    const resultado = validarMaterial(entrada, dados.areas);
    if (!resultado.valido) return { ok: false, erros: resultado.erros };
    const atual = dados.materiais[indice];
    dados.materiais[indice] = Object.assign({}, atual, resultado.dados, { id: atual.id, origem: atual.origem });
    return { ok: true, dado: normalizarMaterial(dados.materiais[indice]), persistido: persistir() };
  }

  async function excluirMaterial(id) {
    const dados = carregar();
    const antes = dados.materiais.length;
    dados.materiais = dados.materiais.filter((material) => material.id !== id);
    if (dados.materiais.length === antes) return { ok: false, erros: { geral: 'O material não foi encontrado.' } };
    return { ok: true, persistido: persistir() };
  }

  async function criarArea(entrada) {
    const dados = carregar();
    const resultado = validarArea(entrada, dados.areas);
    if (!resultado.valido) return { ok: false, erros: resultado.erros };
    const area = {
      id: identificadorUnico(resultado.dados.nome, dados.areas),
      nome: resultado.dados.nome,
      descricao: resultado.dados.descricao,
      icone: 'livro'
    };
    dados.areas.push(area);
    return { ok: true, dado: clonar(area), persistido: persistir() };
  }

  async function excluirArea(id) {
    const dados = carregar();
    if (!dados.areas.some((area) => area.id === id)) {
      return { ok: false, erros: { geral: 'A área não foi encontrada.' } };
    }
    if (dados.materiais.some((material) => material.areaId === id)) {
      return { ok: false, erros: { geral: 'Não é possível excluir uma área que ainda possui materiais.' } };
    }
    dados.areas = dados.areas.filter((area) => area.id !== id);
    return { ok: true, persistido: persistir() };
  }

  async function restaurarDemonstracao() {
    estado = estadoInicial();
    return { ok: true, persistido: persistir() };
  }

  function reiniciarMemoria() {
    estado = null;
  }

  BTI.repo = {
    listarAreas,
    obterArea,
    listarMateriais,
    obterMaterial,
    criarMaterial,
    atualizarMaterial,
    excluirMaterial,
    criarArea,
    excluirArea,
    restaurarDemonstracao,
    reiniciarMemoria
  };
})(window);
