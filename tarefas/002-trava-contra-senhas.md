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

Casos raros que também passam, apontados pelo QA:
- senha entre aspas que começa com `+`, `)`, `,` ou `;`;
- nome todo em minúsculas com vogal colada em "pass", como `passap`;
- `#define` com a senha sem aspas;
- senha em tabela ou frase, sem `=` nem `:` logo depois do nome;
- senha dentro de `strcpy`, de comparação com `==`, de endereço de site ou de Wi-Fi corporativo (WPA2).

## Parecer do QA
APROVADO em 2026-12-31 (commit 97e63ae), na terceira conferência. As duas primeiras reprovaram (ver erros 2 e 3 em `ERROS.md`).

Não conferido: envio real ao GitHub, GitHub Desktop e VS Code.

## Decisão do usuário
ACEITO em 2026-12-31, com autorização para enviar a branch `docs/readme`.
