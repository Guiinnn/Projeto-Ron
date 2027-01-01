# Passagem

Atualizado em 2026-12-31.

## Onde parou
- Tarefas 001 (README da V.0.1) e 002 (trava contra senhas): concluídas e na `main`.
- Tarefas 003 (design), 004 (olhos na placa) e 005 (faixa amarela): concluídas e na `main`.

- Instalados neste computador, com autorização: Arduino CLI 1.6.1, suporte ESP32 3.3.12, Adafruit GFX 2.0.1, SSD1306 2.5.18 e BusIO 1.17.4 (exigida pelas outras).
- `expRaiva.ino` compila, com 22% da memória de programa. Não foi testado na placa.

Para compilar, no PowerShell:

```powershell
& 'C:\Program Files\Arduino CLI\arduino-cli.exe' compile --fqbn esp32:esp32:esp32 expCod/expRaiva
```

## O que falta
- Tarefa 007, na branch `claude/site-ron-ea66a9`, só neste computador: a prévia do site está aprovada e o programa das expressões, em `expCod/ron/`, está gravado na placa, a 25 quadros por segundo. A placa está com a primeira versão do Wi-Fi, senha e página (commit 4802c03), que o QA reprovou. As correções (erros 9 a 11) passam nos testes; faltam a nova conferência do QA, regravar com autorização e o teste no iPhone.
- Tarefa 006: melhorias dos olhos na branch `fix/melhorias-olhos`, aprovadas pelo QA no computador. Gravadas e testadas na placa com o usuário. Falta o aceite e o envio, com autorização.
- Tarefa 008: tirar "Shell" da lista de linguagens, na mesma branch, aprovada pelo QA. Falta enviar com autorização; só aparece depois do merge.

## Observado, sem tarefa aberta
- `expRaiva.ino` não avisa se a tela falhar ao iniciar.
