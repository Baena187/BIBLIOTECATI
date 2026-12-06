# Testes

## Como foram executados

`python tools/testar.py` abre `tests/testes.html` no **Microsoft Edge em modo headless** (Windows 11), controlando o aplicativo em um `iframe`. Última execução registrada: **06/12/2026, 43 de 43 testes aprovados** (16 de lógica, 27 de interface). Relatório bruto em `tests/resultados/ultimo.json` (gerado a cada execução, não versionado).

Links: `python tools/verificar_links.py` em 06/12/2026 obteve resposta HTTP 2xx em **25 de 25** endereços. Isso comprova apenas que responderam naquele momento, não a qualidade, a atualidade nem a adequação do conteúdo.

## Cobertura pelos 13 itens da missão

| # | Item | Casos automatizados | Resultado |
|---|------|--------------------|-----------|
| 1 | Inicialização | 01 | aprovado |
| 2 | Três áreas | 02, catálogo (integridade) | aprovado |
| 3 | Navegação pelo catálogo | 03 | aprovado |
| 4 | Pesquisa | 04, lógica de busca | aprovado |
| 5 | Combinação de filtros | 05, 05b, lógica de filtros | aprovado |
| 6 | Detalhes | 06, 06b | aprovado |
| 7 | Abertura de links | 07, 07b (atributos do link; o clique em si não é seguido) | aprovado |
| 8 | Favoritos | 08 | aprovado |
| 9 | Persistência após recarregar | 09, 10 | aprovado |
| 10 | Cadastro, edição, exclusão | 10, 10b, 12, 12b | aprovado |
| 11 | Validação | 11, 11b e testes de validação | aprovado |
| 12 | Responsividade | 14 (390 px), 14b (1024 px) | aprovado |
| 13 | Acessibilidade básica | 15, 15b, 15c, 16 | aprovado (automatizável apenas) |

Também cobertos: estados de erro (13, 13b, 13c), injeção de HTML (11b) e paleta e contraste (16).

## Problemas encontrados e correções

| Problema | Como foi detectado | Correção |
|----------|--------------------|----------|
| Rolagem horizontal da página `/admin` no celular: o `<caption>` oculto (`position:absolute`) escapava do contêiner de rolagem da tabela | teste 14 (largura 564 px em tela de 390 px) | `position: relative` em `.tabela-rolavel` |
| Quando a gravação no `localStorage` falhava, o favorito voltava ao estado anterior (a leitura ignorava a memória), contradizendo o aviso exibido | teste 13b | `storage.js` passou a ler da memória as chaves cuja gravação falhou |
| Texto do hero desalinhado do restante do conteúdo; selos "Passo N" esticados | inspeção visual das capturas | ajuste de estrutura e de CSS |

Durante a escrita da suíte, quatro falhas iniciais eram **erros das próprias expectativas dos testes** (contagens incorretas, empate de pontuação e leitura de DOM antes da renderização) e foram corrigidas nos testes, não no aplicativo.

## O que NÃO foi testado

- Navegadores além do Edge (Chromium); Firefox e Safari não foram usados.
- Aparelhos móveis reais; a responsividade foi verificada por largura de viewport.
- Leitores de tela (NVDA, VoiceOver) e navegação completa apenas por teclado. As verificações de acessibilidade são estruturais e de contraste, e não substituem avaliação com usuários.
- O clique real nos links externos e o comportamento dos sites de destino.
- Carga e grandes volumes de dados.

## Roteiro de validação manual (recomendado antes da apresentação)

1. Abrir `index.html` por clique duplo no Edge/Chrome e em outro navegador (Firefox). A página inicial deve exibir três áreas.
2. Em Catálogo, digitar `owasp`, depois escolher Nível = Intermediário; conferir que sobra 1 resultado. Clicar em "Limpar filtros".
3. Digitar `zzzz`: deve aparecer "Nenhum material encontrado".
4. Abrir um material, clicar em "Visitar fonte oficial": deve abrir nova aba com o site oficial.
5. Marcar dois favoritos, fechar e reabrir o navegador: devem continuar em Favoritos.
6. Em Curadoria local, tentar salvar o formulário vazio (erros), depois com URL `abc` (erro de URL), depois com dados válidos (material aparece no catálogo).
7. Editar e excluir o material criado; confirmar que os favoritos não ficam com itens fantasmas.
8. No celular (ou janela estreita): conferir o menu "Menu", leitura dos cartões e preenchimento do formulário.
9. Navegar só com Tab e Enter pelo catálogo e conferir que o foco é sempre visível.
10. Ativar um leitor de tela e percorrer a página inicial e o catálogo.
