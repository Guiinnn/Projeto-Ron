# Ron

**Versão atual: V.0.1**

Ron é um robozinho amigo, com olhos animados que mostram emoções. A ideia é que ele converse, tire dúvidas e faça pesquisas usando IA e, no futuro, ande sozinho sobre rodinhas. Esta primeira versão é um chaveiro.

## Situação atual

- **Já funciona:** olhos animados com expressão de raiva.
- **Em andamento:** piscada (só as imagens estão prontas, ainda não está no código).
- **Planejado para o chaveiro:** novas expressões, botões, bateria recarregável e o formato de chaveiro.
- **Planejado para o futuro:** conversa com IA e corpo com rodinhas.

## O que você vai precisar

### Hardware

| Peça | Detalhes |
|---|---|
| Placa | ESP32 DevKit |
| Tela | OLED de 0,96", 128x64, controlador SSD1306, comunicação I2C, endereço `0x3C` |
| Montagem | Protoboard e 4 jumpers |
| Cabo | USB de dados, para gravar o código e alimentar a placa |

### Software

| Programa | Para que serve |
|---|---|
| [Arduino IDE](https://www.arduino.cc/en/software) | Abrir o código e gravar na placa |
| Suporte a placas ESP32 (`esp32`, da Espressif) | Fazer a Arduino IDE reconhecer o ESP32 |
| Biblioteca Adafruit GFX | Desenhar na tela |
| Biblioteca Adafruit SSD1306 | Controlar a tela |
| [Piskel](https://www.piskelapp.com) (opcional) | Desenhar novas expressões |

## Ligação dos fios

Faça as ligações com o cabo USB desconectado.

| Tela | ESP32 |
|---|---|
| GND | GND |
| VCC | 3V3 |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

A ordem dos pinos muda de uma tela para outra. Siga os nomes escritos na sua.

## Como rodar

1. Ligue a tela ao ESP32 conforme a tabela acima.
2. Instale a Arduino IDE.
3. No Gerenciador de Placas, instale o pacote `esp32`, da Espressif.
4. No Gerenciador de Bibliotecas, instale `Adafruit GFX Library` e `Adafruit SSD1306`. Se a IDE oferecer instalar as dependências, aceite.
5. Abra o arquivo [`expCod/expRaiva/expRaiva.ino`](expCod/expRaiva/expRaiva.ino).
6. Conecte a placa pelo cabo USB, escolha `ESP32 Dev Module` e a porta em que ela aparece.
7. Clique em **Carregar**. Os olhos com raiva devem aparecer na tela.

Se a tela ficar apagada, confira os fios e o endereço da tela: alguns modelos usam `0x3D` em vez de `0x3C`.

## Pastas do projeto

| Pasta | Conteúdo |
|---|---|
| `expCod/` | Código das expressões. Hoje só tem a de raiva |
| `Olhos PNG/Base/` | Imagens do olho se fechando, para a piscada |
| `Olhos PNG/Raiva/teste/` | Imagens do olho com raiva |
