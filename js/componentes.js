(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { h, normalizarUrl } = BTI.util;
  const { criar: icone } = BTI.icones;

  function anunciar(mensagem) {
    const regiao = document.getElementById('anunciador');
    if (!regiao) return;
    regiao.textContent = '';
    global.setTimeout(() => {
      regiao.textContent = mensagem;
    }, 50);
  }

  function selo(texto, classeExtra) {
    return h('span', { class: 'selo' + (classeExtra ? ' ' + classeExtra : ''), text: texto });
  }

  function seloAcesso(acesso) {
    return selo(BTI.dominio.rotuloAcesso(acesso), 'selo-acesso-' + acesso);
  }

  function botaoFavorito(material, aoAlterar) {
    const botao = h('button', { type: 'button', class: 'favorito-botao', 'data-favorito': material.id });
    function atualizar() {
      const ativo = BTI.favoritos.contem(material.id);
      botao.setAttribute('aria-pressed', String(ativo));
      botao.setAttribute(
        'aria-label',
        (ativo ? 'Remover dos favoritos: ' : 'Adicionar aos favoritos: ') + (material.titulo || 'material')
      );
    }
    botao.append(icone('estrela'));
    botao.addEventListener('click', () => {
      const resultado = BTI.favoritos.alternar(material.id);
      atualizar();
      anunciar(resultado.favorito ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
      global.dispatchEvent(new CustomEvent('bti:favoritos'));
      if (aoAlterar) aoAlterar(resultado.favorito);
    });
    atualizar();
    return botao;
  }

  function botaoFonte(material, classe) {
    const url = normalizarUrl(material.url);
    if (!url) {
      return h('button', { type: 'button', class: 'botao', disabled: true, 'aria-disabled': 'true' }, 'Link indisponível');
    }
    return h(
      'a',
      { class: classe || 'botao', href: url, target: '_blank', rel: 'noopener noreferrer' },
      'Visitar fonte oficial',
      h('span', { class: 'visualmente-oculto' }, ' (abre em nova aba)'),
      icone('externo')
    );
  }

  function rotaDetalhe(id) {
    return '#/material/' + encodeURIComponent(id);
  }

  function cartaoMaterial(material, areasPorId, aoAlterarFavorito) {
    const area = areasPorId.get(material.areaId);
    return h(
      'article',
      { class: 'cartao', 'data-material': material.id },
      h(
        'div',
        { class: 'cartao-topo' },
        h(
          'div',
          null,
          h('h3', { class: 'cartao-titulo' }, h('a', { href: rotaDetalhe(material.id) }, material.titulo || 'Material sem título')),
          h('p', { class: 'cartao-autor' }, material.autor || 'Autor não informado')
        ),
        botaoFavorito(material, aoAlterarFavorito)
      ),
      h(
        'div',
        { class: 'selos' },
        selo(area ? area.nome : 'Área não informada'),
        material.tema ? selo(material.tema) : null,
        selo(BTI.dominio.rotuloNivel(material.nivel)),
        seloAcesso(material.acesso)
      ),
      h('p', { class: 'cartao-descricao' }, material.descricao || 'Descrição não informada.'),
      material.incompleto
        ? h('p', { class: 'texto-pequeno', role: 'note' }, 'Registro com dados incompletos.')
        : null,
      h('div', { class: 'cartao-rodape' }, botaoFonte(material, 'botao botao-pequeno'), h('a', { class: 'botao botao-secundario botao-pequeno', href: rotaDetalhe(material.id) }, 'Ver detalhes'))
    );
  }

  function estado(nomeIcone, titulo, texto, ...acoes) {
    return h(
      'div',
      { class: 'estado', role: 'status' },
      icone(nomeIcone),
      h('h2', { class: 'cartao-titulo' }, titulo),
      texto ? h('p', null, texto) : null,
      acoes.length ? h('div', { class: 'linha' }, acoes) : null
    );
  }

  function estadoErro(titulo, texto, ...acoes) {
    const no = estado('alerta', titulo, texto, ...acoes);
    no.setAttribute('role', 'alert');
    return no;
  }

  function carregando(texto) {
    return h('div', { class: 'carregando', role: 'status' }, texto || 'Carregando…');
  }

  function migalhas(itens) {
    return h(
      'nav',
      { class: 'migalhas', 'aria-label': 'Você está em' },
      h(
        'ol',
        null,
        itens.map((item, indice) =>
          h(
            'li',
            null,
            item.href && indice < itens.length - 1
              ? h('a', { href: item.href }, item.texto)
              : h('span', { 'aria-current': 'page' }, item.texto)
          )
        )
      )
    );
  }

  function confirmar(titulo, mensagem, rotuloConfirmar) {
    if (typeof HTMLDialogElement === 'undefined') {
      return Promise.resolve(global.confirm(titulo + '\n\n' + mensagem));
    }
    return new Promise((resolver) => {
      const cancelar = h('button', { type: 'button', class: 'botao botao-secundario' }, 'Cancelar');
      const confirmarBotao = h('button', { type: 'button', class: 'botao botao-perigo', 'data-confirmar': 'sim' }, rotuloConfirmar || 'Confirmar');
      const dialogo = h(
        'dialog',
        { 'aria-labelledby': 'dialogo-titulo' },
        h('h2', { id: 'dialogo-titulo' }, titulo),
        h('p', { class: 'texto-suave' }, mensagem),
        h('div', { class: 'linha' }, cancelar, confirmarBotao)
      );
      function fechar(resposta) {
        dialogo.close();
        dialogo.remove();
        resolver(resposta);
      }
      cancelar.addEventListener('click', () => fechar(false));
      confirmarBotao.addEventListener('click', () => fechar(true));
      dialogo.addEventListener('cancel', (evento) => {
        evento.preventDefault();
        fechar(false);
      });
      document.body.append(dialogo);
      dialogo.showModal();
      cancelar.focus();
    });
  }

  BTI.ui = {
    anunciar,
    selo,
    seloAcesso,
    botaoFavorito,
    botaoFonte,
    rotaDetalhe,
    cartaoMaterial,
    estado,
    estadoErro,
    carregando,
    migalhas,
    confirmar
  };
})(window);
