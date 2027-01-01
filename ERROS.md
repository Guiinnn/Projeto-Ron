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
- **Situação:** resolvido, confirmado pelo QA no commit 97e63ae.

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
- **Situação:** resolvido, confirmado pelo QA no commit 97e63ae.

## 4 - Buraco no contorno do olho do curioso com boca
- **Data e tarefa:** 2026-12-31, tarefa 003
- **Tipo:** bug de desenho
- **O que houve:** faltava 1 ponto no contorno de baixo do olho esquerdo, parado e em 59 quadros da animação.
- **Mensagem exata:** nenhuma.
- **Feito antes:** desenho da proposta 1.
- **Como repetir:** em `design/desenhos-com-boca.js`, tirar `iris: [10, 11]` do curioso e olhar a coluna 42, linha 52.
- **Quem percebeu:** QA, como sugestão. O usuário pediu a correção.
- **Causa:** a íris era grande demais para esse olho mais baixo e apagava o contorno.
- **Solução:** íris um pouco menor nesse olho.
- **Proteção:** teste "contorno de baixo do olho sem buracos", em `testes/testar-desenhos.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 1153647.

## 5 - Teste dizia conferir uma proteção sem provar
- **Data e tarefa:** 2026-12-31, tarefa 006
- **Tipo:** reprovação do QA (1ª)
- **O que houve:** sem a linha `if (fim > t.tamanhoDados) return false;` do `olhosRon.ino`, o teste continuava passando. O programa estava certo; só o teste falhava em acusar.
- **Mensagem exata:** "Todos os testes passaram."
- **Feito antes:** testes novos para as proteções de `descompactar()`, no commit c47e8c5.
- **Como repetir:** numa cópia do commit c47e8c5, apagar essa linha e rodar `node testes/testar-olhos-na-placa.js`.
- **Quem percebeu:** QA.
- **Causa:** o caso usava uma imagem que já enchia a tela, e outra proteção a barrava antes. O Líder provou só uma das proteções.
- **Solução:** caso com a última imagem deslocada para além dos dados, e outro com quantidade ímpar de bytes.
- **Proteção:** teste "imagem inexistente, fora dos dados ou incompleta é recusada", em `testes/testar-olhos-na-placa.js`. Cada proteção foi retirada numa cópia, e o teste acusou todas.
- **Situação:** resolvido, confirmado pelo QA no commit 4e093ff.

## 6 - Ajuste guardado inválido fazia perder os ajustes novos
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** bug
- **O que houve:** com um valor inválido na memória, o Ron usava os ajustes de fábrica, mas não consertava o valor. Um brilho novo era aceito e se perdia ao desligar.
- **Mensagem exata:** `AVISO: ajustes guardados inválidos. Usando os de fábrica.`
- **Feito antes:** primeira versão de `expCod/ron/memoria.h`.
- **Como repetir:** guardar o tema 2, que não existe, mudar o brilho para 30 e religar: ele volta a 80.
- **Quem percebeu:** QA, ao aprovar a etapa.
- **Causa:** a gravação comparava com o ajuste em uso, e não com o que estava guardado.
- **Solução:** trocar só o valor inválido, gravar o conserto e comparar com o que está na memória.
- **Proteção:** teste "um ajuste guardado inválido não estraga os outros nem os novos", em `testes/testar-ron-na-placa.js`.
- **Situação:** corrigido; falta a confirmação do QA na próxima etapa.

## 7 - Falha de comando podia sumir da página sem ser vista
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** bug
- **O que houve:** se um comando falhasse depois de outro mais novo ser enviado, nada aparecia. Com um comando só, o aviso sumia em menos de 1 segundo.
- **Mensagem exata:** nenhuma.
- **Feito antes:** correção que faz a página ignorar respostas atrasadas.
- **Como repetir:** fazer um comando falhar em 400 ms e mandar outro, que dá certo, 50 ms depois.
- **Quem percebeu:** QA, ao aprovar a etapa.
- **Causa:** a página ignorava tudo o que vinha de um pedido antigo, inclusive a falha.
- **Solução:** `site/pedidos.js` sempre mostra a falha de um comando e a mantém por 6 segundos. Também desiste de um pedido sem resposta depois de 5 segundos.
- **Proteção:** 5 testes "pedidos", em `testes/testar-site.js`.
- **Situação:** corrigido; falta a confirmação do QA na próxima etapa.
