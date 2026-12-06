(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { limpar } = BTI.util;

  let rotas = [];
  let raiz = null;
  let contadorDeNavegacao = 0;

  function analisar(hash) {
    const bruto = String(hash || '').replace(/^#/, '') || '/';
    const indice = bruto.indexOf('?');
    const caminho = indice < 0 ? bruto : bruto.slice(0, indice);
    const consulta = new URLSearchParams(indice < 0 ? '' : bruto.slice(indice + 1));
    const segmentos = caminho
      .split('/')
      .filter(Boolean)
      .map((parte) => {
        try {
          return decodeURIComponent(parte);
        } catch (erro) {
          return parte;
        }
      });
    return { segmentos, consulta };
  }

  function casar(padrao, segmentos) {
    if (padrao.length !== segmentos.length) return null;
    const parametros = {};
    for (let i = 0; i < padrao.length; i += 1) {
      if (padrao[i].startsWith(':')) parametros[padrao[i].slice(1)] = segmentos[i];
      else if (padrao[i] !== segmentos[i]) return null;
    }
    return parametros;
  }

  function atualizarNavegacao(segmentos) {
    const secao = segmentos[0] || '';
    const mapa = { '': '#/', catalogo: '#/catalogo', area: '#/', material: '#/catalogo', favoritos: '#/favoritos', admin: '#/admin' };
    const alvo = mapa[secao];
    for (const link of document.querySelectorAll('.navegacao a')) {
      if (alvo && link.getAttribute('href') === alvo) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  async function resolver() {
    const numero = ++contadorDeNavegacao;
    const { segmentos, consulta } = analisar(global.location.hash);
    atualizarNavegacao(segmentos);

    let alvo = null;
    let parametros = {};
    for (const rota of rotas) {
      const encontrado = casar(rota.padrao, segmentos);
      if (encontrado) {
        alvo = rota;
        parametros = encontrado;
        break;
      }
    }

    limpar(raiz).append(BTI.ui.carregando('Carregando…'));
    let resultado;
    try {
      resultado = alvo
        ? await alvo.pagina({ parametros, consulta })
        : {
            titulo: 'Página não encontrada',
            no: BTI.ui.estadoErro(
              'Página não encontrada',
              'O endereço acessado não existe neste aplicativo.',
              BTI.util.h('a', { class: 'botao', href: '#/' }, 'Ir para o início')
            )
          };
    } catch (erro) {
      console.error(erro);
      resultado = {
        titulo: 'Erro',
        no: BTI.ui.estadoErro(
          'Não foi possível carregar esta página',
          'Ocorreu um erro inesperado. Tente recarregar a página ou voltar ao início.',
          BTI.util.h('a', { class: 'botao', href: '#/' }, 'Ir para o início')
        )
      };
    }
    if (numero !== contadorDeNavegacao) return;

    limpar(raiz).append(resultado.no);
    document.title = resultado.titulo + ' · BibliotecaTI';
    const titulo = raiz.querySelector('h1');
    if (titulo) {
      titulo.setAttribute('tabindex', '-1');
      titulo.focus({ preventScroll: true });
    }
    global.scrollTo(0, 0);
    BTI.ui.anunciar(resultado.titulo);
  }

  function iniciar(listaDeRotas, elementoRaiz) {
    rotas = listaDeRotas;
    raiz = elementoRaiz;
    global.addEventListener('hashchange', resolver);
    return resolver();
  }

  function atualizarConsulta(parametros) {
    const consulta = new URLSearchParams();
    for (const [chave, valor] of Object.entries(parametros)) {
      if (valor) consulta.set(chave, valor);
    }
    const texto = consulta.toString();
    const base = global.location.hash.split('?')[0] || '#/';
    global.history.replaceState(null, '', base + (texto ? '?' + texto : ''));
  }

  BTI.roteador = { iniciar, analisar, atualizarConsulta, resolver };
})(window);
