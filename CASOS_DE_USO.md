# Casos de uso

Ator principal: **Estudante**. Ator secundário: **Curador local** (qualquer pessoa que use a tela de curadoria; não há autenticação).

## UC01 Explorar áreas
1. O estudante abre a página inicial.
2. O sistema mostra as áreas com a quantidade de materiais.
3. O estudante escolhe "Ver materiais" e o sistema lista os materiais da área.
*Alternativo:* área sem materiais mostra mensagem e link para a curadoria.

## UC02 Pesquisar e filtrar o catálogo
1. O estudante abre o catálogo e digita um termo e/ou escolhe área, nível e tipo de acesso.
2. O sistema atualiza a lista e a contagem a cada alteração e reflete os critérios no endereço da página.
*Alternativos:* nenhum resultado (mensagem e botão "Limpar pesquisa e filtros"); catálogo vazio (mensagem e link para a curadoria).

## UC03 Ver detalhes e acessar a fonte
1. O estudante abre um material.
2. O sistema mostra descrição, nível (com explicação), forma de acesso, site de origem e situação da verificação do link.
3. O estudante aciona "Visitar fonte oficial"; a página abre em nova aba.
*Alternativos:* URL inválida (botão desabilitado "Link indisponível"); material inexistente (mensagem de erro com retorno ao catálogo); dados incompletos (campos "Não informado").

## UC04 Gerenciar favoritos
1. O estudante aciona a estrela de um material; o sistema grava o favorito e atualiza o contador do menu.
2. Na página "Favoritos" ele vê a lista e pode remover itens.
*Alternativo:* falha ao gravar no navegador (aviso de que os dados serão perdidos ao fechar a página; o app continua operando).

## UC05 Cadastrar, editar e excluir material (curadoria local)
1. O curador abre "Curadoria local" e preenche o formulário.
2. O sistema valida os campos e a URL; havendo erro, destaca os campos, descreve o problema e leva o foco ao primeiro inválido.
3. Com dados válidos, o material é salvo e aparece na tabela e no catálogo.
4. Para editar, aciona "Editar" na linha; para excluir, aciona "Excluir" e confirma no diálogo. Excluir também remove o material dos favoritos.

## UC06 Gerenciar áreas
O curador cadastra uma área (nome obrigatório e único) ou exclui uma área sem materiais. Excluir área com materiais é bloqueado com mensagem.

## UC07 Restaurar catálogo de demonstração
O curador confirma a ação e o sistema descarta as alterações locais e recarrega o catálogo original.
