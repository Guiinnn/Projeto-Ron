// Wi-Fi: entra na rede conhecida mais forte; se não achar nenhuma, abre o Wi-Fi próprio do Ron.
// Roda na tarefa do site, longe da animação.
#pragma once
#include <ESPmDNS.h>
#include <Preferences.h>
#include <WiFi.h>
#include <esp_random.h>
#include "regras.h"

const size_t MAXIMO_DE_REDES = 6, MAXIMO_POR_PERTO = 12;
const char NOME_PROPRIO[] = "Ron";

struct RedePorPerto { String nome; int forca = 0; bool aberta = false; };

class Rede {
 public:
  void iniciar() {
    Preferences p;
    if (p.begin("redes", false)) {
      for (size_t i = 0; i < MAXIMO_DE_REDES; i++) { nomes_[i] = p.getString(chave('n', i).c_str(), ""); senhas_[i] = p.getString(chave('s', i).c_str(), ""); escondida_[i] = p.getString(chave('e', i).c_str(), "") == "1"; }
      senhaPropria_ = p.getString("propria", "");
    } else Serial.println("ERRO: não consegui ler as redes guardadas.");
    WiFi.persistent(false);  // as redes já ficam guardadas aqui
    WiFi.mode(WIFI_STA);
    WiFi.setHostname("ron");
    WiFi.setAutoReconnect(false);
    if (senhaPropria_.length() < 8) {  // com o rádio ligado, o sorteio é de verdade
      const char letras[] = "abcdefghjkmnpqrstuvwxyz23456789";  // sem as que se confundem na telinha
      senhaPropria_ = "";
      for (int i = 0; i < 10; i++) senhaPropria_ += letras[esp_random() % (sizeof(letras) - 1)];
      if (!p.putString("propria", senhaPropria_)) Serial.println("ERRO: não consegui guardar a senha do Wi-Fi próprio.");
    }
    p.end();
  }

  // soPropria: enquanto não houver senha do site, o Ron fica fora das outras redes e só abre a dele.
  void atualizar(bool soPropria) {
    const uint32_t agora = millis();
    if (soPropria) {
      querOlhar_ = olhando_ = false;
      if (fase_ != Fase::Parado) { WiFi.scanDelete(); WiFi.disconnect(); fase_ = Fase::Parado; }
      if (!propriaAberta_) abrirPropria();
      return;
    }
    if (olhando_) {
      const int achadas = WiFi.scanComplete();
      if (achadas != WIFI_SCAN_RUNNING) { anotar(achadas); WiFi.scanDelete(); }
    } else if (querOlhar_ && (fase_ == Fase::Dentro || fase_ == Fase::Descansando)) {
      olhando_ = true;
      comecarBusca();
    }
    const bool conectado = WiFi.status() == WL_CONNECTED;
    if (fase_ == Fase::Parado) {
      procurar();
    } else if (fase_ == Fase::Procurando) {
      const int achadas = WiFi.scanComplete();
      if (achadas != WIFI_SCAN_RUNNING) escolher(achadas);
    } else if (fase_ == Fase::Entrando) {
      if (conectado && WiFi.SSID() == nomes_[tentando_]) {
        fase_ = Fase::Dentro;
        entrouEm_ = agora;
        novidade_ = true;
        if (semVer_) marcarEscondida(tentando_);
        if (falhaDe_ < 0 || falhaDe_ == tentando_ || falhaLeve_) falha_ = "";
        pedida_ = -1;
        avisada_[0] = avisada_[tentando_ + 1] = false;
        escolha_.novaRodada();
        if (!MDNS.begin("ron")) Serial.println("ERRO: o nome ron.local não funcionou. Use o endereço em números.");
        Serial.printf("Wi-Fi: dentro da rede, endereço %s\n", WiFi.localIP().toString().c_str());
      } else if (agora - desde_ > 15000) {
        if (!semVer_) avisarFalha("Não consegui entrar na rede " + nomes_[tentando_] + ". Confira a senha dela ou chegue mais perto.", tentando_);
        else if (pedida_ == tentando_) avisarFalha("Não consegui entrar na rede " + nomes_[tentando_] + ", que não apareceu na busca. Confira o nome e a senha. Ela precisa ser de 2,4 GHz.", tentando_);
        else {  // normal fora de casa: a página conta, mas a telinha não incomoda
          const String motivo = "A rede escondida " + nomes_[tentando_] + " não respondeu. Pode estar longe ou ter mudado de senha.";
          Serial.println("AVISO: " + motivo);
          // Não cobre o motivo de outra rede, que é o que a pessoa precisa resolver.
          if (falha_.isEmpty() || falhaDe_ < 0 || falhaLeve_) { falha_ = motivo; falhaDe_ = tentando_; falhaLeve_ = true; }
        }
        WiFi.disconnect();
        escolha_.falhou(tentando_);
        if (pedida_ == tentando_) pedida_ = -1;
        procurar(pedida_);  // tenta a próxima conhecida
      }
    } else if (fase_ == Fase::Dentro) {
      if (!conectado) { Serial.println("AVISO: a rede caiu. Procurando de novo."); procurar(); }
      // Espera 1 minuto para quem acabou de cadastrar a rede ver o endereço novo.
      else if (propriaAberta_ && agora - entrouEm_ > 60000 && WiFi.softAPgetStationNum() == 0) fecharPropria();
    } else if (temGuardada() && agora - desde_ > (clientes() ? 120000u : 30000u)) {
      // Com um celular no Wi-Fi próprio, procura menos: cada busca pode cortar a conexão dele por um instante.
      procurar();
    }
  }

  void procurar(int pedida = -1) {
    pedida_ = pedida;
    if (fase_ == Fase::Entrando) WiFi.disconnect();  // no meio de uma tentativa, a placa não consegue buscar
    fase_ = Fase::Procurando;
    olhando_ = false;
    comecarBusca();
  }
  // Só atualiza a lista de redes por perto, sem sair da rede atual. No meio de uma tentativa, espera ela acabar.
  void olhar() { querOlhar_ = true; }

  // Devolve false se não couber ou não der para guardar.
  bool guardar(const String &nome, const String &senha) {
    int i = achar(nome);
    if (i < 0) i = achar("");
    if (i < 0 || !escrever(i, nome, senha)) return false;
    falha_ = "";
    avisada_[0] = avisada_[i + 1] = false;
    escolha_.novaRodada();
    procurar(i);
    return true;
  }
  bool esquecer(const String &nome) {
    const int i = achar(nome);
    if (i < 0 || !escrever(i, "", "")) return false;
    if (falhaDe_ == i) falha_ = "";
    if (pedida_ == i) pedida_ = -1;
    if (tentando_ == i && (fase_ == Fase::Dentro || fase_ == Fase::Entrando)) { WiFi.disconnect(); procurar(); }
    return true;
  }

  bool dentro() const { return fase_ == Fase::Dentro; }
  bool propriaAberta() const { return propriaAberta_; }
  bool temNovidade() { const bool n = novidade_; novidade_ = false; return n; }
  bool temFalhaNova() { const bool n = falhaNova_; falhaNova_ = false; return n; }
  const String &falha() const { return falha_; }
  bool tentando() const { return fase_ == Fase::Procurando || fase_ == Fase::Entrando; }
  bool procurando() const { return querOlhar_ || fase_ == Fase::Procurando; }
  bool buscaFalhou() const { return buscaFalhou_; }
  size_t quantasPorPerto() const { return quantasPorPerto_; }
  const RedePorPerto &porPerto(size_t i) const { return porPerto_[i]; }
  // Sem nenhuma ligação com outra rede, nem começando.
  bool foraDeOutraRede() const { return fase_ == Fase::Parado && WiFi.status() != WL_CONNECTED; }
  const String &senhaPropria() const { return senhaPropria_; }
  const String &nome(size_t i) const { return nomes_[i]; }
  size_t clientes() const { return propriaAberta_ ? WiFi.softAPgetStationNum() : 0; }

 private:
  enum class Fase : uint8_t { Parado, Procurando, Entrando, Dentro, Descansando };
  String nomes_[MAXIMO_DE_REDES], senhas_[MAXIMO_DE_REDES], senhaPropria_;
  Fase fase_ = Fase::Parado;
  Escolha<(int)MAXIMO_DE_REDES> escolha_;
  String falha_;
  RedePorPerto porPerto_[MAXIMO_POR_PERTO];
  size_t quantasPorPerto_ = 0;
  bool querOlhar_ = false, olhando_ = false, buscaFalhou_ = false;
  bool avisada_[MAXIMO_DE_REDES + 1] = {};
  bool propriaAberta_ = false, novidade_ = false, falhaNova_ = false;
  bool escondida_[MAXIMO_DE_REDES] = {};  // redes que não aparecem na busca, mas já funcionaram
  bool falhaLeve_ = false;  // rede escondida que não respondeu: perde o sentido ao entrar em qualquer rede
  bool semVer_ = false;  // a tentativa atual é de uma rede que não apareceu na busca
  int pedida_ = -1, tentando_ = -1, falhaDe_ = -1;
  uint32_t desde_ = 0, entrouEm_ = 0;

  static String chave(char tipo, size_t i) { return String(tipo) + String(i); }
  bool temGuardada() const { for (const String &n : nomes_) if (!n.isEmpty()) return true; return false; }
  int achar(const String &nome) const { for (size_t i = 0; i < MAXIMO_DE_REDES; i++) if (nomes_[i] == nome) return i; return -1; }
  void descansar() { fase_ = Fase::Descansando; desde_ = millis(); pedida_ = -1; if (!propriaAberta_) abrirPropria(); }

  bool escrever(int i, const String &nome, const String &senha) {
    Preferences p;
    // putString devolve 0 também para texto vazio; por isso a conferência é lendo de volta.
    bool certo = p.begin("redes", false);
    if (certo) {
      p.putString(chave('s', i).c_str(), senha);
      p.putString(chave('n', i).c_str(), nome);
      p.putString(chave('e', i).c_str(), "");
      certo = p.getString(chave('n', i).c_str(), "?") == nome && p.getString(chave('s', i).c_str(), "?") == senha;
    }
    p.end();
    if (!certo) { Serial.println("ERRO: não consegui guardar a rede."); return false; }
    nomes_[i] = nome;
    senhas_[i] = senha;
    escondida_[i] = false;
    return true;
  }
  // A marca só sai ao cadastrar de novo ou esquecer: aparecer uma vez na busca não prova que a rede deixou de ser escondida.
  void marcarEscondida(int i) {
    if (escondida_[i]) return;
    escondida_[i] = true;
    Preferences p;
    const bool certo = p.begin("redes", false) && p.putString(chave('e', i).c_str(), "1") > 0;
    p.end();
    if (!certo) Serial.println("ERRO: não consegui guardar que a rede é escondida.");
  }

  // qual: a rede que falhou, ou -1 se não foi culpa de uma delas. Cada rede vai uma vez só à telinha, até funcionar ou ser cadastrada de novo.
  void avisarFalha(const String &motivo, int qual) {
    if (!avisada_[qual + 1]) falhaNova_ = avisada_[qual + 1] = true;
    falha_ = motivo;
    falhaDe_ = qual;
    falhaLeve_ = false;
    Serial.println("AVISO: " + motivo);
  }

  // Uma busca que já está correndo serve: começar outra por cima dela falharia.
  void comecarBusca() {
    if (WiFi.scanComplete() == WIFI_SCAN_RUNNING) return;
    WiFi.scanDelete();
    WiFi.scanNetworks(true);
  }

  // Guarda as redes encontradas, para a página mostrar. Se não couberem todas, ficam as mais fortes.
  void anotar(int achadas) {
    querOlhar_ = olhando_ = false;
    buscaFalhou_ = achadas < 0;
    if (buscaFalhou_) { Serial.println("ERRO: a busca de redes falhou."); return; }
    quantasPorPerto_ = 0;
    for (int a = 0; a < achadas; a++) {
      const String nome = WiFi.SSID(a);
      const int forca = WiFi.RSSI(a);
      if (nome.isEmpty() || !utf8Certo(nome.c_str())) continue;
      size_t lugar = 0, fraca = 0;
      while (lugar < quantasPorPerto_ && !(porPerto_[lugar].nome == nome)) { if (porPerto_[lugar].forca < porPerto_[fraca].forca) fraca = lugar; lugar++; }
      const bool aberta = WiFi.encryptionType(a) == WIFI_AUTH_OPEN;
      if (lugar < quantasPorPerto_) {  // a mesma rede, em outro aparelho
        // Uma cópia sem senha não pode se passar pela rede verdadeira: basta um aparelho pedir senha.
        porPerto_[lugar].aberta = porPerto_[lugar].aberta && aberta;
        if (porPerto_[lugar].forca < forca) porPerto_[lugar].forca = forca;
        continue;
      }
      if (lugar < MAXIMO_POR_PERTO) quantasPorPerto_++;
      else if (porPerto_[fraca].forca < forca) lugar = fraca;
      else continue;
      porPerto_[lugar].nome = nome;
      porPerto_[lugar].forca = forca;
      porPerto_[lugar].aberta = aberta;
    }
  }

  void escolher(int achadas) {
    anotar(achadas);
    if (achadas < 0) avisarFalha("A busca de redes falhou. Vou tentar de novo.", -1);
    escolha_.comecarBusca();
    for (int a = 0; a < achadas; a++) if (!WiFi.SSID(a).isEmpty()) escolha_.vi(achar(WiFi.SSID(a)), WiFi.RSSI(a));
    WiFi.scanDelete();
    // Rede escondida não mostra o nome na busca: a recém-cadastrada e as que já funcionaram assim são tentadas às cegas, por último.
    bool vistas[MAXIMO_DE_REDES] = {};
    for (size_t i = 0; i < MAXIMO_DE_REDES; i++) {
      vistas[i] = escolha_.vista(i);
      if (!vistas[i] && !nomes_[i].isEmpty() && (escondida_[i] || (int)i == pedida_)) escolha_.vi(i, -200);
    }
    tentando_ = escolha_.melhor(pedida_);
    semVer_ = tentando_ >= 0 && !vistas[tentando_];
    if (tentando_ < 0) { Serial.printf("Wi-Fi: busca terminada (%d), nenhuma rede guardada para tentar.\n", achadas); escolha_.novaRodada(); descansar(); return; }
    WiFi.disconnect();
    WiFi.begin(nomes_[tentando_].c_str(), senhas_[tentando_].isEmpty() ? nullptr : senhas_[tentando_].c_str());
    fase_ = Fase::Entrando;
    desde_ = millis();
  }

  void abrirPropria() {
    WiFi.mode(WIFI_AP_STA);
    propriaAberta_ = WiFi.softAP(NOME_PROPRIO, senhaPropria_.c_str(), 1, 0, 2);
    Serial.println(propriaAberta_ ? "Wi-Fi: rede própria aberta." : "ERRO: não consegui abrir o Wi-Fi próprio.");
    if (propriaAberta_ && !dentro()) MDNS.begin("ron");
  }
  void fecharPropria() {
    WiFi.softAPdisconnect(true);
    WiFi.mode(WIFI_STA);
    propriaAberta_ = false;
    Serial.println("Wi-Fi: rede própria fechada.");
  }
};
