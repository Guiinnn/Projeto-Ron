// Formato de um tema: todas as animações de um rosto, já desenhadas e compactadas.
// Os arquivos tema*.h são criados por gerar.js. Este não depende da placa: os testes o usam no computador.
#pragma once
#include <stddef.h>
#include <stdint.h>

constexpr size_t TAMANHO_TELA = 128 * 64 / 8;
constexpr uint32_t QUADROS_POR_SEGUNDO = 25;

// A ordem é a mesma de ANIMACOES em gerar.js.
enum class Animacao : uint8_t { Normal, Piscar, Feliz, Bravo, Curioso, Triste, Demonstracao, Sono };
constexpr size_t TOTAL_ANIMACOES = 8;

struct Trecho {
  uint32_t inicio;     // primeiro quadro em Tema::indice
  uint32_t quadros;
  uint32_t voltaPara;  // ao acabar, repete a partir daqui; igual a quadros quando não repete
};

struct Tema {
  const char *nome;
  const Trecho *animacoes;
  uint32_t totalQuadros;
  uint32_t totalImagens;     // só as diferentes; os quadros repetidos usam a mesma
  uint32_t tamanhoDados;
  const uint16_t *indice;    // qual imagem mostrar em cada quadro
  const uint32_t *posicoes;  // onde cada imagem começa em dados; a última marca o fim
  const uint8_t *dados;      // pares: quantas vezes repetir, byte
  uint32_t crc;              // CRC32 de indice, posicoes e dados, nesta ordem
};

template <typename T>
constexpr uint32_t somarCrc(uint32_t crc, const T *itens, size_t quantidade) {
  crc = ~crc;
  for (size_t n = 0; n < quantidade; n++) {
    for (size_t b = 0; b < sizeof(T); b++) {
      crc ^= (uint8_t)(itens[n] >> (8 * b));
      for (int i = 0; i < 8; i++) crc = (crc >> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return ~crc;
}

constexpr bool dadosIntegros(const Tema &t) {
  uint32_t crc = somarCrc(0, t.indice, t.totalQuadros);
  crc = somarCrc(crc, t.posicoes, t.totalImagens + 1);
  crc = somarCrc(crc, t.dados, t.tamanhoDados);
  return crc == t.crc;
}

// Qual quadro do tema mostrar depois de tantos milissegundos de animação.
constexpr uint32_t quadroNoInstante(const Trecho &a, uint32_t passados) {
  // Dividir antes evita estourar 32 bits em animações que ficam horas no ar.
  uint32_t n = passados / 1000 * QUADROS_POR_SEGUNDO + passados % 1000 * QUADROS_POR_SEGUNDO / 1000;
  if (n >= a.quadros) {
    const uint32_t repete = a.quadros - a.voltaPara;
    n = repete ? a.voltaPara + (n - a.quadros) % repete : a.quadros - 1;
  }
  return a.inicio + n;
}

// Escreve a imagem do quadro em destino. Recusa dados que não preencham a tela exata.
constexpr bool descompactar(const Tema &t, uint32_t quadro, uint8_t *destino) {
  if (quadro >= t.totalQuadros) return false;
  const uint32_t imagem = t.indice[quadro];
  if (imagem >= t.totalImagens) return false;
  const uint32_t fim = t.posicoes[imagem + 1];
  if (fim > t.tamanhoDados) return false;
  size_t escritos = 0;
  for (uint32_t i = t.posicoes[imagem]; i + 1 < fim; i += 2) {
    const size_t n = t.dados[i];
    if (n > TAMANHO_TELA - escritos) return false;
    for (size_t k = 0; k < n; k++) destino[escritos + k] = t.dados[i + 1];
    escritos += n;
  }
  return escritos == TAMANHO_TELA;
}
