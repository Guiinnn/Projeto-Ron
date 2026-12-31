# 004 - Olhos na placa

Data: 2026-12-31

## O que o usuário quer
Ver na tela do Ron os olhos animados que aprovou na simulação. Pediu que o `programador` fizesse o código.

## Como deve ser
- Um programa novo, `expCod/olhosRon/olhosRon.ino`, com os 2 temas e a mesma sequência da simulação: normal, curioso, feliz, bravo e triste, com as piscadas.
- Como ainda não há site, ele mostra a sequência completa em um tema, depois no outro, e repete.
- Os quadros são gerados a partir de `design/`, compactados e gravados na placa: assim a imagem é idêntica à aprovada, e um tema novo entra como mais um pacote.
- Tela SSD1306 128x64, I2C `0x3C`, SDA 21, SCL 22. Alvo de 25 quadros por segundo.
- Se a tela não responder ou os dados estiverem corrompidos, o programa avisa no Monitor Serial e pisca o LED da placa.
- O Monitor Serial mostra os quadros por segundo medidos.

## O que não quer
- Mudar os desenhos ou os movimentos aprovados.
- Alterar `expCod/expRaiva/` ou `Olhos PNG/`.
- Wi-Fi, site, botão ou IA nesta versão.

## Como saber que deu certo
- Um teste no computador descompacta todos os quadros gravados e confere que são iguais aos da simulação, ponto a ponto.
- O teste acusa se os dados ficarem desatualizados em relação ao design.
- O programa compila para `esp32:esp32:esp32`, sem avisos no código do Ron e com folga de memória.
- Na placa, conferido pelo usuário: os rostos aparecem, na posição certa, e o ritmo fica perto de 25 quadros por segundo.

## Parecer do QA
APROVADO no computador em 2026-12-31 (commit a975019). Falta o teste do usuário na placa.

Sugestões, a tratar depois do teste na placa:
- o teste não percebe defeito dentro do `olhosRon.ino`, só nos dados;
- uma queda muito rápida da energia da tela pode deixá-la apagada sem aviso; reenviar a configuração no começo de cada tema resolveria;
- nem toda placa tem LED no pino 2;
- depois de reconectar a tela, o programa passa para o outro tema em vez de recomeçar o atual.

## Teste na placa
Gravado em 2026-12-31 num ESP32-D0WD-V3 de 4 MB, porta COM3, com autorização do usuário. Mensagens da placa:
- "Tela pronta.", ou seja, a tela respondeu em `0x3C` nos pinos 21 e 22;
- temas sem boca e com boca carregados, sem erro;
- 25.0 quadros por segundo nos dois temas.

O usuário viu os rostos "direitinho", mas notou a faixa amarela no topo da tela. Resolvido na tarefa 005.

## Decisão do usuário
ACEITO em 2026-12-31, já com o ajuste da tarefa 005.
