# Ron

**Versão atual: V.0.1 (em desenvolvimento)**

Ron é um robozinho amigo, com olhos animados que mostram emoções. A ideia é que ele converse, tire dúvidas e faça pesquisas usando IA e, no futuro, ande sozinho sobre rodinhas. Esta primeira versão será um chaveiro.

## Situação atual

- **Já funciona:** olhos com cinco expressões (normal, curioso, feliz, bravo e triste), piscadas e dois temas de rosto, sem boca e com boca. Testado na placa, a 25 quadros por segundo.
- **Planejado para o chaveiro:** trocar o tema por um site, conversa por texto com IA, bateria recarregável e o formato de chaveiro.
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

Os desenhos foram ajustados para a tela azul com faixa amarela no topo. Também funcionam em telas de uma cor só.

## Como rodar

1. Baixe o projeto: no topo desta página no GitHub, clique em **Code > Download ZIP** e extraia o arquivo.
2. Ligue a tela ao ESP32 conforme a tabela acima.
3. Instale a Arduino IDE.
4. No Gerenciador de Placas, instale o pacote `esp32`, da Espressif.
5. No Gerenciador de Bibliotecas, instale `Adafruit GFX Library` e `Adafruit SSD1306`. Se a IDE oferecer instalar as dependências, aceite.
6. Na pasta extraída, abra o arquivo [`expCod/olhosRon/olhosRon.ino`](expCod/olhosRon/olhosRon.ino) com a Arduino IDE.
7. Conecte a placa pelo cabo USB, escolha `ESP32 Dev Module` e a porta em que ela aparece.
8. Clique em **Carregar**. Os olhos devem aparecer na tela e passar por normal, curioso, feliz, bravo e triste, primeiro sem boca e depois com boca, sem parar. Cada tema dura 21 segundos.
9. Para acompanhar, abra o Monitor Serial em `115200`. Ele mostra os temas carregados e, no fim de cada um, os quadros por segundo, que devem ficar perto de 25.

### Se algo der errado

- **A porta não aparece:** confira se o cabo é de dados, pois alguns só carregam. Se for, instale o driver do chip USB da sua placa, em geral CP210x ou CH340.
- **A gravação falha ao conectar:** segure o botão **BOOT** da placa quando aparecer `Connecting...` e solte quando a gravação começar.
- **A tela fica apagada:** veja o erro no Monitor Serial, que o mostra em qualquer placa. O LED também pisca, mas só se a sua placa tiver um no pino 2; nem todas têm. Confira os fios e o endereço da tela: alguns modelos usam `0x3D` em vez de `0x3C`. Nesse caso, mude `ENDERECO_TELA` no começo do `olhosRon.ino`.

## Pastas do projeto

| Pasta | Conteúdo |
|---|---|
| `design/` | Desenhos e simulação dos olhos. Baixe o projeto e abra `ron-em-movimento.html` no navegador |
| `expCod/olhosRon/` | Programa atual da placa. Os arquivos `tema*.h` são gerados a partir de `design/` com `node expCod/olhosRon/gerar.js` |
| `expCod/expRaiva/` | Primeiro programa, só com a expressão de raiva |
| `testes/` | Testes automáticos, feitos no computador |
| `Olhos PNG/Base/` | Imagens do olho se fechando, para a piscada |
| `Olhos PNG/Raiva/teste/` | Imagens do olho com raiva |
