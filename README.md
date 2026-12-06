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

## Aviso importante sobre dados

Favoritos e alterações da curadoria são gravados no `localStorage` do navegador. **Eles não são compartilhados entre dispositivos nem entre navegadores**, e a curadoria não é uma administração segura. Veja [LIMITACOES](LIMITACOES.md).
