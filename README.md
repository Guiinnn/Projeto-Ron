# Ron

**Versão atual: V.0.1 (em desenvolvimento)**

Ron é um robozinho amigo, com olhos animados que mostram emoções. A ideia é que ele converse, tire dúvidas e faça pesquisas usando IA e, no futuro, ande sozinho sobre rodinhas. Esta primeira versão será um chaveiro.

## Situação atual

- **Já funciona:** olhos animados com expressão de raiva.
- **Em andamento:** piscada (só as imagens estão prontas, ainda não está no código).
- **Planejado para o chaveiro:** novas expressões, dois temas de rosto (com e sem boca) trocados por um site, conversa por texto com IA, bateria recarregável e o formato de chaveiro.
- **Planejado para o futuro:** conversa por voz e corpo com rodinhas.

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

1. Baixe o projeto: no topo desta página no GitHub, clique em **Code > Download ZIP** e extraia o arquivo.
2. Ligue a tela ao ESP32 conforme a tabela acima.
3. Instale a Arduino IDE.
4. No Gerenciador de Placas, instale o pacote `esp32`, da Espressif.
5. No Gerenciador de Bibliotecas, instale `Adafruit GFX Library` e `Adafruit SSD1306`. Se a IDE oferecer instalar as dependências, aceite.
6. Na pasta extraída, abra o arquivo [`expCod/expRaiva/expRaiva.ino`](expCod/expRaiva/expRaiva.ino) com a Arduino IDE.
7. Conecte a placa pelo cabo USB, escolha `ESP32 Dev Module` e a porta em que ela aparece.
8. Clique em **Carregar**. Os olhos com raiva devem aparecer na tela.

### Se algo der errado

- **A porta não aparece:** confira se o cabo é de dados, pois alguns só carregam. Se for, instale o driver do chip USB da sua placa, em geral CP210x ou CH340.
- **A gravação falha ao conectar:** segure o botão **BOOT** da placa quando aparecer `Connecting...` e solte quando a gravação começar.
- **A tela fica apagada:** confira os fios e o endereço da tela. Alguns modelos usam `0x3D` em vez de `0x3C`.

## Pastas do projeto

| Pasta | Conteúdo |
|---|---|
| `design/` | Desenhos e simulação dos olhos. Baixe o projeto e abra `ron-em-movimento.html` no navegador |
| `expCod/` | Código das expressões. Hoje só tem a de raiva |
| `Olhos PNG/Base/` | Imagens do olho se fechando, para a piscada |
| `Olhos PNG/Raiva/teste/` | Imagens do olho com raiva |
