// Formato de um tema: a sequência completa de um rosto, já desenhada e compactada.
// Os arquivos tema*.h são criados por gerar.js.
#pragma once
#include <Arduino.h>

struct Tema {
  const char *nome;
  uint32_t quadrosPorSegundo;
  uint32_t totalQuadros;
  uint32_t totalImagens;     // só as diferentes; os quadros repetidos usam a mesma
  uint32_t tamanhoDados;
  const uint16_t *indice;    // qual imagem mostrar em cada quadro
  const uint32_t *posicoes;  // onde cada imagem começa em dados; a última marca o fim
  const uint8_t *dados;      // pares: quantas vezes repetir, byte
  uint32_t crc;              // CRC32 de indice, posicoes e dados, nesta ordem
};
