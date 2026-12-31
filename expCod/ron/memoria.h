// Guarda os ajustes na memória que não se apaga ao desligar.
#pragma once
#include "comportamento.h"

// Guarda: um Preferences ou, no teste, uma memória de mentira.
template <typename Guarda>
constexpr Ajustes lerDe(Guarda &p) {
  const Ajustes fabrica;
  Ajustes a;
  a.tema = p.getUChar("tema", fabrica.tema);
  a.brilho = p.getUChar("brilho", fabrica.brilho);
  a.minutosAcordado = p.getUChar("acordado", fabrica.minutosAcordado);
  a.minutosCochilo = p.getUChar("cochilo", fabrica.minutosCochilo);
  return a;
}

// Grava só o que está diferente na memória, que aguenta um número limitado de gravações.
// Comparar com o que está guardado, e não com o valor anterior, também conserta um valor inválido.
template <typename Guarda>
constexpr bool gravarEm(Guarda &p, const Ajustes &a) {
  const Ajustes g = lerDe(p);
  return (g.tema == a.tema || p.putUChar("tema", a.tema) == 1)
    && (g.brilho == a.brilho || p.putUChar("brilho", a.brilho) == 1)
    && (g.minutosAcordado == a.minutosAcordado || p.putUChar("acordado", a.minutosAcordado) == 1)
    && (g.minutosCochilo == a.minutosCochilo || p.putUChar("cochilo", a.minutosCochilo) == 1);
}

#ifdef ARDUINO
#include <Preferences.h>

inline void guardarAjustes(const Ajustes &a) {
  Preferences p;
  const bool certo = p.begin("ron", false) && gravarEm(p, a);
  p.end();
  if (!certo) Serial.println("ERRO: não consegui guardar os ajustes. Eles valem só até desligar.");
}

inline Ajustes lerAjustes() {
  Preferences p;
  if (!p.begin("ron", false)) {  // false: na primeira vez, cria o lugar em vez de falhar
    Serial.println("ERRO: não consegui ler os ajustes guardados. Usando os de fábrica.");
    return Ajustes();
  }
  const Ajustes lidos = lerDe(p);
  p.end();
  if (ajustesValidos(lidos)) return lidos;
  Serial.println("AVISO: havia um ajuste guardado inválido. Ele voltou ao valor de fábrica.");
  const Ajustes certos = consertar(lidos);
  guardarAjustes(certos);
  return certos;
}
#endif
