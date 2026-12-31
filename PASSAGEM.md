# Passagem

Atualizado em 2026-12-31.

## Onde parou
- Tarefas 001 (README da V.0.1) e 002 (trava contra senhas): concluídas e na `main`.
- Tarefa 003 (design dos olhos): versões sem boca e com boca animadas, lado a lado, em `design/ron-em-movimento.html`. Tudo na branch `design/olhos`, só neste computador.

- Instalados neste computador, com autorização: Arduino CLI 1.6.1, suporte ESP32 3.3.12, Adafruit GFX 2.0.1, SSD1306 2.5.18 e BusIO 1.17.4 (exigida pelas outras).
- `expRaiva.ino` compila, com 22% da memória de programa. Não foi testado na placa.

Para compilar, no PowerShell:

```powershell
& 'C:\Program Files\Arduino CLI\arduino-cli.exe' compile --fqbn esp32:esp32:esp32 expCod/expRaiva
```

## O que falta
- Tarefa 003: aceita pelo usuário; falta ele autorizar o envio da branch `design/olhos`.
- Tarefa 004: olhos gravados na placa, a 25 quadros por segundo; falta o usuário avaliar a imagem e aceitar. Branch `feat/olhos-na-placa`, só neste computador.
- Tarefa 005: sobrancelhas na faixa amarela aprovadas na simulação e pelo QA e gravadas na placa; falta o usuário ver na tela. Branch `design/faixa-amarela`, só neste computador, contém também as tarefas 003 e 004.

## Observado, sem tarefa aberta
- `expRaiva.ino` não avisa se a tela falhar ao iniciar.
