(function (global) {
  'use strict';

  const casos = [];
  const T = (global.T = {});

  T.teste = function (grupo, nome, funcao) {
    casos.push({ grupo, nome, funcao });
  };

  T.afirmar = function (condicao, mensagem) {
    if (!condicao) throw new Error(mensagem || 'Afirmação falhou');
  };

  T.igual = function (obtido, esperado, mensagem) {
    const a = JSON.stringify(obtido);
    const b = JSON.stringify(esperado);
    if (a !== b) throw new Error((mensagem || 'Valores diferentes') + ' | obtido: ' + a + ' | esperado: ' + b);
  };

  T.esperar = async function (condicao, descricao, limite) {
    const fim = Date.now() + (limite || 4000);
    for (;;) {
      let valor;
      try {
        valor = condicao();
      } catch (erro) {
        valor = null;
      }
      if (valor) return valor;
      if (Date.now() > fim) throw new Error('Tempo esgotado aguardando: ' + (descricao || condicao.toString()));
      await new Promise((resolver) => setTimeout(resolver, 25));
    }
  };

  T.app = null;

  T.abrir = async function (rota, opcoes) {
    const config = Object.assign({ largura: 1024, altura: 900, manter: false }, opcoes);
    if (!config.manter) localStorage.clear();
    const antigo = document.getElementById('quadro-app');
    if (antigo) antigo.remove();
    const quadro = document.createElement('iframe');
    quadro.id = 'quadro-app';
    quadro.title = 'Aplicativo sob teste';
    quadro.width = config.largura;
    quadro.height = config.altura;
    quadro.style.border = '1px solid #999';
    document.getElementById('area-quadro').append(quadro);
    const carregado = new Promise((resolver) => quadro.addEventListener('load', resolver, { once: true }));
    quadro.src = '../index.html#' + (rota || '/');
    await carregado;
    const janela = quadro.contentWindow;
    janela.__erros = [];
    janela.addEventListener('error', (evento) => janela.__erros.push(evento.message));
    await janela.BTI.pronto;
    T.app = { quadro, janela, doc: quadro.contentDocument };
    return T.app;
  };

  T.recarregar = async function () {
    const { janela } = T.app;
    janela.__antigo = true;
    janela.location.reload();
    await T.esperar(() => !janela.__antigo && janela.BTI && janela.BTI.pronto, 'recarga da página');
    await janela.BTI.pronto;
    T.app.doc = T.app.quadro.contentDocument;
  };

  T.ir = async function (rota, seletorEsperado) {
    const { janela } = T.app;
    janela.location.hash = '#' + rota;
    if (seletorEsperado) await T.esperar(() => T.app.doc.querySelector(seletorEsperado), 'elemento ' + seletorEsperado);
    else await new Promise((resolver) => setTimeout(resolver, 150));
  };

  T.$ = (seletor) => T.app.doc.querySelector(seletor);
  T.$$ = (seletor) => Array.from(T.app.doc.querySelectorAll(seletor));

  T.digitar = function (elemento, valor) {
    elemento.value = valor;
    elemento.dispatchEvent(new T.app.janela.Event('input', { bubbles: true }));
  };

  T.selecionar = function (elemento, valor) {
    elemento.value = valor;
    elemento.dispatchEvent(new T.app.janela.Event('change', { bubbles: true }));
  };

  T.clicar = function (elemento) {
    if (!elemento) throw new Error('Elemento para clique não encontrado');
    elemento.click();
  };

  T.titulosVisiveis = () => T.$$('[data-lista] .cartao-titulo a').map((a) => a.textContent);

  T.pausa = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

  T.executar = async function () {
    const saida = document.getElementById('saida');
    const resultados = [];
    for (const caso of casos) {
      const inicio = performance.now();
      let status = 'aprovado';
      let erro = '';
      try {
        await caso.funcao();
        if (T.app && T.app.janela && T.app.janela.__erros && T.app.janela.__erros.length) {
          throw new Error('Erros de JavaScript no aplicativo: ' + T.app.janela.__erros.join('; '));
        }
      } catch (excecao) {
        status = 'reprovado';
        erro = String(excecao && excecao.message ? excecao.message : excecao);
      }
      T.app = null;
      resultados.push({ grupo: caso.grupo, nome: caso.nome, status, erro, ms: Math.round(performance.now() - inicio) });
      const linha = document.createElement('li');
      linha.className = status;
      linha.textContent = (status === 'aprovado' ? 'OK    ' : 'FALHA ') + caso.grupo + ' · ' + caso.nome + (erro ? ' → ' + erro : '');
      saida.append(linha);
    }
    const aprovados = resultados.filter((r) => r.status === 'aprovado').length;
    const resumo = { total: resultados.length, aprovados, reprovados: resultados.length - aprovados, resultados };
    const bloco = document.getElementById('resultado-json');
    bloco.textContent = JSON.stringify(resumo);
    document.title = 'CONCLUIDO ' + aprovados + '/' + resultados.length;
    document.body.setAttribute('data-status', 'concluido');
  };
})(window);
