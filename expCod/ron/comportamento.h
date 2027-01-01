// O que o Ron faz e quando: expressões, cochilo e sono. As regras são as mesmas de site/ron-simulado.js.
// Não depende da placa: quem chama informa o instante, em milissegundos. Os testes o usam no computador.
#pragma once
#include "tema.h"

enum class Modo : uint8_t { Normal, Expressao, Demonstracao, Cochilo, Dormindo, Apagado };

// O que continua valendo depois de desligar.
struct Ajustes {
  uint8_t tema = 0;
  uint8_t brilho = 80;           // 5 a 100
  uint8_t minutosAcordado = 5;   // 1 a 60
  uint8_t minutosCochilo = 1;    // 1 a 60
};

constexpr uint32_t DURA_EXPRESSAO = 10000, DURA_DEMONSTRACAO = 21000, APAGA_DEPOIS = 10000;
constexpr uint32_t MINUTO = 60000;
constexpr uint32_t SEM_FIM = UINT32_MAX;

constexpr bool igual(const char *a, const char *b) {
  while (*a && *a == *b) { a++; b++; }
  return *a == *b;
}

// Só aceita dígitos, sem sinal nem espaço. Devolve -1 se não for um número de até 3 dígitos.
constexpr int lerNumero(const char *texto) {
  int n = 0, digitos = 0;
  for (; *texto; texto++) {
    if (*texto < '0' || *texto > '9' || ++digitos > 3) return -1;
    n = n * 10 + (*texto - '0');
  }
  return digitos ? n : -1;
}

constexpr const char *NOMES_TEMAS[] = {"sem-boca", "com-boca"};
constexpr const char *NOMES_EXPRESSOES[] = {"normal", "piscar", "feliz", "bravo", "curioso", "triste"};  // na ordem de Animacao
constexpr const char *NOMES_MODOS[] = {"normal", "expressao", "demonstracao", "cochilo", "dormindo", "apagado"};  // na ordem de Modo

template <size_t N>
constexpr int procurar(const char *const (&nomes)[N], const char *texto) {
  for (size_t i = 0; i < N; i++) if (igual(nomes[i], texto)) return (int)i;
  return -1;
}

constexpr bool ajustesValidos(const Ajustes &a) {
  return a.tema < sizeof(NOMES_TEMAS) / sizeof(NOMES_TEMAS[0]) && a.brilho >= 5 && a.brilho <= 100
    && a.minutosAcordado >= 1 && a.minutosAcordado <= 60 && a.minutosCochilo >= 1 && a.minutosCochilo <= 60;
}

// Troca só o que estiver inválido pelo valor de fábrica, sem perder o resto.
constexpr Ajustes consertar(const Ajustes &lidos) {
  Ajustes certos, teste;
  teste.tema = lidos.tema;
  if (ajustesValidos(teste)) certos.tema = lidos.tema;
  teste = Ajustes(); teste.brilho = lidos.brilho;
  if (ajustesValidos(teste)) certos.brilho = lidos.brilho;
  teste = Ajustes(); teste.minutosAcordado = lidos.minutosAcordado;
  if (ajustesValidos(teste)) certos.minutosAcordado = lidos.minutosAcordado;
  teste = Ajustes(); teste.minutosCochilo = lidos.minutosCochilo;
  if (ajustesValidos(teste)) certos.minutosCochilo = lidos.minutosCochilo;
  return certos;
}

class Comportamento {
 public:
  constexpr Comportamento(const Ajustes &guardados, uint32_t agora) : ajustes_(guardados), ultimoComando_(agora) { ficarNormal(agora); }

  constexpr Modo modo() const { return modo_; }
  constexpr Animacao expressao() const { return expressao_; }
  constexpr const Ajustes &ajustes() const { return ajustes_; }
  constexpr uint32_t inicio() const { return inicio_; }
  constexpr uint32_t passaram(uint32_t agora) const { return agora - inicio_; }
  constexpr uint32_t faltam(uint32_t agora) const { return duracao_ == SEM_FIM ? SEM_FIM : duracao_ - passaram(agora); }

  constexpr Animacao animacao() const {
    if (dorme()) return Animacao::Sono;
    return modo_ == Modo::Demonstracao ? Animacao::Demonstracao : expressao_;
  }

  // Faz as mudanças que já deviam ter acontecido até agora. As contas são por diferença,
  // para continuarem certas quando o relógio da placa recomeça do zero, a cada 49 dias.
  constexpr void atualizar(uint32_t agora) {
    while (duracao_ != SEM_FIM && agora - inicio_ >= duracao_) {
      const uint32_t quando = inicio_ + duracao_;
      if (modo_ == Modo::Normal) {
        entrar(Modo::Cochilo, quando, ajustes_.minutosCochilo * MINUTO);
      } else if (modo_ == Modo::Dormindo) {
        entrar(Modo::Apagado, quando, SEM_FIM);
      } else {
        if (modo_ == Modo::Cochilo) ultimoComando_ = quando;  // acordou sozinho: a contagem recomeça
        ficarNormal(quando);
      }
    }
  }

  // Devolve false, sem mudar nada, se o comando ou o valor não existir.
  constexpr bool comando(const char *nome, const char *valor, uint32_t agora) {
    atualizar(agora);
    Ajustes novos = ajustes_;
    const bool dormia = dorme();
    if (igual(nome, "expressao")) {
      const int e = procurar(NOMES_EXPRESSOES, valor);
      if (e < 0) return false;
      if (e == 0) ficarNormal(agora);
      else entrar(Modo::Expressao, agora, DURA_EXPRESSAO, (Animacao)e);
    } else if (igual(nome, "demonstracao")) {
      entrar(Modo::Demonstracao, agora, DURA_DEMONSTRACAO);
    } else if (igual(nome, "dormir")) {
      entrar(Modo::Dormindo, agora, APAGA_DEPOIS);
      ultimoComando_ = agora;
      return true;
    } else if (!igual(nome, "acordar")) {
      const bool ehTema = igual(nome, "tema");
      const int v = ehTema ? procurar(NOMES_TEMAS, valor) : lerNumero(valor);
      if (v < 0 || v > 255) return false;
      if (ehTema) novos.tema = v;
      else if (igual(nome, "brilho")) novos.brilho = v;
      else if (igual(nome, "minutosAcordado")) novos.minutosAcordado = v;
      else if (igual(nome, "minutosCochilo")) novos.minutosCochilo = v;
      else return false;
      if (!ajustesValidos(novos)) return false;
      ajustes_ = novos;
    }
    ultimoComando_ = agora;
    // Qualquer comando acorda e recomeça a contagem do cochilo, sem interromper uma expressão.
    if (dormia && dorme()) ficarNormal(agora);
    else if (modo_ == Modo::Normal) duracao_ = agora - inicio_ + ajustes_.minutosAcordado * MINUTO;
    return true;
  }

 private:
  Ajustes ajustes_;
  Modo modo_ = Modo::Normal;
  Animacao expressao_ = Animacao::Normal;
  uint32_t inicio_ = 0, duracao_ = 0, ultimoComando_ = 0;

  constexpr bool dorme() const { return modo_ == Modo::Cochilo || modo_ == Modo::Dormindo || modo_ == Modo::Apagado; }
  constexpr void entrar(Modo novo, uint32_t quando, uint32_t duracao, Animacao rosto = Animacao::Normal) {
    modo_ = novo; expressao_ = rosto; inicio_ = quando; duracao_ = duracao;
  }
  constexpr void ficarNormal(uint32_t quando) {
    const uint32_t acordado = ajustes_.minutosAcordado * MINUTO, semComando = quando - ultimoComando_;
    entrar(Modo::Normal, quando, semComando < acordado ? acordado - semComando : 0);
  }
};
