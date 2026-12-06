"""Verifica os links do catálogo de demonstração e grava data/verificacao.js.

Uso (a partir da raiz do projeto):  python tools/verificar_links.py

O resultado só indica que o endereço respondeu no momento da execução.
Ele não atesta a qualidade nem a atualidade do conteúdo.
"""
import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CATALOGO = RAIZ / "data" / "catalogo.js"
SAIDA = RAIZ / "data" / "verificacao.js"
CABECALHOS = {"User-Agent": "BibliotecaTI-verificador/1.0 (projeto academico UNIVAG)"}
MARCADOR = "window.BTI.SEED = "


def carregar_materiais():
    texto = CATALOGO.read_text(encoding="utf-8")
    inicio = texto.index(MARCADOR) + len(MARCADOR)
    dados, _ = json.JSONDecoder().raw_decode(texto[inicio:])
    return dados["materiais"]


class SeguirRedirecionamento308(urllib.request.HTTPRedirectHandler):
    def http_error_308(self, req, fp, code, msg, headers):
        return self.http_error_302(req, fp, code, msg, headers)


ABRIDOR = urllib.request.build_opener(SeguirRedirecionamento308)


def verificar(url):
    pedido = urllib.request.Request(url, headers=CABECALHOS, method="GET")
    try:
        with ABRIDOR.open(pedido, timeout=25) as resposta:
            resposta.read(512)
            codigo = resposta.status
            final = resposta.geturl()
    except urllib.error.HTTPError as erro:
        return {"status": "inconclusivo" if erro.code in (401, 403, 429) else "falha", "codigoHttp": erro.code}
    except Exception as erro:  # rede, DNS, TLS, tempo esgotado
        return {"status": "falha", "codigoHttp": None, "erro": type(erro).__name__}
    resultado = {"status": "ok" if 200 <= codigo < 300 else "falha", "codigoHttp": codigo}
    if final.rstrip("/") != url.rstrip("/"):
        resultado["urlFinal"] = final
    return resultado


def main():
    agora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    resultados = {}
    for material in carregar_materiais():
        resultado = verificar(material["url"])
        resultado["url"] = material["url"]
        resultado["verificadoEm"] = agora
        resultados[material["id"]] = resultado
        print(f'{resultado["status"]:<13} {resultado["codigoHttp"]!s:<5} {material["id"]}')
    conteudo = {"geradoEm": agora, "resultados": resultados}
    SAIDA.write_text(
        "window.BTI = window.BTI || {};\nwindow.BTI.VERIFICACAO = "
        + json.dumps(conteudo, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    ruins = [i for i, r in resultados.items() if r["status"] != "ok"]
    print(f"\n{len(resultados) - len(ruins)}/{len(resultados)} responderam com sucesso.")
    return 1 if ruins else 0


if __name__ == "__main__":
    sys.exit(main())
