# Checklist de entrega

Legenda: [x] feito e verificado · [~] feito, verificação parcial · [ ] pendente

## Critérios de aceite da missão
- [x] Aplicativo inicia (por `file://` e por HTTP)
- [x] As três áreas funcionam
- [x] Pesquisa retorna resultados corretos (testes 04 e de lógica)
- [x] Filtros funcionam e combinam
- [x] Detalhes exibidos
- [x] Links externos tratados (nova aba, `noopener noreferrer`, URL inválida desabilitada)
- [x] Favoritos persistem após recarregar
- [x] Cadastro, edição e exclusão demonstrativos funcionam
- [x] Paleta Under the Moonlight aplicada (teste 16 e capturas)
- [~] Navegação mobile adequada (verificada em viewport de 390 px, não em aparelho real)
- [x] Testes possíveis registrados em [TESTES](TESTES.md)
- [x] Documentação reflete o software

## Documentos
- [x] README, REQUISITOS, ARQUITETURA, MODELO_DADOS, CASOS_DE_USO, TESTES, LIMITACOES, ENTREGA_CHECKLIST

## Pendências para a equipe e o Diretor Técnico
- [ ] Localizar `BibliotecaTI_documentacao_revisada.pdf` e conferir requisitos e nomes dos integrantes (o arquivo não estava na pasta)
- [ ] Incluir nome dos integrantes e orientador nos documentos, se exigido pela instituição (não foram inventados)
- [ ] Revisar títulos, descrições e níveis do catálogo (curadoria humana)
- [ ] Reexecutar `python tools/verificar_links.py` no dia da apresentação
- [ ] Testar em outro navegador e em um celular real
- [ ] Testar com leitor de tela
- [ ] Decidir se haverá publicação (nenhum deploy foi feito)

## Evidências visuais
Capturas em `docs/evidencias/` (desktop e móvel: início, catálogo, busca com filtros, detalhe e curadoria), regeneráveis com `python tools/capturar.py`.
