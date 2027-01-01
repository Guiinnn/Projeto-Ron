// Regras de acesso e de texto que não dependem da placa. Os testes as usam no computador.
#pragma once
#include <stddef.h>
#include <stdint.h>

constexpr size_t tamanhoAte(const char *t, size_t maximo) {
  size_t n = 0;
  while (n <= maximo && t[n]) n++;
  return n;
}
constexpr bool senhaDoSiteValida(const char *s) { const size_t n = tamanhoAte(s, 64); return n >= 8 && n <= 64; }
constexpr bool nomeDeRedeValido(const char *s) { const size_t n = tamanhoAte(s, 32); return n >= 1 && n <= 32; }
// Vazia é rede aberta; fora isso, o Wi-Fi exige de 8 a 63 letras.
constexpr bool senhaDeRedeValida(const char *s) { const size_t n = tamanhoAte(s, 63); return n == 0 || (n >= 8 && n <= 63); }

// Um nome fora do padrão UTF-8 chegaria trocado à página, e cadastrá-lo não funcionaria.
constexpr bool utf8Certo(const char *t) {
  while (*t) {
    const uint8_t c = t[0], d = t[1];
    const int seguem = c < 0x80 ? 0 : c >= 0xC2 && c <= 0xDF ? 1 : c >= 0xE0 && c <= 0xEF ? 2 : c >= 0xF0 && c <= 0xF4 ? 3 : -1;
    if (seguem < 0 || (c == 0xE0 && d < 0xA0) || (c == 0xED && d > 0x9F) || (c == 0xF0 && d < 0x90) || (c == 0xF4 && d > 0x8F)) return false;
    for (int i = 1; i <= seguem; i++) if (((uint8_t)t[i] & 0xC0) != 0x80) return false;
    t += seguem + 1;
  }
  return true;
}

// Compara sem parar na primeira diferença, para o tempo de resposta não revelar nada.
constexpr bool iguaisSemPressa(const uint8_t *a, const uint8_t *b, size_t n) {
  uint8_t diferenca = 0;
  for (size_t i = 0; i < n; i++) diferenca |= a[i] ^ b[i];
  return diferenca == 0;
}

// Depois de 5 senhas erradas, cada novo erro dobra a espera: 30 s, 1 min, 2 min... até 16 min.
class Tentativas {
 public:
  constexpr uint32_t espera(uint32_t agora) const {
    const uint32_t passou = agora - ultimoErro_;
    return bloqueio_ > passou ? bloqueio_ - passou : 0;
  }
  constexpr void errou(uint32_t agora) {
    if (erros_ < 10) erros_++;
    ultimoErro_ = agora;
    bloqueio_ = erros_ < 5 ? 0 : 30000u << (erros_ - 5);
  }
  constexpr void acertou() { erros_ = 0; bloqueio_ = 0; }
 private:
  uint32_t erros_ = 0, ultimoErro_ = 0, bloqueio_ = 0;
};

// A primeira senha só pode nascer pelo Wi-Fi próprio, cuja senha aparece na telinha. Conferir só o endereço
// não basta: pela rede da casa também dá para alcançar o endereço do Wi-Fi próprio. Por isso, o Ron precisa estar fora dela.
constexpr bool podeCriarSenha(bool memoriaFalhou, bool temSenha, bool propriaAberta, bool foraDeOutraRede, bool peloEnderecoProprio) {
  return !memoriaFalhou && !temSenha && propriaAberta && foraDeOutraRede && peloEnderecoProprio;
}

// Qual rede conhecida tentar: a recém-cadastrada primeiro, depois a mais forte, pulando as que já falharam nesta rodada.
template <int N>
class Escolha {
 public:
  constexpr void comecarBusca() { for (int &f : forca_) f = NAO_VISTA; }
  constexpr void vi(int i, int forca) { if (i >= 0 && i < N && forca > forca_[i]) forca_[i] = forca; }
  constexpr bool vista(int i) const { return forca_[i] != NAO_VISTA; }
  constexpr void falhou(int i) { falhou_[i] = true; }
  constexpr void esquecerFalha(int i) { falhou_[i] = false; }
  constexpr void novaRodada() { for (bool &f : falhou_) f = false; }
  constexpr int melhor(int pedida) const {
    if (pedida >= 0 && vista(pedida) && !falhou_[pedida]) return pedida;
    int m = -1;
    for (int i = 0; i < N; i++) if (vista(i) && !falhou_[i] && (m < 0 || forca_[i] > forca_[m])) m = i;
    return m;
  }
 private:
  static constexpr int NAO_VISTA = -1000;
  int forca_[N] = {};
  bool falhou_[N] = {};
};
