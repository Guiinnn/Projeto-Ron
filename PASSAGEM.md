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
- Tarefa 007, na branch `claude/site-ron-ea66a9`, só neste computador. O visual está aprovado. O cadastro de Wi-Fi mostra a lista de redes encontradas, entra em rede escondida e avisa quando um cadastro se perde (erros 12 a 15).
  - A placa está com a versão nova (commit 3b5802d), gravada em 2027-01-01 com autorização e aprovada pelo QA no computador.
  - Na versão anterior, a página abriu no iPhone e a telinha obedeceu, mas o Ron não entrou na rede de casa. Há uma rede guardada nele que não aparece na busca: o nome pode ter ficado diferente, ou a rede ser só de 5 GHz ou estar longe.
  - Falta: testar no iPhone a rede de casa, `ron.local`, a internet compartilhada, a fluidez do 3D, tema, brilho, troca de senha e o botão BOOT por 10 segundos; depois, o aceite e o envio, com autorização.
- Tarefa 008: na `main`, mas em 2027-01-01, logo depois do merge, "Shell" ainda aparecia na lista do GitHub (3,2%). A configuração está certa no computador. Falta conferir de novo.

## Observado, sem tarefa aberta
- `expRaiva.ino` não avisa se a tela falhar ao iniciar.
