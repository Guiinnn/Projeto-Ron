# 001 - Criar o README

Data: 2026-12-31

## O que o usuário quer
Um `README.md` para o GitHub que explique o que é o projeto e mostre logo de cara o hardware e o software necessários.

## Como deve ser
- Em português, sem imagem no topo por enquanto.
- Informar a versão atual: V.0.1.
- Separar o que já funciona do que é planejado.
- Incluir a ligação dos fios e um passo a passo curto.

## O que não deve ter
- Recurso planejado apresentado como pronto.
- Botões, buzzers ou bateria na lista de peças necessárias.
- Menção à bateria do fone.
- Versões de programas (não foram encontradas neste computador).

## Informado pelo usuário
- O Ron é um robozinho amigo com IA; no futuro terá rodinhas. A primeira versão é um chaveiro, só com os olhos.
- Hardware: ESP32 DevKit e tela OLED 0,96".
- Os olhos já funcionaram nesse conjunto, nos pinos padrão do ESP32. O usuário não lembra os números; 21 e 22 são o padrão da placa.
- Programas: Arduino IDE e Piskel.

## Como saber que deu certo
- As informações técnicas batem com `expCod/expRaiva/expRaiva.ino`.
- Os caminhos e links do README existem.
- Tudo de "Como deve ser" está presente e nada de "O que não deve ter" aparece.

## Parecer do QA
APROVADO em 2026-12-31 (commit b7bf7b9), sem problemas que impeçam.

Segunda conferência: APROVADO em 2026-12-31 (commit 3b916ee), depois de aplicadas as três sugestões abaixo, a pedido do usuário:
1. Explicar como baixar o projeto do GitHub antes do passo 5.
2. Trocar "é um chaveiro" por "será um chaveiro", já que o formato ainda é planejado.
3. Dizer o que fazer se a porta não aparecer ou a gravação falhar.

Não conferido: compilação, gravação na placa, pinos na montagem real e aparência no GitHub.

## Decisão do usuário
ACEITO em 2026-12-31.
