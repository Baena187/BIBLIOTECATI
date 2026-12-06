# Limitações conhecidas

## Dados e persistência
- Favoritos e alterações da curadoria ficam no `localStorage` do navegador. **Não são compartilhados entre dispositivos, navegadores ou perfis**, e se perdem ao limpar os dados do site ou ao usar janela anônima.
- Não há backend, banco de dados nem contas de usuário.
- A tela "Curadoria local" **não é uma administração segura**: qualquer pessoa com acesso ao navegador pode alterar o catálogo. Serve apenas para demonstrar o fluxo de curadoria.

## Catálogo de demonstração
- Os 25 materiais foram selecionados e descritos pelo desenvolvimento a partir de fontes reconhecidas. Os **links foram verificados automaticamente (HTTP 200 em 06/12/2026)**, mas **títulos, descrições e classificação de nível não foram conferidos página a página por uma pessoa**. O nível é uma indicação editorial do catálogo. A equipe deve revisar o conteúdo antes da apresentação.
- Alguns sites mudam de endereço (dois links da OWASP já redirecionavam e foram atualizados). Reexecute `python tools/verificar_links.py` antes de apresentar.
- Não há materiais do tipo "Biblioteca" no catálogo, pois a disponibilidade em bibliotecas não pôde ser verificada. O filtro de acesso exibe apenas os tipos presentes no catálogo; o tipo existe e pode ser cadastrado na curadoria.
- Um livro pago foi incluído (*Designing Data-Intensive Applications*), com link para o site do autor, e não para uma loja.

## Funcionalidades
- A pesquisa considera título, autor, tema e palavras-chave; não pesquisa a descrição.
- Temas são texto livre (com sugestões); não há cadastro separado de temas.
- Não há exportação nem importação do catálogo.
- Não há paginação (adequado ao volume atual).

## Testes
- Ver "O que NÃO foi testado" em [TESTES](TESTES.md): somente Edge, sem aparelhos móveis nem leitores de tela.

## Documentação de origem
- O PDF `BibliotecaTI_documentacao_revisada.pdf` não estava disponível; a implementação seguiu o texto da Missão 001. Divergências com o PDF são possíveis.
