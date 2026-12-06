(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const PREFIXO = 'bibliotecati:v1:';

  const memoria = new Map();
  const ouvintes = [];
  const naoPersistidas = new Set();
  let armazenamento = detectar();

  function detectar() {
    try {
      const candidato = global.localStorage;
      const teste = PREFIXO + 'teste';
      candidato.setItem(teste, '1');
      candidato.removeItem(teste);
      return candidato;
    } catch (erro) {
      return null;
    }
  }

  function notificar(tipo, erro) {
    for (const ouvinte of ouvintes) ouvinte({ tipo, erro });
  }

  function ler(chave, padrao) {
    if (!armazenamento || naoPersistidas.has(chave)) {
      return memoria.has(chave) ? JSON.parse(memoria.get(chave)) : padrao;
    }
    try {
      const bruto = armazenamento.getItem(PREFIXO + chave);
      return bruto === null ? padrao : JSON.parse(bruto);
    } catch (erro) {
      notificar('leitura', erro);
      return padrao;
    }
  }

  function gravar(chave, valor) {
    const texto = JSON.stringify(valor);
    memoria.set(chave, texto);
    if (!armazenamento) {
      notificar('indisponivel');
      return false;
    }
    try {
      armazenamento.setItem(PREFIXO + chave, texto);
      naoPersistidas.delete(chave);
      return true;
    } catch (erro) {
      naoPersistidas.add(chave);
      notificar('gravacao', erro);
      return false;
    }
  }

  function remover(chave) {
    memoria.delete(chave);
    if (!armazenamento) return;
    try {
      armazenamento.removeItem(PREFIXO + chave);
    } catch (erro) {
      notificar('gravacao', erro);
    }
  }

  function aoFalhar(ouvinte) {
    ouvintes.push(ouvinte);
  }

  function disponivel() {
    return armazenamento !== null;
  }

  function usarArmazenamento(substituto) {
    armazenamento = substituto;
    memoria.clear();
    naoPersistidas.clear();
  }

  BTI.storage = { ler, gravar, remover, aoFalhar, disponivel, usarArmazenamento };
})(window);
