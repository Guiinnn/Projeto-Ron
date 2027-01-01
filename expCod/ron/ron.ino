// Ron, V.0.2. O loop() nunca espera: cada volta faz só o que já está na hora, para sobrar tempo ao site.
// O site e o Wi-Fi rodam em outra tarefa. Os comandos também chegam pelo cabo, como "expressao feliz".
#include "comportamento.h"
#include "memoria.h"
#include "site.h"
#include "tela.h"
#include "temaSemBoca.h"
#include "temaComBoca.h"

// Na mesma ordem de NOMES_TEMAS.
const Tema *const temas[] = {&temaSemBoca, &temaComBoca};
const size_t TOTAL_TEMAS = sizeof(temas) / sizeof(temas[0]);
static_assert(TOTAL_TEMAS == sizeof(NOMES_TEMAS) / sizeof(NOMES_TEMAS[0]), "cada tema precisa de um nome");

const int PINO_LED = 2;
const int PINO_BOTAO = 0;  // o botão BOOT da placa
const uint32_t NENHUM = UINT32_MAX;

Tela tela;
Comportamento ron{Ajustes(), 0};
bool temaBom[TOTAL_TEMAS];
uint32_t ultimoQuadro = NENHUM, configuradaEm = 0;
uint32_t quadrosMostrados = 0, inicioDaMedida = 0;

// O site roda em outra tarefa: só mexe no Ron e no recado quem estiver com a vez.
SemaphoreHandle_t vez = xSemaphoreCreateMutex();
struct Vez {
  Vez() { xSemaphoreTake(vez, portMAX_DELAY); }
  ~Vez() { xSemaphoreGive(vez); }
};
struct Recado { char titulo[22], linhas[100]; uint32_t desde, dura; bool novo; };
Recado recado = {};

String estadoEmTexto() {
  Vez minha;
  const uint32_t agora = millis();
  ron.atualizar(agora);
  const Ajustes &a = ron.ajustes();
  const uint32_t faltam = ron.faltam(agora);
  char s[260];
  snprintf(s, sizeof(s), "{\"modo\":\"%s\",\"expressao\":\"%s\",\"tema\":\"%s\",\"brilho\":%u,\"minutosAcordado\":%u,\"minutosCochilo\":%u,\"passaram\":%.2f,\"faltam\":",
           NOMES_MODOS[(size_t)ron.modo()], NOMES_EXPRESSOES[(size_t)ron.expressao()], NOMES_TEMAS[a.tema], a.brilho, a.minutosAcordado, a.minutosCochilo, ron.passaram(agora) / 1000.0);
  return String(s) + (faltam == SEM_FIM ? String("null") : String(faltam / 1000.0, 2)) + "}";
}

bool executar(const char *nome, const char *valor) {
  Vez minha;
  const Ajustes antes = ron.ajustes();
  if (!ron.comando(nome, valor, millis())) return false;
  const Ajustes &a = ron.ajustes();
  if (memcmp(&antes, &a, sizeof(a)) != 0) guardarAjustes(a);
  return true;
}

Acesso acesso;
Rede rede;
Site site(acesso, rede, {estadoEmTexto, executar});

void avisarNaTela(const char *titulo, const String &linhas, uint32_t dura) {
  Vez minha;
  strlcpy(recado.titulo, titulo, sizeof(recado.titulo));
  strlcpy(recado.linhas, linhas.c_str(), sizeof(recado.linhas));
  recado.desde = millis();
  recado.dura = dura;
  recado.novo = true;
}
// Sem senha do site, o que interessa é o Wi-Fi próprio: só por ele dá para criá-la.
void avisarRede(uint32_t dura) {
  if (rede.dentro() && acesso.temSenha()) avisarNaTela("Site do Ron", "Abra no celular:\nron.local\nou\n" + WiFi.localIP().toString(), dura);
  else if (rede.propriaAberta()) avisarNaTela("Wi-Fi do Ron", String("Rede:  ") + NOME_PROPRIO + "\nSenha: " + rede.senhaPropria() + "\nDepois abra:\n" + WiFi.softAPIP().toString(), dura);
  else avisarNaTela("Wi-Fi do Ron", "Procurando rede...", 3000);
}

// Um toque mostra como achar o site. Por 10 segundos, apaga a senha do site, sem perder as redes.
// Roda no loop(), e não na tarefa do site: assim funciona mesmo se um aparelho na rede prender o site.
volatile bool pediuAviso = false;
void cuidarDoBotao() {
  static uint32_t desde = 0;
  static uint32_t religarEm = 0;
  static bool apertado = false, feito = false;
  if (religarEm && (int32_t)(millis() - religarEm) >= 0 && digitalRead(PINO_BOTAO) == HIGH) ESP.restart();  // solto: apertado ao ligar, este botão prende a placa no modo de gravação
  const bool agora = digitalRead(PINO_BOTAO) == LOW;
  if (agora && !apertado) { desde = millis(); feito = false; }
  if (agora && !feito && millis() - desde >= 10000) {
    feito = true;
    const bool certo = Acesso::apagar();
    avisarNaTela("Senha do site", certo ? "Apagada.\nSolte o botao para\neu religar." : "ERRO: nao consegui\napagar a senha.", 4000);
    if (certo) religarEm = millis() + 2000;
  }
  if (!agora && apertado && !feito && millis() - desde > 50) pediuAviso = true;
  apertado = agora;
}

// O recado automático não interrompe uma expressão nem acorda o Ron.
bool paradoAcordado() {
  Vez minha;
  return ron.modo() == Modo::Normal;
}

void tarefaDoSite(void *) {
  acesso.iniciar();
  rede.iniciar();
  site.iniciar();
  uint32_t ultimoAviso = 0;
  bool avisou = false;
  while (true) {
    rede.atualizar(!acesso.temSenha());
    site.atender();
    if (pediuAviso) { pediuAviso = false; avisarRede(15000); }
    // Com o Wi-Fi próprio aberto e ninguém nele, mostra a senha por 10 segundos a cada minuto.
    const bool esperando = rede.propriaAberta() && !(rede.dentro() && acesso.temSenha()) && rede.clientes() == 0;
    if (rede.temNovidade()) avisarRede(8000);
    else if (rede.temFalhaNova()) avisarNaTela("Wi-Fi", "Nao consegui entrar.\nVeja o motivo na aba\nWi-Fi do site.", 6000);
    else if (esperando && paradoAcordado() && (!avisou || millis() - ultimoAviso > 60000)) { avisou = true; ultimoAviso = millis(); avisarRede(10000); }
    delay(2);
  }
}

// Devolve true enquanto houver um recado no lugar do rosto. Ele acende a tela mesmo com o Ron dormindo.
bool mostrarRecado() {
  if (recado.dura == 0) return false;
  if (millis() - recado.desde >= recado.dura) { recado.dura = 0; ultimoQuadro = NENHUM; return false; }
  if (recado.novo) { recado.novo = false; tela.configurar(); tela.escrever(recado.titulo, recado.linhas); }
  return true;
}

void mostrarRosto() {
  Vez minha;
  const uint32_t agora = millis();
  ron.atualizar(agora);
  const Modo modo = ron.modo();
  const size_t numero = ron.ajustes().tema;
  tela.ajustar(ron.ajustes().brilho, modo != Modo::Apagado || recado.dura != 0);
  // O LED pisca enquanto houver algo errado que a tela não consiga mostrar.
  digitalWrite(PINO_LED, (!tela.pronta() || !temaBom[numero]) && (agora / 250) % 2);
  if (!tela.pronta()) {
    tela.conectar();
    ultimoQuadro = NENHUM;
    recado.novo = recado.dura != 0;
    return;
  }
  if (mostrarRecado()) return;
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
  pinMode(PINO_BOTAO, INPUT_PULLUP);
  // No outro núcleo do processador, para nunca atrasar os olhos.
  if (xTaskCreatePinnedToCore(tarefaDoSite, "site", 10240, nullptr, 1, nullptr, 0) != pdPASS) Serial.println("ERRO: faltou memória para o site. Os olhos continuam.");
  inicioDaMedida = millis();
}

void loop() {
  lerCabo();
  cuidarDoBotao();
  mostrarRosto();
  medir();
  delay(1);  // dá a vez às outras tarefas da placa, como o Wi-Fi
}
