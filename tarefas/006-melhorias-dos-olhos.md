# 006 - Melhorias no programa dos olhos

Data: 2026-12-31

## O que o usuário quer
Fazer as 4 melhorias pequenas que o QA sugeriu na tarefa 004, com um agente, enquanto o site é planejado.

## Como deve ser
1. O teste no computador também acusa defeito dentro do `olhosRon.ino`, não só nos dados.
2. Se um fio frouxo cortar a energia da tela por um instante, ela se recupera sozinha: a configuração é reenviada no começo de cada tema, sem piscar nem atrasar a animação de forma visível.
3. O README explica que nem toda placa tem LED no pino 2.
4. Depois de reconectar a tela, o programa recomeça o tema atual em vez de pular para o outro.

## O que não quer
- Mudar desenhos, movimentos ou ritmo.
- Wi-Fi ou site: ficam para a V.0.2.

## Como saber que deu certo
- Um erro colocado de propósito em `descompactar()` do `.ino` faz o teste falhar.
- Os testes passam e o programa compila sem avisos.
- Na placa: 25 quadros por segundo, e os olhos voltam ao recolocar um fio.

## Parecer do QA
Pendente.

## Decisão do usuário
Pendente.
