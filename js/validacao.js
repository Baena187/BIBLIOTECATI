(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { normalizar, normalizarUrl } = BTI.util;
  const { NIVEIS, ACESSOS, IDIOMAS } = BTI.dominio;

  function texto(valor) {
    return typeof valor === 'string' ? valor.trim().replace(/\s+/g, ' ') : '';
  }

  function listaDePalavras(valor) {
    const itens = Array.isArray(valor) ? valor : String(valor || '').split(',');
    const vistos = new Set();
    const resultado = [];
    for (const item of itens) {
      const palavra = texto(item);
      const chave = normalizar(palavra);
      if (palavra && !vistos.has(chave)) {
        vistos.add(chave);
        resultado.push(palavra);
      }
    }
    return resultado;
  }

  function validarMaterial(entrada, areas) {
    const dados = {
      titulo: texto(entrada.titulo),
      autor: texto(entrada.autor),
      areaId: texto(entrada.areaId),
      tema: texto(entrada.tema),
      nivel: texto(entrada.nivel),
      acesso: texto(entrada.acesso),
      idioma: texto(entrada.idioma),
      descricao: texto(entrada.descricao),
      url: texto(entrada.url),
      palavrasChave: listaDePalavras(entrada.palavrasChave)
    };
    const erros = {};

    if (dados.titulo.length < 3) erros.titulo = 'Informe o título (mínimo de 3 caracteres).';
    else if (dados.titulo.length > 150) erros.titulo = 'O título deve ter no máximo 150 caracteres.';

    if (!dados.autor) erros.autor = 'Informe o autor ou a instituição responsável.';
    else if (dados.autor.length > 120) erros.autor = 'O campo deve ter no máximo 120 caracteres.';

    if (!dados.areaId) erros.areaId = 'Selecione uma área de conhecimento.';
    else if (!areas.some((area) => area.id === dados.areaId)) erros.areaId = 'A área selecionada não existe.';

    if (!dados.tema) erros.tema = 'Informe o tema do material.';
    else if (dados.tema.length > 80) erros.tema = 'O tema deve ter no máximo 80 caracteres.';

    if (!NIVEIS.some((nivel) => nivel.id === dados.nivel)) erros.nivel = 'Selecione o nível de conhecimento.';
    if (!ACESSOS.some((acesso) => acesso.id === dados.acesso)) erros.acesso = 'Selecione o tipo de acesso.';

    if (dados.idioma && !IDIOMAS.some((idioma) => idioma.id === dados.idioma)) {
      erros.idioma = 'Selecione um idioma válido.';
    }

    if (dados.descricao.length < 10) erros.descricao = 'Escreva uma descrição de pelo menos 10 caracteres.';
    else if (dados.descricao.length > 500) erros.descricao = 'A descrição deve ter no máximo 500 caracteres.';

    const urlNormalizada = normalizarUrl(dados.url);
    if (!dados.url) erros.url = 'Informe o endereço da fonte oficial.';
    else if (!urlNormalizada) erros.url = 'Endereço inválido. Use um link completo que comece com http:// ou https://.';
    else dados.url = urlNormalizada;

    if (dados.palavrasChave.length > 10) erros.palavrasChave = 'Informe no máximo 10 palavras-chave.';

    return { valido: Object.keys(erros).length === 0, erros, dados };
  }

  function validarArea(entrada, areas, idIgnorado) {
    const dados = { nome: texto(entrada.nome), descricao: texto(entrada.descricao) };
    const erros = {};

    if (dados.nome.length < 3) erros.nome = 'Informe o nome da área (mínimo de 3 caracteres).';
    else if (dados.nome.length > 40) erros.nome = 'O nome deve ter no máximo 40 caracteres.';
    else if (areas.some((area) => area.id !== idIgnorado && normalizar(area.nome) === normalizar(dados.nome))) {
      erros.nome = 'Já existe uma área com esse nome.';
    }

    if (dados.descricao.length > 200) erros.descricao = 'A descrição deve ter no máximo 200 caracteres.';

    return { valido: Object.keys(erros).length === 0, erros, dados };
  }

  function materialCompleto(material) {
    return Boolean(
      material &&
        material.titulo &&
        material.autor &&
        material.areaId &&
        material.tema &&
        material.nivel &&
        material.acesso &&
        material.descricao &&
        normalizarUrl(material.url)
    );
  }

  BTI.validacao = { validarMaterial, validarArea, materialCompleto, listaDePalavras };
})(window);
