// A página e os comandos do Ron. Tudo que mexe nele exige a chave que o celular recebe ao entrar com a senha.
#pragma once
#include <WebServer.h>
#include "acesso.h"
#include "pagina.h"
#include "rede.h"

// O que o site precisa do resto do programa; quem cuida do rosto fornece.
struct PontesDoSite {
  String (*estado)();
  bool (*comando)(const char *nome, const char *valor);
};

class Site {
 public:
  Site(Acesso &a, Rede &r, PontesDoSite p) : acesso_(a), rede_(r), pontes_(p) {}

  void iniciar() {
    static const char *cabecalhos[] = {"X-Ron-Chave", "X-Ron-Pagina"};
    web_.collectHeaders(cabecalhos, 2);
    web_.on("/", HTTP_GET, [this] {
      web_.sendHeader("Content-Encoding", "gzip");
      web_.sendHeader("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
      comuns();
      web_.send_P(200, "text/html; charset=utf-8", (const char *)PAGINA, sizeof(PAGINA));
    });
    web_.on("/api/situacao", HTTP_GET, [this] { if (aqui()) enviar(200, String("{\"temSenha\":") + sim(acesso_.temSenha()) + ",\"podeCriar\":" + sim(podeCriar()) + "}"); });
    web_.on("/api/entrar", HTTP_POST, [this] { if (aqui()) entrar(); });
    web_.on("/api/senha", HTTP_POST, [this] { if (aqui()) senha(); });
    web_.on("/api/estado", HTTP_GET, [this] { if (autorizado()) enviar(200, pontes_.estado()); });
    web_.on("/api/comando", HTTP_POST, [this] {
      if (!autorizado()) return;
      if (pontes_.comando(web_.arg("nome").c_str(), web_.arg("valor").c_str())) enviar(200, pontes_.estado());
      else erro(400, "O Ron não aceitou esse comando.");
    });
    web_.on("/api/redes", HTTP_GET, [this] { if (autorizado()) enviar(200, redes()); });
    web_.on("/api/redes", HTTP_POST, [this] {
      if (!autorizado()) return;
      const String nome = web_.arg("nome"), senha = web_.arg("senha");
      if (!nomeDeRedeValido(nome.c_str()) || !senhaDeRedeValida(senha.c_str())) erro(400, "Confira o nome da rede e a senha, que tem de 8 a 63 letras.");
      else if (!rede_.guardar(nome, senha)) erro(500, "Não consegui guardar. Cabem 6 redes: esqueça uma e tente de novo.");
      else {
        ultimoCadastro_ = web_.arg("pedido").substring(0, 32);
        enviar(200, redes());
      }
    });
    web_.on("/api/procurar", HTTP_POST, [this] {
      if (!autorizado()) return;
      rede_.olhar();
      enviar(200, redes());
    });
    web_.on("/api/esquecer", HTTP_POST, [this] {
      if (!autorizado()) return;
      const String nome = web_.arg("nome");
      if (!nome.isEmpty() && rede_.esquecer(nome)) enviar(200, redes());
      else erro(400, "Não consegui esquecer essa rede.");
    });
    web_.onNotFound([this] { erro(404, "Página não encontrada."); });
    web_.begin();
  }
  void atender() { web_.handleClient(); }

 private:
  WebServer web_{80};
  Acesso &acesso_;
  Rede &rede_;
  PontesDoSite pontes_;
  String ultimoCadastro_;  // o número que a página deu ao último cadastro: assim ela sabe se ele chegou

  static const char *sim(bool v) { return v ? "true" : "false"; }
  static String texto(const String &t) {
    String s = "\"";
    for (const char c : t) {
      if (c == '"' || c == '\\') { s += '\\'; s += c; }
      else if ((uint8_t)c < 32) { char u[7]; snprintf(u, sizeof(u), "\\u%04x", c); s += u; }
      else s += c;
    }
    return s + "\"";
  }
  void comuns() {
    web_.sendHeader("Cache-Control", "no-store");
    web_.sendHeader("X-Content-Type-Options", "nosniff");
    web_.sendHeader("Referrer-Policy", "no-referrer");
  }
  void enviar(int codigo, const String &json) { comuns(); web_.send(codigo, "application/json; charset=utf-8", json); }
  void erro(int codigo, const char *motivo) { enviar(codigo, String("{\"erro\":") + texto(motivo) + "}"); }

  // Recusa pedidos feitos por outro nome: impede que um site de fora se passe pela página do Ron.
  bool aqui() {
    // Um formulário de outro site não consegue mandar este cabeçalho.
    if (web_.header("X-Ron-Pagina") != "1") { erro(403, "Use a página do Ron."); return false; }
    String h = web_.hostHeader();
    const int porta = h.indexOf(':');
    if (porta >= 0) h = h.substring(0, porta);
    h.toLowerCase();
    if (h == "ron.local" || h == WiFi.localIP().toString() || h == WiFi.softAPIP().toString()) return true;
    erro(403, "Abra a página por ron.local ou pelo endereço em números.");
    return false;
  }
  bool autorizado() {
    if (!aqui()) return false;
    if (acesso_.chaveBoa(web_.header("X-Ron-Chave"))) return true;
    erro(401, "Entre com a senha do Ron.");
    return false;
  }
  bool podeCriar() { return podeCriarSenha(acesso_.falhou(), acesso_.temSenha(), rede_.propriaAberta(), rede_.foraDeOutraRede(), web_.client().localIP() == WiFi.softAPIP()); }

  bool liberado() {
    const uint32_t espera = acesso_.espera();
    if (!espera) return true;
    const String motivo = "Muitas senhas erradas. Espere " + String((espera + 999) / 1000) + " segundos.";
    erro(429, motivo.c_str());
    return false;
  }
  void darChave() { enviar(200, "{\"chave\":\"" + acesso_.novaChave() + "\"}"); }
  void entrar() {
    if (!liberado()) return;
    if (acesso_.confere(web_.arg("senha").c_str())) darChave();
    else erro(403, "Senha errada.");
  }
  void senha() {
    const String nova = web_.arg("nova");
    if (!senhaDoSiteValida(nova.c_str())) { erro(400, "A senha precisa ter de 8 a 64 letras."); return; }
    if (acesso_.temSenha()) {
      if (!autorizado() || !liberado()) return;
      if (!acesso_.confere(web_.arg("atual").c_str())) { erro(403, "A senha atual não confere."); return; }
    } else if (!podeCriar()) {
      erro(403, "Para criar a senha, entre no Wi-Fi que o Ron mostra na telinha.");
      return;
    }
    delay(1);  // cada conta da senha ocupa o processador; entre duas, dá a vez às outras tarefas
    if (acesso_.criar(nova.c_str())) darChave();
    else erro(500, "Não consegui guardar a senha.");
  }
  String redes() {
    String s = "{\"dentro\":" + (rede_.dentro() ? texto(WiFi.SSID()) : String("null")) + ",\"endereco\":" + (rede_.dentro() ? texto(WiFi.localIP().toString()) : String("null")) + ",\"tentando\":" + sim(rede_.tentando()) + ",\"falha\":" + texto(rede_.falha()) + ",\"guardadas\":[";
    bool primeira = true;
    for (size_t i = 0; i < MAXIMO_DE_REDES; i++) {
      if (rede_.nome(i).isEmpty()) continue;
      if (!primeira) s += ',';
      primeira = false;
      s += texto(rede_.nome(i));
    }
    s += String("],\"cadastro\":") + texto(ultimoCadastro_) + ",\"procurando\":" + sim(rede_.procurando()) + ",\"buscaFalhou\":" + sim(rede_.buscaFalhou()) + ",\"perto\":[";
    for (size_t i = 0; i < rede_.quantasPorPerto(); i++) {
      const RedePorPerto &r = rede_.porPerto(i);
      if (i) s += ',';
      s += "{\"nome\":" + texto(r.nome) + ",\"forca\":" + String(r.forca) + ",\"aberta\":" + sim(r.aberta) + "}";
    }
    return s + "]}";
  }
};
