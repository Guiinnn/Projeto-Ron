// Olhos do Ron: toca a sequência completa de cada tema, um depois do outro, sem parar.
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "temaSemBoca.h"
#include "temaComBoca.h"

// Um tema novo entra com o #include do arquivo e uma linha aqui.
const Tema *const temas[] = {
  &temaSemBoca,
  &temaComBoca,
};
const size_t TOTAL_TEMAS = sizeof(temas) / sizeof(temas[0]);

const int PINO_SDA = 21;
const int PINO_SCL = 22;
const int PINO_LED = 2;
const uint8_t ENDERECO_TELA = 0x3C;
const size_t TAMANHO_TELA = 128 * 64 / 8;
const uint32_t VELOCIDADE_I2C = 400000;

// A velocidade vai duas vezes porque, por padrão, a biblioteca volta a 100 kHz depois de cada envio.
Adafruit_SSD1306 display(128, 64, &Wire, -1, VELOCIDADE_I2C, VELOCIDADE_I2C);

bool temaBom[TOTAL_TEMAS];
size_t temasBons = 0;
size_t temaAtual = 0;
uint32_t proximoQuadro = 0;  // em micros()

void piscarLed() {
  digitalWrite(PINO_LED, (millis() / 250) % 2);
}

uint32_t somarCrc(uint32_t crc, const void *inicio, size_t tamanho) {
  const uint8_t *p = (const uint8_t *)inicio;
  crc = ~crc;
  while (tamanho--) {
    crc ^= *p++;
    for (int i = 0; i < 8; i++) crc = (crc >> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
  }
  return ~crc;
}

bool dadosIntegros(const Tema &t) {
  uint32_t crc = somarCrc(0, t.indice, t.totalQuadros * sizeof(t.indice[0]));
  crc = somarCrc(crc, t.posicoes, (t.totalImagens + 1) * sizeof(t.posicoes[0]));
  crc = somarCrc(crc, t.dados, t.tamanhoDados);
  return crc == t.crc;
}

// Escreve a imagem do quadro em destino. Recusa dados que não preencham a tela exata.
bool descompactar(const Tema &t, uint32_t quadro, uint8_t *destino) {
  const uint32_t imagem = t.indice[quadro];
  if (imagem >= t.totalImagens) return false;
  const uint32_t fim = t.posicoes[imagem + 1];
  if (fim > t.tamanhoDados) return false;
  size_t escritos = 0;
  for (uint32_t i = t.posicoes[imagem]; i + 1 < fim; i += 2) {
    const size_t n = t.dados[i];
    if (n > TAMANHO_TELA - escritos) return false;
    memset(destino + escritos, t.dados[i + 1], n);
    escritos += n;
  }
  return escritos == TAMANHO_TELA;
}

// display.begin() e display.display() não avisam se a tela sumiu; por isso perguntamos ao endereço.
bool telaResponde() {
  Wire.beginTransmission(ENDERECO_TELA);
  return Wire.endTransmission() == 0;
}

void esperarUmSegundoPiscando() {
  for (const uint32_t inicio = millis(); millis() - inicio < 1000; delay(10)) piscarLed();
}

// Só volta quando a tela estiver pronta.
void conectarTela() {
  while (true) {
    if (!telaResponde()) {
      Serial.println("ERRO: a tela não respondeu. Confira os fios e o endereço (0x3C ou 0x3D).");
    } else if (!display.begin(SSD1306_SWITCHCAPVCC, ENDERECO_TELA, false, false)) {
      // O último false evita que a biblioteca inicie o Wire de novo.
      Serial.println("ERRO: faltou memória para a tela.");
    } else {
      break;
    }
    esperarUmSegundoPiscando();
  }
  display.clearDisplay();  // tira o logotipo que a biblioteca deixa pronto
  display.display();
  digitalWrite(PINO_LED, LOW);
  proximoQuadro = micros();
  Serial.println("Tela pronta.");
}

// Os mesmos valores de display.begin(), para o caso de a tela ter perdido a energia por um instante.
// begin() não serve aqui: ele desliga a tela antes de configurar, e os olhos piscariam.
// Fica de fora também o comando que para a rolagem, que o Ron não usa.
void reenviarConfiguracao() {
  static const uint8_t comandos[] = {
    SSD1306_SETDISPLAYCLOCKDIV, 0x80,
    SSD1306_SETMULTIPLEX, 63,
    SSD1306_SETDISPLAYOFFSET, 0,
    SSD1306_SETSTARTLINE,
    SSD1306_CHARGEPUMP, 0x14,
    SSD1306_MEMORYMODE, 0x00,
    SSD1306_SEGREMAP | 0x01,
    SSD1306_COMSCANDEC,
    SSD1306_SETCOMPINS, 0x12,
    SSD1306_SETCONTRAST, 0xCF,
    SSD1306_SETPRECHARGE, 0xF1,
    SSD1306_SETVCOMDETECT, 0x40,
    SSD1306_DISPLAYALLON_RESUME,
    SSD1306_NORMALDISPLAY,
    SSD1306_DISPLAYON,
  };
  Wire.beginTransmission(ENDERECO_TELA);
  Wire.write((uint8_t)0x00);  // avisa que o que vem a seguir são comandos
  Wire.write(comandos, sizeof(comandos));
  if (Wire.endTransmission() != 0) Serial.println("AVISO: a tela não recebeu a configuração.");
}

void avisarCorrompido(const Tema &t) {
  Serial.printf("ERRO: dados corrompidos no tema \"%s\". Grave o programa de novo.\n", t.nome);
}

void esperarProximoQuadro(uint32_t intervalo) {
  proximoQuadro += intervalo;
  // Se atrasou, recomeça a contagem daqui: correr atrás do tempo perdido aceleraria os olhos.
  if ((int32_t)(proximoQuadro - micros()) < 0) proximoQuadro = micros();
  while ((int32_t)(proximoQuadro - micros()) > 0) {
    if (temasBons < TOTAL_TEMAS) piscarLed();
    delay(1);
  }
}

// Toca a sequência inteira. Para no meio se a tela sumir ou os dados falharem.
// Devolve false se a tela sumiu e voltou: o mesmo tema deve recomeçar.
bool tocar(size_t numero) {
  const Tema &t = *temas[numero];
  const uint32_t inicio = micros();
  reenviarConfiguracao();
  for (uint32_t i = 0; i < t.totalQuadros; i++) {
    if (!descompactar(t, i, display.getBuffer())) {
      temaBom[numero] = false;
      temasBons--;
      return true;
    }
    if (!telaResponde()) {
      Serial.println("AVISO: a tela sumiu. Reconectando.");
      conectarTela();
      return false;
    }
    display.display();
    esperarProximoQuadro(1000000 / t.quadrosPorSegundo);
  }
  Serial.printf("Tema \"%s\": %.1f quadros por segundo\n", t.nome, t.totalQuadros * 1e6f / (micros() - inicio));
  return true;
}

void setup() {
  Serial.begin(115200);
  pinMode(PINO_LED, OUTPUT);
  Serial.println("\nRon - olhos animados");
  for (size_t i = 0; i < TOTAL_TEMAS; i++) {
    const Tema &t = *temas[i];
    temaBom[i] = dadosIntegros(t);
    if (!temaBom[i]) {
      avisarCorrompido(t);
      continue;
    }
    temasBons++;
    Serial.printf("Tema \"%s\" carregado: %u quadros, %u bytes\n", t.nome, (unsigned)t.totalQuadros, (unsigned)t.tamanhoDados);
  }
  if (!Wire.begin(PINO_SDA, PINO_SCL)) Serial.println("ERRO: a comunicação com a tela (I2C) não iniciou.");
  conectarTela();
}

void loop() {
  if (temaBom[temaAtual] && !tocar(temaAtual)) return;
  if (!temaBom[temaAtual]) avisarCorrompido(*temas[temaAtual]);
  if (temasBons == 0) esperarUmSegundoPiscando();
  temaAtual = (temaAtual + 1) % TOTAL_TEMAS;
}
