// Conversa com a tela OLED SSD1306. Nenhuma função aqui prende o programa esperando a tela voltar.
#pragma once
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "tema.h"

const int PINO_SDA = 21;
const int PINO_SCL = 22;
const uint8_t ENDERECO_TELA = 0x3C;
const uint32_t VELOCIDADE_I2C = 400000;

class Tela {
 public:
  void iniciar() {
    destravar();
    if (!Wire.begin(PINO_SDA, PINO_SCL)) Serial.println("ERRO: a comunicação com a tela (I2C) não iniciou.");
    conectar();
  }

  bool pronta() const { return pronta_; }
  uint8_t *imagem() { return display_.getBuffer(); }

  // Tenta de novo no máximo uma vez por segundo, para não atrasar o resto.
  void conectar() {
    if (tentou_ && millis() - ultimaTentativa_ < 1000) return;
    tentou_ = true;
    ultimaTentativa_ = millis();
    if (!responde()) {
      Serial.println("ERRO: a tela não respondeu. Confira os fios e o endereço (0x3C ou 0x3D).");
      return;
    }
    // begin() só na primeira vez: ele acende a tela, mesmo se o Ron estiver dormindo com ela apagada.
    // O último false evita que a biblioteca inicie o Wire de novo.
    if (!iniciada_ && !display_.begin(SSD1306_SWITCHCAPVCC, ENDERECO_TELA, false, false)) {
      Serial.println("ERRO: faltou memória para a tela.");
      return;
    }
    iniciada_ = true;
    pronta_ = true;
    configurar();
    if (pronta_) Serial.println("Tela pronta.");
  }

  void mostrar() {
    // display() não avisa se a tela sumiu; por isso perguntamos ao endereço.
    if (!responde()) {
      pronta_ = false;
      Serial.println("ERRO: a tela sumiu. Procurando de novo.");
      return;
    }
    display_.display();
  }

  // Um título na faixa amarela e até 4 linhas de 21 letras na parte azul.
  void escrever(const char *titulo, const char *linhas) {
    display_.clearDisplay();
    display_.setTextColor(SSD1306_WHITE);
    display_.setTextWrap(false);
    display_.setCursor(0, 4);
    display_.print(titulo);
    int y = 18;
    display_.setCursor(0, y);
    for (; *linhas; linhas++) {
      if (*linhas == '\n') display_.setCursor(0, y += 12);
      else display_.write(*linhas);
    }
    mostrar();
  }

  void ajustar(uint8_t brilho, bool acesa) {
    if (brilho == brilho_ && acesa == acesa_) return;
    brilho_ = brilho;
    acesa_ = acesa;
    if (pronta_) configurar();
  }

  // Os mesmos valores de display.begin(), mais o brilho. Reenviar recupera a tela que perdeu
  // a energia por um instante; begin() não serve porque a apaga antes, e os olhos piscariam.
  void configurar() {
    const uint8_t comandos[] = {
      SSD1306_SETDISPLAYCLOCKDIV, 0x80,
      SSD1306_SETMULTIPLEX, 63,
      SSD1306_SETDISPLAYOFFSET, 0,
      SSD1306_SETSTARTLINE,
      SSD1306_CHARGEPUMP, 0x14,
      SSD1306_MEMORYMODE, 0x00,
      SSD1306_SEGREMAP | 0x01,
      SSD1306_COMSCANDEC,
      SSD1306_SETCOMPINS, 0x12,
      SSD1306_SETCONTRAST, (uint8_t)(brilho_ * 255 / 100),
      SSD1306_SETPRECHARGE, 0xF1,
      SSD1306_SETVCOMDETECT, 0x40,
      SSD1306_DISPLAYALLON_RESUME,
      SSD1306_NORMALDISPLAY,
      (uint8_t)(acesa_ ? SSD1306_DISPLAYON : SSD1306_DISPLAYOFF),
    };
    Wire.beginTransmission(ENDERECO_TELA);
    Wire.write((uint8_t)0x00);  // avisa que o que vem a seguir são comandos
    Wire.write(comandos, sizeof(comandos));
    if (Wire.endTransmission() == 0) return;
    pronta_ = false;  // conectar() tenta de novo; senão a tela poderia ficar acesa com o Ron dormindo
    Serial.println("ERRO: a tela não recebeu a configuração. Tentando de novo.");
  }

 private:
  // A velocidade vai duas vezes porque, por padrão, a biblioteca volta a 100 kHz depois de cada envio.
  Adafruit_SSD1306 display_{128, 64, &Wire, -1, VELOCIDADE_I2C, VELOCIDADE_I2C};
  bool iniciada_ = false, pronta_ = false, tentou_ = false, acesa_ = true;
  uint8_t brilho_ = 80;
  uint32_t ultimaTentativa_ = 0;

  // Se a placa reiniciou no meio de um envio, a tela segura o fio de dados esperando o resto.
  // Alguns pulsos no relógio a fazem terminar e soltar; sem isso ela demorava 2 segundos para voltar.
  void destravar() {
    pinMode(PINO_SDA, INPUT_PULLUP);
    pinMode(PINO_SCL, OUTPUT_OPEN_DRAIN);
    for (int i = 0; i < 9; i++) {
      digitalWrite(PINO_SCL, LOW);
      delayMicroseconds(5);
      digitalWrite(PINO_SCL, HIGH);
      delayMicroseconds(5);
    }
    // Sinal de fim: o fio de dados sobe com o relógio já em cima.
    digitalWrite(PINO_SCL, LOW);
    pinMode(PINO_SDA, OUTPUT_OPEN_DRAIN);
    digitalWrite(PINO_SDA, LOW);
    delayMicroseconds(5);
    digitalWrite(PINO_SCL, HIGH);
    delayMicroseconds(5);
    digitalWrite(PINO_SDA, HIGH);
    delayMicroseconds(5);
  }

  bool responde() {
    Wire.beginTransmission(ENDERECO_TELA);
    return Wire.endTransmission() == 0;
  }
};
