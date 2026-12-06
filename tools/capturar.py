"""Gera capturas de tela (Edge ou Chrome em modo headless) para registrar a interface.

Uso:  python tools/capturar.py [URL_BASE]
Requer o aplicativo servido por HTTP (ex.: python -m http.server 8765).
"""
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "docs" / "evidencias"
NAVEGADORES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]
TELAS = [
    ("desktop-inicio", 1280, 1100, "#/"),
    ("desktop-catalogo", 1280, 1200, "#/catalogo"),
    ("desktop-busca-filtros", 1280, 900, "#/catalogo?q=owasp&nivel=intermediario"),
    ("desktop-detalhe", 1280, 900, "#/material/owasp-cheat-sheets"),
    ("desktop-admin", 1280, 1500, "#/admin"),
    ("mobile-inicio", 390, 1200, "#/"),
    ("mobile-catalogo", 390, 1400, "#/catalogo"),
    ("mobile-detalhe", 390, 1300, "#/material/cartilha-cert-br"),
    ("mobile-admin", 390, 1600, "#/admin"),
]


def localizar_navegador():
    for caminho in NAVEGADORES:
        if Path(caminho).exists():
            return caminho
    raise SystemExit("Nenhum navegador compatível encontrado.")


def main():
    base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
    navegador = localizar_navegador()
    SAIDA.mkdir(parents=True, exist_ok=True)
    raiz_http = base.rsplit("/", 1)[0]
    for nome, largura, altura, rota in TELAS:
        destino = SAIDA / f"{nome}.png"
        endereco = base + rota
        if largura < 500:
            alvo = quote("../index.html" + rota, safe="")
            endereco = f"{raiz_http}/tools/moldura-movel.html?w={largura}&h={altura}&url={alvo}"
        subprocess.run(
            [
                navegador,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                f"--window-size={largura},{altura}",
                "--virtual-time-budget=6000",
                f"--screenshot={destino}",
                endereco,
            ],
            check=True,
            capture_output=True,
        )
        print("gerado", destino.name)


if __name__ == "__main__":
    main()
