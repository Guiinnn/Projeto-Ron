# Passagem

Atualizado em 2026-12-31.

## Onde parou
- Tarefas 001 (README da V.0.1) e 002 (trava contra senhas): concluídas e na `main`.
- Tarefas 003 (design), 004 (olhos na placa) e 005 (faixa amarela): aceitas pelo usuário. Tudo na branch `design/faixa-amarela`, com pull request para a `main`; o merge é do usuário.

- Instalados neste computador, com autorização: Arduino CLI 1.6.1, suporte ESP32 3.3.12, Adafruit GFX 2.0.1, SSD1306 2.5.18 e BusIO 1.17.4 (exigida pelas outras).
- `expRaiva.ino` compila, com 22% da memória de programa. Não foi testado na placa.

Para compilar, no PowerShell:

```powershell
& 'C:\Program Files\Arduino CLI\arduino-cli.exe' compile --fqbn esp32:esp32:esp32 expCod/expRaiva
```

## O que falta
- Merge do pull request, pelo usuário.
- V.0.2: site para trocar tema e expressão.
- Sugestões do QA na tarefa 004, ainda não feitas.

## Observado, sem tarefa aberta
- `expRaiva.ino` não avisa se a tela falhar ao iniciar.
