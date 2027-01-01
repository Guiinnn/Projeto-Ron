// Senha do site e quem já entrou. A senha nunca é guardada: só uma conta feita com ela, que não dá para desfazer.
#pragma once
#include <Preferences.h>
#include <esp_random.h>
#include <mbedtls/pkcs5.h>
#include <mbedtls/sha256.h>
#include "regras.h"

class Acesso {
 public:
  void iniciar() {
    Preferences p;
    if (!p.begin("acesso", false)) { Serial.println("ERRO: não consegui ler a senha do site."); falhou_ = true; return; }
    temSenha_ = p.getBytes("sal", sal_, sizeof(sal_)) == sizeof(sal_) && p.getBytes("conta", conta_, sizeof(conta_)) == sizeof(conta_);
    if (temSenha_ && p.getBytes("chaves", chaves_, sizeof(chaves_)) != sizeof(chaves_)) memset(chaves_, 0, sizeof(chaves_));
    p.end();
  }
  bool falhou() const { return falhou_; }  // sem ler a memória, não dá para saber se há senha: ninguém cria nem entra
  bool temSenha() const { return temSenha_; }
  uint32_t espera() const { return tentativas_.espera(millis()); }

  bool confere(const char *senha) {
    uint8_t conta[32];
    if (falhou_ || !temSenha_ || espera() || !senhaDoSiteValida(senha) || !calcular(senha, sal_, conta) || !iguaisSemPressa(conta, conta_, 32)) {
      if (!espera()) tentativas_.errou(millis());
      return false;
    }
    tentativas_.acertou();
    return true;
  }

  // Trocar a senha derruba todos os celulares que estavam dentro.
  bool criar(const char *senha) {
    uint8_t sal[16], conta[32];
    esp_fill_random(sal, sizeof(sal));
    if (falhou_ || !senhaDoSiteValida(senha) || !calcular(senha, sal, conta)) return false;
    Preferences p;
    uint8_t vazias[sizeof(chaves_)] = {};
    const bool certo = p.begin("acesso", false) && p.putBytes("chaves", vazias, sizeof(vazias)) == sizeof(vazias)
      && p.putBytes("sal", sal, sizeof(sal)) == sizeof(sal) && p.putBytes("conta", conta, sizeof(conta)) == sizeof(conta);
    p.end();
    if (!certo) { Serial.println("ERRO: não consegui guardar a senha do site."); return false; }
    memcpy(sal_, sal, sizeof(sal));
    memcpy(conta_, conta, sizeof(conta));
    memset(chaves_, 0, sizeof(chaves_));
    temSenha_ = true;
    tentativas_.acertou();
    return true;
  }

  bool apagar() {
    Preferences p;
    const bool certo = p.begin("acesso", false) && p.clear();
    p.end();
    if (!certo) { Serial.println("ERRO: não consegui apagar a senha do site."); return false; }
    temSenha_ = false;
    memset(chaves_, 0, sizeof(chaves_));
    return true;
  }

  // A chave que o celular guarda para não pedir a senha toda vez. Ficam as 4 mais novas.
  String novaChave() {
    uint8_t chave[24];
    esp_fill_random(chave, sizeof(chave));
    String texto;
    for (const uint8_t b : chave) { char par[3]; snprintf(par, sizeof(par), "%02x", b); texto += par; }
    memmove(chaves_[1], chaves_[0], sizeof(chaves_) - 32);
    resumir(texto, chaves_[0]);
    Preferences p;
    if (!p.begin("acesso", false) || p.putBytes("chaves", chaves_, sizeof(chaves_)) != sizeof(chaves_)) Serial.println("ERRO: não consegui guardar a entrada. Será preciso entrar de novo ao religar.");
    p.end();
    return texto;
  }
  bool chaveBoa(const String &texto) const {
    if (falhou_ || !temSenha_ || texto.length() != 48) return false;
    uint8_t resumo[32];
    resumir(texto, resumo);
    bool boa = false;
    for (const auto &c : chaves_) boa |= iguaisSemPressa(resumo, c, 32);
    return boa;
  }

 private:
  uint8_t sal_[16] = {}, conta_[32] = {}, chaves_[4][32] = {};
  bool temSenha_ = false, falhou_ = false;
  Tentativas tentativas_;

  static bool calcular(const char *senha, const uint8_t *sal, uint8_t *saida) {
    return mbedtls_pkcs5_pbkdf2_hmac_ext(MBEDTLS_MD_SHA256, (const uint8_t *)senha, strlen(senha), sal, 16, 10000, 32, saida) == 0;
  }
  static void resumir(const String &t, uint8_t *saida) { mbedtls_sha256((const uint8_t *)t.c_str(), t.length(), saida, 0); }
};
