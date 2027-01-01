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
