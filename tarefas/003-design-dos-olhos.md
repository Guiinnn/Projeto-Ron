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
- Movimento: falta o usuário dizer que aceita.

## Parecer do QA
APROVADO em 2026-12-31 (commit b015361). Os 12 desenhos são idênticos às propostas mostradas, e as páginas funcionam sem erro.

Segunda conferência: APROVADO em 2026-12-31 (commit 1153647), incluindo as mudanças abaixo.

Sugestões atendidas depois do primeiro parecer:
- teste que acusa rosto cortado durante o movimento;
- README com a pasta `design/` e a conversa por texto na ordem do plano.

Sugestões que o usuário mandou aplicar em 2026-12-31:
- curioso com boca: falha de 1 ponto no contorno de baixo do olho esquerdo, já presente na proposta 1 (erro 4 do `ERROS.md`);
- README diz "Versão atual: V.0.1", mas pelo plano a V.0.1 só fica pronta com as 6 expressões na placa. Passou a dizer "em desenvolvimento".

Para a etapa da placa: o teste de rosto cortado deixa passar cortes pequenos, de até 4 pontos. Contar os pontos desenhados fora da tela seria mais exato.

`design/proposta-1.png` é a proposta original, de antes da correção do olho do curioso.

Não conferido: tela real e ritmo de 25 quadros por segundo na placa.

## Decisão do usuário
Visual da proposta 2 (sem boca) APROVADO em 2026-12-31. Falta avaliar a animação.
Depois pediu a versão com boca animada para comparar e decidiu ficar com as duas, como temas (ver `DECISOES.md`). Em seguida, mandou seguir com os olhos na placa.
