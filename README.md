# Ron

**Versão atual: V.0.2 (em desenvolvimento)**

Ron é um robozinho amigo, com olhos animados que mostram emoções. A ideia é que ele converse, tire dúvidas e faça pesquisas usando IA e, no futuro, ande sozinho sobre rodinhas. Esta primeira versão será um chaveiro.

## Situação atual

- **Já funciona:**
  - olhos com cinco expressões (normal, curioso, feliz, bravo e triste), piscadas e dois temas de rosto, sem boca e com boca, a 25 quadros por segundo;
  - um site dentro do próprio Ron, aberto no navegador do celular, para controlar tudo isso sem instalar aplicativo. Testado em um iPhone 11.
- **Planejado para o chaveiro:** conversa por texto com IA, bateria recarregável e o formato de chaveiro.
- **Planejado para o futuro:** conversa por voz e corpo com rodinhas.

## O que você vai precisar

### Hardware

| Peça | Detalhes |
|---|---|
| Placa | ESP32 DevKit |
| Tela | OLED de 0,96", 128x64, controlador SSD1306, comunicação I2C, endereço `0x3C` |
| Montagem | Protoboard e 4 jumpers |
| Cabo | USB de dados, para gravar o código e alimentar a placa |
| Celular | Com navegador, para abrir o site do Ron |
| Wi-Fi | Rede de 2,4 GHz; o ESP32 não entra em redes de 5 GHz |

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
6. Na pasta extraída, abra o arquivo [`expCod/ron/ron.ino`](expCod/ron/ron.ino) com a Arduino IDE.
7. Conecte a placa pelo cabo USB, escolha `ESP32 Dev Module` e a porta em que ela aparece. Em **Ferramentas > Partition Scheme**, escolha `Minimal SPIFFS (1.9MB APP with OTA/128KB SPIFFS)`, que dá mais espaço ao programa.
8. Clique em **Carregar**. Os olhos devem aparecer na tela. De tempos em tempos, ela mostra o nome e a senha do Wi-Fi do Ron.
9. Para acompanhar, abra o Monitor Serial em `115200`. A cada 10 segundos, ele mostra os quadros por segundo, que devem ficar perto de 25 no rosto normal, e a memória livre. Enquanto a telinha mostra um recado, o número cai.

## Como usar o site

### Primeiro acesso

1. Na telinha, veja a senha do Wi-Fi `Ron`. Se ela não estiver aparecendo, dê um toque no botão **BOOT** da placa.
2. No celular, entre no Wi-Fi `Ron` com essa senha e abra o endereço mostrado na telinha.
3. Crie a senha do site, de 8 a 64 letras.
4. Na aba **Wi-Fi**, toque em **Procurar**, escolha a sua rede, digite a senha dela e toque em **Guardar rede**. Para uma rede escondida, use **Digitar o nome da rede**.
5. Com o celular de volta na sua rede, abra `http://ron.local` ou o endereço em números que aparece na telinha.

O Ron guarda até 6 redes e entra sozinho na que encontrar. Sem nenhuma por perto, ele abre de novo o Wi-Fi `Ron`. Redes com página de login, como as de hotel, não funcionam: use a internet compartilhada do celular. No iPhone, ligue também **Maximizar Compatibilidade** em **Ajustes > Acesso Pessoal**. Se o nome do celular não aparecer na lista, use **Digitar o nome da rede**.

### O que dá para controlar

| Aba | O que faz |
|---|---|
| Expressão | Mostra uma expressão por 10 segundos. **Dormir** fecha os olhos e apaga a tela depois de 10 segundos, até um novo comando. **Demonstração** toca a sequência completa |
| Tema | Rosto sem boca ou com boca |
| Brilho | Brilho da telinha |
| Cochilo | Quanto tempo o Ron espera sem comandos até cochilar e quanto tempo dorme |
| Wi-Fi | Redes guardadas e troca da senha do site |

Tema, brilho e tempos de cochilo continuam guardados depois de desligar.

### Esqueci a senha do site

Com o Ron ligado, segure o botão **BOOT** por 10 segundos e solte quando a telinha avisar. Ele religa sem a senha do site, mas com as redes guardadas. Depois, crie outra senha pelo Wi-Fi `Ron`, como no primeiro acesso.

### Segurança

- O site é para uso na sua rede. Não o abra para a internet.
- As senhas ficam na placa, e não no código. Quem tiver a placa em mãos consegue ler as senhas das redes guardadas nela.
- O site usa `http`, sem cifra: quem estiver na mesma rede e conseguir escutar o tráfego pode descobrir as senhas digitadas e entrar. Use só em redes de confiança.
- As melhorias em estudo estão em [`BACKLOG.md`](BACKLOG.md).

### Se algo der errado

- **A porta não aparece:** confira se o cabo é de dados, pois alguns só carregam. Se for, instale o driver do chip USB da sua placa, em geral CP210x ou CH340.
- **A gravação falha ao conectar:** segure o botão **BOOT** da placa quando aparecer `Connecting...` e solte quando a gravação começar.
- **A tela fica apagada:** veja o erro no Monitor Serial, que o mostra em qualquer placa. O LED também pisca, mas só se a sua placa tiver um no pino 2; nem todas têm. Confira os fios e o endereço da tela: alguns modelos usam `0x3D` em vez de `0x3C`. Nesse caso, mude `ENDERECO_TELA` em `expCod/ron/tela.h`.
- **O programa não cabe na placa:** confira o **Partition Scheme** do passo 7.
- **O `ron.local` não abre:** dê um toque no **BOOT** e use o endereço em números que aparece na telinha. O celular precisa estar na mesma rede que o Ron.
- **O Ron não entra na rede:** veja o motivo na aba **Wi-Fi** do site. Confira a senha e se a rede é de 2,4 GHz.

## Pastas do projeto

| Pasta | Conteúdo |
|---|---|
| `design/` | Desenhos e simulação dos olhos. Baixe o projeto e abra `ron-em-movimento.html` no navegador |
| `site/` | Página do Ron. Para vê-la no computador, com um Ron simulado, abra `previa.html` no navegador |
| `expCod/ron/` | Programa atual da placa. Os arquivos `tema*.h` são gerados com `node expCod/ron/gerar.js`, e `pagina.h`, com `node site/montar.js` |
| `expCod/olhosRon/` | Programa da V.0.1, só com os olhos. Os arquivos `tema*.h` são gerados a partir de `design/` com `node expCod/olhosRon/gerar.js` |
| `expCod/expRaiva/` | Primeiro programa, só com a expressão de raiva |
| `testes/` | Testes automáticos, feitos no computador |
| `Olhos PNG/Base/` | Imagens do olho se fechando, para a piscada |
| `Olhos PNG/Raiva/teste/` | Imagens do olho com raiva |
