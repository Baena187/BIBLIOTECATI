# BibliotecaTI

Plataforma educacional que ajuda estudantes a localizar livros e materiais de estudo de Tecnologia da Informação. O aplicativo **não hospeda nem distribui obras protegidas por direitos autorais**: ele organiza os materiais e direciona o estudante para as fontes oficiais.

Projeto acadêmico de Engenharia de Software, UNIVAG. Versão: MVP (Missão 001).

## Como executar

**Opção 1 (mais simples):** abra o arquivo `index.html` com um clique duplo no navegador (Edge, Chrome ou Firefox). Não há instalação nem servidor.

**Opção 2 (servidor local):**

```
python -m http.server 8000
```

e acesse `http://localhost:8000/`.

## Funcionalidades implementadas

- Página inicial com apresentação, áreas de conhecimento e aviso sobre direitos autorais.
- Três áreas: Desenvolvimento Web, Dados e Cibersegurança, cada uma com sua página de materiais. As áreas são dados, não código: é possível cadastrar novas.
- Catálogo com 25 materiais de demonstração (título, autor ou instituição, área, tema, nível, tipo de acesso, descrição e link).
- Pesquisa por título, autor e palavra-chave; filtros por área, nível e tipo de acesso, combináveis; botão para limpar. Os filtros ficam no endereço da página.
- Página de detalhes de cada material.
- Botão para a fonte oficial, aberto em nova aba com `rel="noopener noreferrer"`; URLs inválidas desabilitam o botão.
- Favoritos com persistência local, sem login.
- Curadoria local (demonstrativa): adicionar, editar e excluir materiais; cadastrar e excluir áreas; restaurar o catálogo original. Com validação de campos e de URLs.
- Estados de carregamento, vazio e erro; interface responsiva (mobile-first) e identidade visual **Under the Moonlight**.

## Estrutura

```
index.html            página única (rotas por hash: #/, #/catalogo, #/area/:id, #/material/:id, #/favoritos, #/admin)
css/                  tokens (paleta), base e componentes
js/                   módulos (util, storage, validação, busca, repositório, UI) e js/paginas/
data/catalogo.js      catálogo de demonstração
data/verificacao.js   resultado da verificação de links (gerado por script)
tests/                suíte de testes executada em navegador
tools/                verificação de links, testes, capturas de tela
docs/evidencias/      capturas de tela
```

Documentos: [REQUISITOS](REQUISITOS.md), [ARQUITETURA](ARQUITETURA.md), [MODELO_DADOS](MODELO_DADOS.md), [CASOS_DE_USO](CASOS_DE_USO.md), [TESTES](TESTES.md), [LIMITACOES](LIMITACOES.md), [ENTREGA_CHECKLIST](ENTREGA_CHECKLIST.md).

## Comandos de apoio (Python 3, apenas biblioteca padrão)

```
python tools/testar.py            # executa os 43 testes em navegador headless (Edge/Chrome)
python tools/verificar_links.py   # verifica os links do catálogo e atualiza data/verificacao.js
python tools/capturar.py          # gera capturas de tela (exige servidor em http://localhost:8765)
```

## Retomar o trabalho em outra máquina

**Requisitos:** Git e um navegador (Edge, Chrome ou Firefox). Python 3 só é necessário para os comandos de `tools/` (testes, verificação de links, capturas). Não há `npm install`, build, banco de dados nem variáveis de ambiente.

```
git clone https://github.com/Baena187/BIBLIOTECATI.git
cd BIBLIOTECATI
# abra index.html no navegador, ou:
python -m http.server 8000      # e acesse http://localhost:8000/
python tools/testar.py          # confirma que está tudo funcionando (esperado: 43 de 43 aprovados)
```

`tools/testar.py` procura o Edge ou o Chrome nos caminhos padrão do Windows (lista `NAVEGADORES` no próprio arquivo). Em outro sistema ou com o navegador em outro caminho, ajuste essa lista.

**Fluxo de trabalho:** a branch principal é a `master`. Antes de começar, rode `git pull`. Ao terminar, rode `git add -A`, `git commit -m "..."` e `git push`. Os testes devem continuar passando antes de cada commit.

## Contexto do projeto (leia isto primeiro)

- **O que é:** Projeto Integrador do 2º semestre de Engenharia de Software (UNIVAG). Uma biblioteca digital de materiais de estudo de TI, que organiza links para fontes oficiais. Não hospeda obras protegidas por direitos autorais.
- **Decisões técnicas:** HTML, CSS e JavaScript puros, sem framework e sem build. Os scripts são clássicos (não módulos ES) e usam o espaço de nomes `window.BTI`, e os dados ficam em `data/*.js` em vez de JSON. O motivo é que o projeto precisa abrir por clique duplo (`file://`), onde módulos ES e `fetch` falham. Detalhes em [ARQUITETURA](ARQUITETURA.md).
- **Persistência:** apenas `localStorage` (chaves `bibliotecati:v1:catalogo` e `bibliotecati:v1:favoritos`). Não há backend. O acesso aos dados passa por `js/repositorio.js`, que já retorna Promises, o que facilita trocar por uma API no futuro (isso não foi testado com um backend real).
- **Identidade visual:** paleta *Under the Moonlight* (`#CCCCFF`, `#A3A3CC`, `#5C5C99`, `#292966`), definida em `css/tokens.css`.
- **Segurança:** dados nunca entram por `innerHTML` (use o helper `h()` de `js/util.js`). URLs só aceitam `http:` e `https:`.
- **Documentação de origem:** os requisitos seguem o texto da "Missão 001". O arquivo `BibliotecaTI_documentacao_revisada.pdf` **não estava disponível** durante o desenvolvimento e **não está no repositório**. Se houver divergência entre ele e o software, vale o PDF, e os documentos de [REQUISITOS](REQUISITOS.md) devem ser ajustados.

## Estado atual e pendências

O MVP está completo e os 43 testes automatizados passam (Edge headless, 06/12/2026). Pendências, também listadas em [ENTREGA_CHECKLIST](ENTREGA_CHECKLIST.md):

- Conferir os requisitos com o PDF da documentação revisada.
- Incluir nomes dos integrantes e do orientador nos documentos, se a instituição exigir (não foram inventados).
- Revisar por uma pessoa os títulos, descrições e níveis dos 25 materiais do catálogo.
- Rodar `python tools/verificar_links.py` no dia da apresentação (os links foram verificados em 06/12/2026).
- Testar em outro navegador, em um celular real e com leitor de tela.
- Decidir se haverá publicação (por exemplo, GitHub Pages). Nenhum deploy foi feito.

## Como continuar com o Claude Code

Na nova máquina, abra a pasta do projeto, inicie o Claude Code e peça, por exemplo: *"leia o README e a pasta de documentos e continue as pendências"*. Todo o contexto necessário está neste README e nos documentos listados acima. A pasta `.claude/` é local e não é versionada.

## Aviso importante sobre dados

Favoritos e alterações da curadoria são gravados no `localStorage` do navegador. **Eles não são compartilhados entre dispositivos nem entre navegadores**, e a curadoria não é uma administração segura. Veja [LIMITACOES](LIMITACOES.md).
