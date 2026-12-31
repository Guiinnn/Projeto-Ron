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
`git config core.hooksPath .githooks`

## Limites
Reconhece formatos conhecidos de chaves, senhas atribuídas a nomes como `senha` ou `password` e arquivos como `.env`. Não reconhece uma senha solta, sem nada que a identifique.

## Parecer do QA
Pendente.

## Decisão do usuário
Pendente.
