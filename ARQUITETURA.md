# Arquitetura

## Decisão

Aplicação estática em **HTML5, CSS3 e JavaScript puro**, sem etapa de build e sem dependências. Justificativa: o prazo é curto, o escopo (catálogo, busca, favoritos, curadoria local) não exige framework, e o requisito de "execução simples no navegador" é atendido abrindo `index.html`. React, TypeScript e Vite não foram usados por falta de necessidade técnica concreta.

Os scripts são **clássicos** (não módulos ES), carregados em ordem por `<script>`, e compartilham o espaço de nomes `window.BTI`. Motivo: módulos ES não carregam sob `file://`, o que impediria a abertura por clique duplo. Os dados do catálogo ficam em `data/catalogo.js` (e não em JSON) pelo mesmo motivo (`fetch` também falha em `file://`).

## Camadas

```
Páginas (js/paginas/*)        monta a tela de cada rota
Componentes (js/componentes)  cartão, selos, favorito, link externo, diálogo de confirmação
Roteador (js/roteador)        rotas por hash, foco no título, título da página, anúncio para leitor de tela
Domínio                       busca.js (pesquisa/filtros), validacao.js, dominio.js (níveis, acessos), verificacao.js
Dados                         repositorio.js (CRUD assíncrono) → storage.js (localStorage com tolerância a falhas)
                              favoritos.js
Utilidades                    util.js (h(), normalização, validação de URL), icones.js (SVG)
```

Regras de dependência: páginas usam componentes e repositório; o repositório usa `storage` e `validacao`; nenhuma camada inferior conhece as superiores.

## Decisões relevantes

- **Segurança contra injeção de HTML:** o helper `h()` cria elementos pelo DOM e insere texto com `textContent`/nós de texto. Dados nunca passam por `innerHTML`.
- **URLs:** `normalizarUrl` aceita somente `http:` e `https:` com nome de domínio e sem credenciais embutidas. Links externos usam `target="_blank"` e `rel="noopener noreferrer"`. URL inválida gera botão desabilitado.
- **Verificação de links:** feita fora do navegador por `tools/verificar_links.py`, que grava `data/verificacao.js` com código HTTP e data. A interface só exibe "respondeu com sucesso" quando existe registro para exatamente o mesmo endereço; itens cadastrados ou editados na curadoria aparecem como "não verificado".
- **Persistência:** chaves `bibliotecati:v1:catalogo` e `bibliotecati:v1:favoritos`. O catálogo salvo contém o estado completo (áreas e materiais) e carrega o catálogo de demonstração na primeira execução ou se os dados estiverem corrompidos ou em versão diferente. Se a gravação falhar, os dados seguem válidos em memória, e a interface exibe aviso.
- **Roteamento por hash** (`#/catalogo?q=...&area=...`): funciona sem servidor e permite compartilhar filtros.
- **Preparação para API:** todas as operações de dados em `repositorio.js` retornam Promises e resultados do tipo `{ ok, dado | erros, persistido }`. Para usar uma API, substitui-se a implementação desse módulo, mantendo as telas. Isso é um desenho preparado, **não foi testado com um backend real**.

## Testes e ferramentas

`tests/testes.html` roda em um navegador: testa módulos diretamente e controla o aplicativo em um `iframe`. `tools/testar.py` sobe um servidor temporário, abre a página em Edge/Chrome headless e extrai o resultado.
