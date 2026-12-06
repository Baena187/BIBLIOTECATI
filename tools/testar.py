"""Executa a suíte de testes em um navegador headless (Edge ou Chrome) e imprime o resultado.

Uso:  python tools/testar.py

Sobe um servidor HTTP temporário, abre tests/testes.html, aguarda a conclusão
e grava o relatório em tests/resultados/ultimo.json. Retorna código 1 se houver falhas.
"""
import functools
import http.server
import json
import re
import socketserver
import subprocess
import sys
import threading
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "tests" / "resultados"
NAVEGADORES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]


class Silencioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def localizar_navegador():
    for caminho in NAVEGADORES:
        if Path(caminho).exists():
            return caminho
    raise SystemExit("Nenhum navegador compatível encontrado.")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    manipulador = functools.partial(Silencioso, directory=str(RAIZ))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), manipulador) as servidor:
        porta = servidor.server_address[1]
        threading.Thread(target=servidor.serve_forever, daemon=True).start()
        perfil = SAIDA / "perfil-navegador"
        perfil.mkdir(parents=True, exist_ok=True)
        processo = subprocess.run(
            [
                localizar_navegador(),
                "--headless=new",
                "--disable-gpu",
                f"--user-data-dir={perfil}",
                "--virtual-time-budget=180000",
                "--dump-dom",
                f"http://127.0.0.1:{porta}/tests/testes.html",
            ],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=300,
        )
        servidor.shutdown()

    correspondencia = re.search(r'<script type="application/json" id="resultado-json">(.*?)</script>', processo.stdout, re.S)
    if not correspondencia or not correspondencia.group(1).strip():
        print("A suíte não concluiu. Saída do navegador:")
        print(processo.stdout[-2000:])
        print(processo.stderr[-2000:])
        return 2

    resumo = json.loads(correspondencia.group(1).replace("&quot;", '"').replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&"))
    SAIDA.mkdir(parents=True, exist_ok=True)
    (SAIDA / "ultimo.json").write_text(json.dumps(resumo, ensure_ascii=False, indent=2), encoding="utf-8")

    for caso in resumo["resultados"]:
        marca = "OK   " if caso["status"] == "aprovado" else "FALHA"
        print(f'{marca} {caso["grupo"]} · {caso["nome"]}')
        if caso["erro"]:
            print(f'      {caso["erro"]}')
    print(f'\n{resumo["aprovados"]}/{resumo["total"]} testes aprovados.')
    return 0 if resumo["reprovados"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
