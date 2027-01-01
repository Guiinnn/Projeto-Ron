# Passagem

Atualizado em 2027-01-01.

## Onde parou
- Tarefas 001 (README da V.0.1) e 002 (trava contra senhas): concluídas e na `main`.
- Tarefas 003 (design), 004 (olhos na placa), 005 (faixa amarela) e 006 (melhorias dos olhos): concluídas e na `main`.

- Instalados neste computador, com autorização: Arduino CLI 1.6.1, suporte ESP32 3.3.12, Adafruit GFX 2.0.1, SSD1306 2.5.18 e BusIO 1.17.4 (exigida pelas outras).
- `expRaiva.ino` compila, com 22% da memória de programa. Não foi testado na placa.

Para compilar, no PowerShell:

```powershell
& 'C:\Program Files\Arduino CLI\arduino-cli.exe' compile --fqbn esp32:esp32:esp32 expCod/expRaiva
```

## O que falta
- Tarefa 007, na branch `claude/site-ron-ea66a9`. O visual está aprovado. O cadastro de Wi-Fi mostra a lista de redes encontradas, entra em rede escondida e avisa quando um cadastro se perde (erros 12 a 15).
  - A placa está com a versão nova (commit 3b5802d), gravada em 2027-01-01 com autorização e aprovada pelo QA no computador.
  - O Ron entrou na rede de casa em 2027-01-01, visto pelo usuário no iPhone.
  - O usuário testou o site no iPhone e na placa, em casa e com a internet compartilhada, e disse que deu certo.
  - O README foi atualizado para a V.0.2.
  - Aceita pelo usuário em 2027-01-01. As melhorias de segurança ficaram para depois, em `BACKLOG.md`.
  - A trava de senhas foi ajustada, com autorização, para não acusar três textos do site (erro 16). Em outro computador, instale-a com `bash .githooks/instalar.sh`.
  - O usuário autorizou o envio e o pull request. O merge é dele.
- Tarefa 008: na `main`, mas em 2027-01-01, logo depois do merge, "Shell" ainda aparecia na lista do GitHub (3,2%). A configuração está certa no computador. Falta conferir de novo.

## Observado, sem tarefa aberta
- `expRaiva.ino` não avisa se a tela falhar ao iniciar.
