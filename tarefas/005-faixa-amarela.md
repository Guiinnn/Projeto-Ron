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
Pendente.

## Decisão do usuário
Visual APROVADO na simulação em 2026-12-31, com autorização para gravar na placa se o QA aprovar.
