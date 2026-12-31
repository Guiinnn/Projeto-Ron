# 002 - Trava contra envio de senhas

Data: 2026-12-31

## O que o usuário quer
Que o envio ao GitHub seja impedido automaticamente quando houver senha ou chave, antes do primeiro envio do projeto.

## Como deve ser
- Rodar sozinha a cada `git push`, sem instalar nada.
- Examinar cada commit que será enviado, inclusive senha que foi colocada e apagada depois.
- Dizer em qual commit e arquivo está o problema, sem mostrar a senha.
- Bloquear também se a própria verificação falhar.

## O que não quer
- Enviar algo ao GitHub nesta tarefa.
- Senha de verdade nos testes.

## Como saber que deu certo
`bash testes/testar-trava-senhas.sh` passa: envios limpos são aceitos e envios com senhas falsas são barrados.

## Como ativar em cada cópia do projeto
`bash .githooks/instalar.sh`

Rodar de novo sempre que `.githooks/pre-push` mudar, porque o comando instala uma cópia.

## Limites
Reconhece formatos conhecidos de chaves, senhas atribuídas a nomes como `senha` ou `password` e arquivos como `.env`. Não reconhece uma senha solta, sem nada que a identifique. Também não reconhece uma senha dividida em várias linhas. Nem uma senha só com letras, sem aspas, num comentário ou no meio do texto. O comando `git push --no-verify` pula a trava.

## Parecer do QA
Duas conferências: REPROVADO em 2026-12-31 (ver erros 2 e 3 em `ERROS.md`). Corrigido; terceira conferência pendente.

## Decisão do usuário
Pendente.
