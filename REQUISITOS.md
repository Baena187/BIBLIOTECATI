# Requisitos

**Fonte:** os requisitos abaixo seguem o texto da Missão 001. O arquivo `BibliotecaTI_documentacao_revisada.pdf`, citado como fonte principal, **não estava disponível** na pasta do projeto durante o desenvolvimento; as diferenças em relação a ele não puderam ser levantadas e devem ser conferidas pela equipe (ver [ENTREGA_CHECKLIST](ENTREGA_CHECKLIST.md)).

Situação: **Implementado e testado** (T), **Implementado, parcialmente verificado** (P), **Pendente** (X). A coluna de teste remete aos casos de [TESTES](TESTES.md).

## Requisitos funcionais

| ID | Requisito | Situação | Observação / teste |
|----|-----------|----------|--------------------|
| RF01 | Página inicial com identidade, descrição, acesso ao catálogo, áreas e navegação | T | 01, 02 |
| RF02 | Três áreas (Web, Dados, Cibersegurança), cada uma com seus materiais; áreas não fixas no código | T | 02, 12. Áreas podem ser criadas e excluídas na curadoria |
| RF03 | Catálogo com título, autor, área, tema, nível, acesso, descrição e link | T | 03. Dados do catálogo: ver [LIMITACOES](LIMITACOES.md) |
| RF04 | Pesquisa por título, autor e palavra-chave | T | 04 e testes de lógica. Não pesquisa o texto da descrição |
| RF05 | Filtros por área, nível e acesso, combináveis, com limpar | T | 05, 05b. Opções de acesso derivam do catálogo |
| RF06 | Detalhes do material | T | 06, 06b |
| RF07 | Acesso externo seguro, URLs inválidas tratadas, sem declarar link validado sem verificação | T | 07, 07b. Verificação feita por script, com data |
| RF08 | Favoritos locais (adicionar, remover, listar), sem login | T | 08, 09 |
| RF09 | Curadoria local: adicionar, editar, excluir materiais; cadastrar áreas e temas; validação | T | 10, 10b, 11, 11b, 12, 12b. Temas são texto livre com sugestões, sem cadastro próprio |
| RF10 | Erros: sem resultados, catálogo vazio, dados incompletos, URL inválida, falha de armazenamento, telas pequenas | T | 04, 07b, 13, 13b, 13c, 14 |

## Requisitos não funcionais

| ID | Requisito | Situação |
|----|-----------|----------|
| RNF01 | Paleta Under the Moonlight (`#CCCCFF`, `#A3A3CC`, `#5C5C99`, `#292966`) | T (teste 16) |
| RNF02 | Responsivo, mobile-first | T para o layout em 390 px e 1024 px (teste 14); não testado em aparelhos reais |
| RNF03 | Acessibilidade básica (rótulos, landmarks, foco, contraste, alvos de toque) | P: verificações automatizadas (15, 15b, 15c, 16); sem teste com leitor de tela |
| RNF04 | Funcionar sem servidor e sem dependências externas | T (abre via `file://`; sem bibliotecas ou CDN) |
| RNF05 | Proteção contra injeção de HTML | T (testes de lógica e 11b): dados são inseridos como texto |
| RNF06 | Sem segredos no frontend | T (não há chaves nem credenciais) |
| RNF07 | Código preparado para migração a API | P: o acesso a dados é assíncrono e isolado em `js/repositorio.js`; a migração não foi realizada nem testada |

## Fora do escopo desta versão

Login, backend, banco de dados, sincronização entre dispositivos, administração segura multiusuário, avaliações e comentários, upload ou hospedagem de livros.
