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

## 2 - Trava de senhas deixava passar casos comuns
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** reprovação do QA (1ª)
- **O que houve:** a trava não rodava em branches sem a pasta `.githooks`, como a `main`. Também não via senha sem aspas com nome em minúsculas, `wifiMulti.addAP` nem variável com `PROGMEM`.
- **Mensagem exata:** nenhuma. O envio era aceito em silêncio.
- **Feito antes:** correção do erro 1.
- **Como repetir:** criar uma branch a partir de um commit anterior à trava, gravar uma senha falsa e enviar para um repositório local.
- **Quem percebeu:** QA.
- **Causa:** o Git procurava a trava nos arquivos da branch aberta, e as regras cobriam poucas formas de escrever senha.
- **Solução:** instalar uma cópia em `.git/hooks`, que vale para todas as branches, e ampliar as regras.
- **Proteção:** testes "branch que não tem a pasta da trava", "minúsculas sem aspas", "configuração YAML", "comentário no código", "espaços em volta do igual", "wifiMulti.addAP", "vetor com PROGMEM" e "String com PROGMEM", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido, confirmado pelo QA no commit 0a98025.

## 3 - Correção da trava deixou de barrar nomes como passphrase
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** reprovação do QA (2ª)
- **O que houve:** variáveis chamadas `passphrase`, `passwifi`, `passcode` ou `tokenbot`, com a senha entre aspas, passavam.
- **Mensagem exata:** nenhuma. O envio era aceito em silêncio.
- **Feito antes:** correção do erro 2.
- **Como repetir:** gravar uma senha falsa numa variável com um desses nomes e enviar para um repositório local.
- **Quem percebeu:** QA.
- **Causa:** para evitar alarme falso com "passo", a regra recusava qualquer letra minúscula depois de "pass" ou "token".
- **Solução:** aceitar nomes amplos e excluir só as palavras comuns conhecidas.
- **Proteção:** testes "nomes de senha" (18 formas), "jeitos de escrever" (13 formas) e "outros modelos e palavras parecidas", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido, confirmado pelo QA no commit 0a98025.
