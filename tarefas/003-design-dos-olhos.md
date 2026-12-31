# 003 - Design dos olhos e expressões

Data: 2026-12-31

## O que o usuário quer
Planejar e ver o visual dos olhos e das expressões antes de programar, num estilo parecido com o vídeo de referência que ele enviou.

## Como deve ser
- Redesenho limpo, com traços simplificados para a tela de 128x64 pontos, cada um aceso ou apagado.
- Seis expressões: normal, piscar, feliz, bravo, curioso e triste.
- Proposta 1: olhos grandes, sobrancelhas, bochechas coradas e boquinha.
- Proposta 2, pedida pelo usuário depois de ver a primeira: sem boca, com o olhar transmitindo tudo, e bem carismático.
- Animação das 6 expressões, para ver no computador, em até 25 quadros por segundo.
- Versão com boca (proposta 1) animada também, a pedido do usuário, para comparar lado a lado.
- README sem botões entre os planejados, porque o tema passa a ser trocado por um site.

## O que não quer
- Alterar o código do Ron nesta fase.
- Mudar o desenho parado aprovado ao animar.

## Como saber que deu certo
- O usuário aprova o visual. Só ele julga a aparência.
- `node testes/testar-desenhos.js` passa: tamanho certo, nada encostando na borda, sem pontos soltos e rosto simétrico (menos no curioso).

## Em aberto
- Cílios: a proposta aprovada está sem.
- Cor da tela do usuário.

## Parecer do QA
Pendente.

## Decisão do usuário
Visual da proposta 2 (sem boca) APROVADO em 2026-12-31. Falta avaliar a animação.
Depois pediu a versão com boca animada para comparar e decidiu ficar com as duas, como temas (ver `DECISOES.md`). Em seguida, mandou seguir com os olhos na placa.
