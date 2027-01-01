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
APROVADO no computador. Compilou sem avisos.

Sugestões aplicadas depois do parecer: aviso no Monitor Serial quando a tela some, comentário corrigido e teste mais completo. O programa ajustado compilou sem avisos. O QA reprovou o teste por não provar uma das proteções (erro 5); corrigido e aprovado no commit 4e093ff.

Roteiro na placa:
1. Gravar e abrir o Monitor Serial em 115200. Deixar tocar os 2 temas (42 s): perto de 25 quadros por segundo e nenhuma piscada na troca.
2. No tema com boca, soltar o fio SDA por 3 segundos: o Monitor avisa que a tela sumiu.
3. Recolocar o fio: "Tela pronta." e o tema com boca recomeça do início.
4. Soltar e recolocar bem rápido o VCC da tela, sem encostar em outro pino: os olhos voltam em até 21 segundos.

## Teste na placa
2026-12-31, gravado a partir do commit bc13109:
- Os 2 temas carregaram sem erro e rodaram a 25.0 quadros por segundo.
- O usuário soltou os fios durante o tema com boca. O Monitor mostrou "AVISO: a tela sumiu. Reconectando." e, cerca de 1 segundo depois, "Tela pronta.". O tema com boca recomeçou e tocou inteiro.
- O registro mostra uma desconexão. Não há confirmação separada do corte rápido só do VCC (passo 4).

## Decisão do usuário
Aceito em 2027-01-01. Envio e pull request autorizados.
