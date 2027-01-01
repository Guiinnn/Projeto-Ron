// Um Wi-Fi de mentira para o compilador rodar o rede.h de verdade, sem placa.
// Começar uma busca com o rádio ainda ocupado pela anterior falha.
// Imita só o que o rede.h usa: buscar leva 2 segundos, entrar leva 3, e não dá para buscar no meio de uma tentativa.
#pragma once
#include <stddef.h>
#include <stdint.h>

struct String {
  char d[240] = {};
  size_t n = 0;
  constexpr String(const char *t = "") { while (*t) por(*t++); }
  constexpr explicit String(char c) { por(c); }
  constexpr explicit String(size_t v) { por('0' + v % 10); }
  constexpr void por(char c) { if (n >= sizeof(d) - 1) throw "texto grande demais"; d[n++] = c; }
  constexpr const char *c_str() const { return d; }
  constexpr size_t length() const { return n; }
  constexpr bool isEmpty() const { return n == 0; }
  constexpr String toString() const { return *this; }
  constexpr String &operator+=(char c) { por(c); return *this; }
  constexpr String operator+(const String &o) const { String r = *this; for (size_t i = 0; i < o.n; i++) r.por(o.d[i]); return r; }
  constexpr bool operator==(const String &o) const { if (n != o.n) return false; for (size_t i = 0; i < n; i++) if (d[i] != o.d[i]) return false; return true; }
  constexpr bool tem(const char *t) const { for (size_t i = 0; i < n; i++) { size_t j = 0; while (t[j] && d[i + j] == t[j]) j++; if (!t[j]) return true; } return false; }
};
constexpr String operator+(const char *a, const String &b) { return String(a) + b; }

enum { WIFI_AUTH_OPEN, WIFI_AUTH_WPA2_PSK };
enum { WL_DISCONNECTED, WL_CONNECTED, WIFI_STA, WIFI_AP_STA, WIFI_SCAN_RUNNING = -1, WIFI_SCAN_FAILED = -2 };

struct Roteador { String nome, senha; int forca = -50; bool ligado = true, escondido = false; };

struct Mundo {
  uint32_t agora = 0, buscaEm = 0, entraEm = 0;
  Roteador ar[20];
  String memoriaChave[24], memoriaValor[24], alvo, senhaAlvo;
  bool radioRuim = false, buscando = false, buscaFalhou = false, entrando = false, conectado = false, propria = false;
  int clientes = 0;

  constexpr int roteador(const String &nome) const { for (int i = 0; i < 20; i++) if (ar[i].ligado && !nome.isEmpty() && ar[i].nome == nome) return i; return -1; }
  constexpr void andar(uint32_t ms) {
    agora += ms;
    const int r = roteador(alvo);
    if (entrando && agora >= entraEm) { entrando = false; conectado = r >= 0 && ar[r].senha == senhaAlvo; }
    if (conectado && r < 0) conectado = false;
  }

  // O que no programa se chama WiFi
  constexpr void persistent(bool) {}
  constexpr void mode(int) {}
  constexpr void setHostname(const char *) {}
  constexpr void setAutoReconnect(bool) {}
  constexpr int status() const { return conectado ? WL_CONNECTED : WL_DISCONNECTED; }
  constexpr String SSID() const { return conectado ? alvo : String(); }
  constexpr String SSID(int i) const { return ar[i].ligado && !ar[i].escondido ? ar[i].nome : String(); }
  constexpr int encryptionType(int i) const { return ar[i].senha.isEmpty() ? WIFI_AUTH_OPEN : WIFI_AUTH_WPA2_PSK; }
  constexpr int RSSI(int i) const { return ar[i].forca; }
  constexpr String localIP() const { return "192.168.0.20"; }
  constexpr void scanDelete() { buscando = false; }
  constexpr void scanNetworks(bool) { buscaFalhou = radioRuim || entrando || agora < buscaEm; buscando = true; buscaEm = agora + 2000; }
  constexpr int scanComplete() const { return !buscando || buscaFalhou ? WIFI_SCAN_FAILED : agora < buscaEm ? WIFI_SCAN_RUNNING : 20; }
  constexpr void disconnect() { entrando = conectado = false; }
  constexpr void begin(const char *nome, const char *senha) { alvo = nome; senhaAlvo = senha ? senha : ""; conectado = false; entrando = true; entraEm = agora + 3000; }
  constexpr bool softAP(const char *, const char *, int, int, int) { return propria = true; }
  constexpr void softAPdisconnect(bool) { propria = false; }
  constexpr int softAPgetStationNum() const { return clientes; }
  // MDNS e Serial
  constexpr bool begin(const char *) { return true; }
  constexpr void println(const String &) {}
  template <class... T> constexpr void printf(T...) {}
};

struct Preferences {
  Mundo *m;
  constexpr explicit Preferences(Mundo *mundo) : m(mundo) {}
  constexpr int lugar(const String &c) const { for (int i = 0; i < 24; i++) if (m->memoriaChave[i] == c || m->memoriaChave[i].isEmpty()) return i; throw "memoria cheia"; }
  constexpr bool begin(const char *, bool) { return true; }
  constexpr void end() {}
  constexpr size_t putString(const char *c, const String &v) { const int i = lugar(c); m->memoriaChave[i] = c; m->memoriaValor[i] = v; return v.length(); }
  constexpr String getString(const char *c, const char *padrao) const { const int i = lugar(c); return m->memoriaChave[i].isEmpty() ? String(padrao) : m->memoriaValor[i]; }
};
constexpr uint32_t esp_random() { return 4; }
