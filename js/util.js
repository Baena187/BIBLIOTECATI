(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});

  function h(tag, props, ...filhos) {
    const elemento = document.createElement(tag);
    for (const [nome, valor] of Object.entries(props || {})) {
      if (valor === null || valor === undefined || valor === false) continue;
      if (nome === 'class') elemento.className = valor;
      else if (nome === 'text') elemento.textContent = valor;
      else if (nome.startsWith('on') && typeof valor === 'function') {
        elemento.addEventListener(nome.slice(2).toLowerCase(), valor);
      } else if (valor === true) elemento.setAttribute(nome, '');
      else elemento.setAttribute(nome, String(valor));
    }
    anexar(elemento, filhos);
    return elemento;
  }

  function anexar(pai, filhos) {
    for (const filho of filhos.flat(Infinity)) {
      if (filho === null || filho === undefined || filho === false) continue;
      pai.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
    }
  }

  function limpar(elemento) {
    while (elemento.firstChild) elemento.removeChild(elemento.firstChild);
    return elemento;
  }

  function normalizar(texto) {
    return String(texto === null || texto === undefined ? '' : texto)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  function normalizarUrl(valor) {
    if (typeof valor !== 'string') return null;
    const texto = valor.trim();
    if (!texto || /\s/.test(texto)) return null;
    let url;
    try {
      url = new URL(texto);
    } catch (erro) {
      return null;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    if (!url.hostname.includes('.')) return null;
    return url.href;
  }

  function gerarId() {
    return 'm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function gerarSlug(texto) {
    return normalizar(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function formatarData(iso) {
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return '';
    return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  }

  function clonar(valor) {
    return JSON.parse(JSON.stringify(valor));
  }

  BTI.util = { h, limpar, normalizar, normalizarUrl, gerarId, gerarSlug, formatarData, clonar };
})(window);
