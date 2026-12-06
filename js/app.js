(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { h } = BTI.util;

  const ROTAS = [
    { padrao: [], pagina: (contexto) => BTI.paginas.inicio(contexto) },
    { padrao: ['catalogo'], pagina: (contexto) => BTI.paginas.catalogo(contexto) },
    { padrao: ['area', ':id'], pagina: (contexto) => BTI.paginas.area(contexto) },
    { padrao: ['material', ':id'], pagina: (contexto) => BTI.paginas.detalhe(contexto) },
    { padrao: ['favoritos'], pagina: (contexto) => BTI.paginas.favoritos(contexto) },
    { padrao: ['admin'], pagina: (contexto) => BTI.paginas.admin(contexto) }
  ];

  function configurarMenu() {
    const botao = document.getElementById('menu-botao');
    const navegacao = document.getElementById('navegacao');
    botao.addEventListener('click', () => {
      const aberto = navegacao.classList.toggle('aberta');
      botao.setAttribute('aria-expanded', String(aberto));
    });
    navegacao.addEventListener('click', (evento) => {
      if (evento.target.closest('a')) {
        navegacao.classList.remove('aberta');
        botao.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function atualizarContador() {
    const contador = document.getElementById('contador-favoritos');
    const total = BTI.favoritos.listar().length;
    contador.textContent = String(total);
    contador.setAttribute('aria-label', total === 1 ? '1 favorito' : total + ' favoritos');
  }

  function avisarFalhaDeArmazenamento() {
    let exibido = false;
    BTI.storage.aoFalhar(() => {
      if (exibido) return;
      exibido = true;
      document.body.append(
        h(
          'div',
          { class: 'alerta alerta-aviso mensagem-fixa', role: 'alert', 'data-aviso': 'armazenamento' },
          'Não foi possível salvar dados neste navegador (armazenamento bloqueado ou cheio). O aplicativo continua funcionando, mas favoritos e alterações serão perdidos ao fechar a página.'
        )
      );
    });
  }

  function iniciar() {
    avisarFalhaDeArmazenamento();
    configurarMenu();
    atualizarContador();
    global.addEventListener('bti:favoritos', atualizarContador);
    return BTI.roteador.iniciar(ROTAS, document.getElementById('conteudo'));
  }

  BTI.pronto = iniciar();
})(window);
