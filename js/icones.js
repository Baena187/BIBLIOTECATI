(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const NS = 'http://www.w3.org/2000/svg';

  const FORMAS = {
    lupa: [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'm20 20-3.5-3.5' }]],
    estrela: [['path', { d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z' }]],
    externo: [['path', { d: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5' }]],
    menu: [['path', { d: 'M4 6h16M4 12h16M4 18h16' }]],
    fechar: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
    lapis: [['path', { d: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4' }]],
    lixeira: [['path', { d: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3' }]],
    mais: [['path', { d: 'M12 5v14M5 12h14' }]],
    livro: [['path', { d: 'M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3' }]],
    web: [['path', { d: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14' }]],
    dados: [
      ['ellipse', { cx: 12, cy: 6, rx: 7, ry: 3 }],
      ['path', { d: 'M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3' }]
    ],
    escudo: [['path', { d: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM9 12l2 2 4-4' }]],
    info: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 11v5M12 8h.01' }]],
    alerta: [['path', { d: 'M12 4l9 16H3zM12 10v4M12 17h.01' }]]
  };

  function criar(nome, classe) {
    const formas = FORMAS[nome] || FORMAS.livro;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', classe || 'icone');
    for (const [tag, atributos] of formas) {
      const forma = document.createElementNS(NS, tag);
      for (const [chave, valor] of Object.entries(atributos)) forma.setAttribute(chave, valor);
      svg.append(forma);
    }
    return svg;
  }

  BTI.icones = { criar, nomes: Object.keys(FORMAS) };
})(window);
