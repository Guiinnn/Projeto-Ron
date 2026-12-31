# 005 - Sobrancelhas na faixa amarela

Data: 2026-12-31

## O que o usuário quer
A tela dele tem uma faixa amarela no topo. Ele escolheu usar a faixa a favor do Ron: sobrancelhas amarelas e olhos azuis.

## Como deve ser
- Nenhuma sobrancelha ou olho em duas cores, em nenhum momento da animação, nos dois temas.
- As 16 linhas de cima (0 a 15) são a faixa amarela.
- Mudar só o necessário: os olhos, a boca e os tempos continuam iguais.
- A simulação mostra as cores da tela dele: faixa amarela e resto azul.
- O usuário vê na simulação antes de gravar na placa.

## O que não quer
- Gravar na placa antes de ele aprovar.

## Como saber que deu certo
- `node testes/testar-desenhos.js` confere, em todos os quadros, que nenhuma parte do rosto cruza a divisa entre as linhas 15 e 16.
- O usuário aprova o visual. Só ele julga a aparência.

## Parecer do QA
APROVADO no computador em 2026-12-31 (commit 1eb91f2). Só as sobrancelhas mudaram, e nenhum traço fica em duas cores.

## Teste na placa
Gravado em 2026-12-31, com autorização. "Tela pronta.", os dois temas sem erro e 25.0 quadros por segundo.

Observado: na primeira leitura depois da gravação, a placa mostrou dezenas de reinícios em menos de 1 segundo e então firmou. Não se repetiu em 45 segundos de escuta nem em 4 reinícios comandados. Causa não confirmada; parece ligada ao fim da gravação pelo cabo. Observar se acontece ao ligar na tomada ou na bateria.

O usuário viu na tela e aceitou.

## Decisão do usuário
Visual APROVADO na simulação em 2026-12-31, com autorização para gravar na placa se o QA aprovar.

ACEITO na placa em 2026-12-31, com autorização para enviar ao GitHub.
