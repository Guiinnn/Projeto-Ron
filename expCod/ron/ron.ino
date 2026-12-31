// Ron, V.0.2. O loop() nunca espera: cada volta faz só o que já está na hora, para sobrar tempo ao site.
// Por enquanto os comandos chegam pelo cabo, uma linha por vez, como "expressao feliz" ou "brilho 50".
#include "comportamento.h"
#include "memoria.h"
#include "tela.h"
#include "temaSemBoca.h"
#include "temaComBoca.h"

// Na mesma ordem de NOMES_TEMAS.
const Tema *const temas[] = {&temaSemBoca, &temaComBoca};
const size_t TOTAL_TEMAS = sizeof(temas) / sizeof(temas[0]);
static_assert(TOTAL_TEMAS == sizeof(NOMES_TEMAS) / sizeof(NOMES_TEMAS[0]), "cada tema precisa de um nome");

const int PINO_LED = 2;
const uint32_t NENHUM = UINT32_MAX;

Tela tela;
Comportamento ron{Ajustes(), 0};
bool temaBom[TOTAL_TEMAS];
uint32_t ultimoQuadro = NENHUM, configuradaEm = 0;
uint32_t quadrosMostrados = 0, inicioDaMedida = 0;

bool executar(const char *nome, const char *valor) {
  const Ajustes antes = ron.ajustes();
  if (!ron.comando(nome, valor, millis())) return false;
  const Ajustes &a = ron.ajustes();
  if (memcmp(&antes, &a, sizeof(a)) != 0) guardarAjustes(antes, a);
  return true;
}

void mostrarRosto() {
  const uint32_t agora = millis();
  ron.atualizar(agora);
  const Modo modo = ron.modo();
  const size_t numero = ron.ajustes().tema;
  tela.ajustar(ron.ajustes().brilho, modo != Modo::Apagado);
  // O LED pisca enquanto houver algo errado que a tela não consiga mostrar.
  digitalWrite(PINO_LED, (!tela.pronta() || !temaBom[numero]) && (agora / 250) % 2);
  if (!tela.pronta()) {
    tela.conectar();
    ultimoQuadro = NENHUM;
    return;
  }
  if (modo == Modo::Apagado || !temaBom[numero]) return;

  const Tema &t = *temas[numero];
  const uint32_t quadro = quadroNoInstante(t.animacoes[(size_t)ron.animacao()], ron.passaram(agora));
  static size_t temaMostrado = TOTAL_TEMAS;
  if (quadro == ultimoQuadro && numero == temaMostrado) return;
  // Se um fio frouxo cortou a energia por um instante, a tela volta em até 5 segundos.
  if (agora - configuradaEm >= 5000) {
    configuradaEm = agora;
    tela.configurar();
  }
  if (!descompactar(t, quadro, tela.imagem())) {
    temaBom[numero] = false;
    Serial.printf("ERRO: dados corrompidos no tema \"%s\". Grave o programa de novo.\n", t.nome);
    return;
  }
  tela.mostrar();
  ultimoQuadro = quadro;
  temaMostrado = numero;
  quadrosMostrados++;
}

void medir() {
  const uint32_t passou = millis() - inicioDaMedida;
  if (passou < 10000) return;
  Serial.printf("%s: %.1f quadros por segundo, %u bytes de RAM livres\n", NOMES_MODOS[(size_t)ron.modo()],
                quadrosMostrados * 1000.0f / passou, (unsigned)ESP.getFreeHeap());
  quadrosMostrados = 0;
  inicioDaMedida = millis();
}

void lerCabo() {
  static char linha[48];
  static size_t tamanho = 0;
  while (Serial.available()) {
    const char c = Serial.read();
    if (c != '\n' && c != '\r') {
      if (tamanho < sizeof(linha)) linha[tamanho++] = c;  // cheia quer dizer comprida demais, recusada abaixo
      continue;
    }
    if (tamanho == 0) continue;
    const bool cabe = tamanho < sizeof(linha);
    linha[cabe ? tamanho : 0] = '\0';
    tamanho = 0;
    char *valor = strchr(linha, ' ');
    if (valor) *valor++ = '\0';
    Serial.println(cabe && executar(linha, valor ? valor : "") ? "Certo." : "Comando desconhecido ou valor fora do permitido.");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PINO_LED, OUTPUT);
  Serial.println("\nRon V.0.2");
  for (size_t i = 0; i < TOTAL_TEMAS; i++) {
    temaBom[i] = dadosIntegros(*temas[i]);
    if (!temaBom[i]) Serial.printf("ERRO: dados corrompidos no tema \"%s\". Grave o programa de novo.\n", temas[i]->nome);
  }
  tela.iniciar();
  ron = Comportamento(lerAjustes(), millis());
  inicioDaMedida = millis();
}

void loop() {
  lerCabo();
  mostrarRosto();
  medir();
  delay(1);  // dá a vez às outras tarefas da placa, como o Wi-Fi
}
