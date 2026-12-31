# Erros

## 1 - Trava de senhas acusou texto comum
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** bug (alarme falso)
- **O que houve:** a trava barrou três arquivos sem senha, entre eles `tarefas/001-readme.md`.
- **Mensagem exata:** `commit eaa2d60, tarefas/001-readme.md: senha escrita no texto`
- **Feito antes:** primeira versão da trava, com os testes passando.
- **Como repetir:** enviar um texto com a palavra "chaveiro" entre aspas, seguida de outro trecho entre aspas.
- **Quem percebeu:** Líder, ao rodar a trava nos commits reais.
- **Causa:** a regra não exigia `=` ou `:` entre o nome e o valor.
- **Solução:** exigir `=`, `:` ou `#define`.
- **Proteção:** teste "texto com a palavra chaveiro entre aspas", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido.
