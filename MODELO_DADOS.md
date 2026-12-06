# Modelo de dados

Os dados são objetos JSON. No MVP ficam no `localStorage`; o formato foi pensado para mapear diretamente em tabelas.

## Área

| Campo | Tipo | Regras |
|-------|------|--------|
| `id` | texto | identificador único (slug do nome; sufixo numérico em caso de repetição) |
| `nome` | texto | 3 a 40 caracteres; único sem diferenciar maiúsculas e acentos |
| `descricao` | texto | até 200 caracteres, opcional |
| `icone` | texto | `web`, `dados`, `escudo` ou `livro` (padrão das áreas novas) |

Uma área só pode ser excluída se não tiver materiais.

## Material

| Campo | Tipo | Regras |
|-------|------|--------|
| `id` | texto | único; materiais de demonstração têm id legível, os cadastrados recebem id gerado |
| `titulo` | texto | obrigatório, 3 a 150 caracteres |
| `autor` | texto | obrigatório, até 120 (autor ou instituição responsável) |
| `areaId` | texto | obrigatório, deve existir em Áreas |
| `tema` | texto | obrigatório, até 80 (texto livre; a curadoria sugere os já usados) |
| `nivel` | enum | `basico`, `intermediario`, `avancado` |
| `acesso` | enum | `gratuito`, `pago`, `biblioteca` |
| `idioma` | enum | `pt-BR`, `en`; opcional |
| `descricao` | texto | obrigatório, 10 a 500 caracteres |
| `url` | texto | obrigatório; `http`/`https` válido, normalizado ao salvar |
| `palavrasChave` | lista de texto | até 10, sem repetição |
| `origem` | enum | `demonstracao` ou `local` (cadastrado na curadoria) |

Ao ler, registros incompletos não são descartados: são marcados como incompletos e exibidos com "Não informado".

## Armazenamento

- `bibliotecati:v1:catalogo` → `{ "versao": 1, "areas": [Área], "materiais": [Material] }`
- `bibliotecati:v1:favoritos` → lista de `id` de materiais. Ids de materiais que não existem mais são removidos ao abrir a página de favoritos.

## Verificação de links (`data/verificacao.js`)

`resultados[idDoMaterial] = { url, status (ok | falha | inconclusivo), codigoHttp, verificadoEm, urlFinal? }`. Esse arquivo é gerado por `tools/verificar_links.py` e atesta apenas que o endereço respondeu no momento da execução.

## Mapeamento futuro para banco relacional

`areas(id, nome, descricao, icone)`, `materiais(id, ..., area_id → areas.id)`, `material_palavras_chave(material_id, palavra)`, e `favoritos(usuario_id, material_id)` quando houver autenticação.
