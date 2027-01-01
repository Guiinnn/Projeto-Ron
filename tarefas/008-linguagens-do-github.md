# 008 - Tirar "Shell" da lista de linguagens

Data: 2026-12-31

- **O que o usuário quer:** manter a trava de senhas, mas sem "Shell" aparecer nas linguagens do projeto no GitHub.
- **Como deve ser:** o `.gitattributes` pede ao GitHub para não contar os arquivos da trava. Eles continuam no repositório.
- **O que não quer:** apagar ou enfraquecer a trava.
- **Como saber que deu certo:** o teste da trava passa e, depois do merge na `main`, "Shell" some da lista.

## Parecer do QA
APROVADO. "Shell" sumir da lista só dá para conferir depois do merge.

Em 2027-01-01, logo depois do merge, "Shell" ainda aparecia no GitHub (3,2%). Falta conferir de novo.

## Decisão do usuário
Aceito em 2027-01-01. Envio e pull request autorizados.
