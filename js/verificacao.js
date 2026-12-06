(function (global) {
  'use strict';

  const BTI = (global.BTI = global.BTI || {});
  const { normalizarUrl, formatarData } = BTI.util;

  /*
   * Só considera um link verificado quando existe registro gerado por
   * tools/verificar_links.py para exatamente o mesmo endereço.
   */
  function consultar(material) {
    const registros = (BTI.VERIFICACAO && BTI.VERIFICACAO.resultados) || {};
    const registro = registros[material.id];
    const url = normalizarUrl(material.url);
    if (!url) return { estado: 'invalido' };
    if (!registro || normalizarUrl(registro.url) !== url) return { estado: 'nao_verificado' };
    if (registro.status === 'ok') {
      return { estado: 'verificado', data: formatarData(registro.verificadoEm), codigoHttp: registro.codigoHttp };
    }
    return { estado: 'sem_resposta', data: formatarData(registro.verificadoEm), codigoHttp: registro.codigoHttp };
  }

  function descrever(material) {
    const resultado = consultar(material);
    switch (resultado.estado) {
      case 'verificado':
        return { classe: 'alerta-sucesso', texto: 'Endereço respondeu com sucesso em ' + resultado.data + '. Isso não garante que o conteúdo continue atualizado.' };
      case 'sem_resposta':
        return { classe: 'alerta-aviso', texto: 'Na verificação de ' + resultado.data + ' o endereço não respondeu como esperado. Tente abrir a fonte e, se necessário, busque o material pelo título.' };
      case 'invalido':
        return { classe: 'alerta-erro', texto: 'O endereço cadastrado não é válido. O acesso à fonte está indisponível.' };
      default:
        return { classe: 'alerta-info', texto: 'Este endereço ainda não foi verificado. Confirme se a fonte é oficial antes de usar.' };
    }
  }

  BTI.verificacao = { consultar, descrever };
})(window);
