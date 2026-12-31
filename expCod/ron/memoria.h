// Guarda os ajustes na memória que não se apaga ao desligar.
#pragma once
#include <Preferences.h>
#include "comportamento.h"

inline Ajustes lerAjustes() {
  Ajustes a;
  Preferences p;
  if (!p.begin("ron", true)) return a;  // primeira vez: ainda não há nada guardado
  a.tema = p.getUChar("tema", a.tema);
  a.brilho = p.getUChar("brilho", a.brilho);
  a.minutosAcordado = p.getUChar("acordado", a.minutosAcordado);
  a.minutosCochilo = p.getUChar("cochilo", a.minutosCochilo);
  p.end();
  if (ajustesValidos(a)) return a;
  Serial.println("AVISO: ajustes guardados inválidos. Usando os de fábrica.");
  return Ajustes();
}

// Grava só o que mudou: a memória aguenta um número limitado de gravações.
inline void guardarAjustes(const Ajustes &antes, const Ajustes &a) {
  Preferences p;
  bool certo = p.begin("ron", false);
  const auto gravar = [&](const char *nome, uint8_t velho, uint8_t novo) { if (certo && velho != novo) certo = p.putUChar(nome, novo) == 1; };
  gravar("tema", antes.tema, a.tema);
  gravar("brilho", antes.brilho, a.brilho);
  gravar("acordado", antes.minutosAcordado, a.minutosAcordado);
  gravar("cochilo", antes.minutosCochilo, a.minutosCochilo);
  p.end();
  if (!certo) Serial.println("ERRO: não consegui guardar os ajustes. Eles valem só até desligar.");
}
