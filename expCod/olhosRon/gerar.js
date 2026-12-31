// Gera os arquivos tema*.h a partir da simulação em design/.
// Rode depois de mudar um desenho ou movimento: node expCod/olhosRon/gerar.js
const fs = require('fs');
const path = require('path');
const { crc32 } = require('zlib');
const { L, A, desenhar } = require('../../design/desenhos.js');
const comBoca = require('../../design/desenhos-com-boca.js');
const { quadro, duracaoSequencia, QUADROS_POR_SEGUNDO } = require('../../design/animacao.js');

// Um tema novo entra aqui e na lista de temas do olhosRon.ino.
const TEMAS = [
  { id: 'SemBoca', nome: 'sem boca', desenhar },
  { id: 'ComBoca', nome: 'com boca', desenhar: comBoca.desenhar },
];
const TOTAL_QUADROS = Math.round(duracaoSequencia * QUADROS_POR_SEGUNDO);
const pontosDoQuadro = (tema, i) => quadro('sequencia', i / QUADROS_POR_SEGUNDO, tema.desenhar);

// Memória da tela: 8 faixas de 128 colunas; cada byte é uma coluna de 8 pontos, com o bit 0 em cima.
function paraTela(pontos) {
  const bytes = Buffer.alloc(L * A / 8);
  pontos.forEach((aceso, k) => {
    const x = k % L, y = Math.floor(k / L);
    if (aceso) bytes[Math.floor(y / 8) * L + x] |= 1 << (y % 8);
  });
  return bytes;
}

// Troca bytes iguais seguidos por um par: quantidade (1 a 255) e byte.
function compactar(bytes) {
  const pares = [];
  for (let i = 0; i < bytes.length;) {
    let n = 1;
    while (n < 255 && i + n < bytes.length && bytes[i + n] === bytes[i]) n++;
    pares.push(n, bytes[i]);
    i += n;
  }
  return pares;
}

// O CRC é calculado sobre os bytes como ficam na placa, que guarda primeiro o menos significativo.
function crcDoTema(indice, posicoes, dados) {
  const partes = [Uint16Array.from(indice), Uint32Array.from(posicoes), Uint8Array.from(dados)];
  return partes.reduce((crc, p) => crc32(Buffer.from(p.buffer), crc), 0);
}

function gerarTexto(tema) {
  const imagens = new Map(), indice = [], posicoes = [0], dados = [];
  for (let i = 0; i < TOTAL_QUADROS; i++) {
    const bytes = paraTela(pontosDoQuadro(tema, i)), chave = bytes.toString('hex');
    if (!imagens.has(chave)) {
      imagens.set(chave, imagens.size);
      for (const b of compactar(bytes)) dados.push(b);
      posicoes.push(dados.length);
    }
    indice.push(imagens.get(chave));
  }
  const vetor = (tipo, nome, numeros) => {
    const linhas = [];
    for (let i = 0; i < numeros.length; i += 32) linhas.push('  ' + numeros.slice(i, i + 32).join(',') + ',');
    return `static const ${tipo} ${nome}${tema.id}[] PROGMEM = {\n${linhas.join('\n')}\n};\n`;
  };
  const crc = crcDoTema(indice, posicoes, dados).toString(16).padStart(8, '0');
  return `// Gerado por gerar.js. Não edite à mão: mude em design/ e gere de novo.
#pragma once
#include "tema.h"

${vetor('uint16_t', 'indice', indice)}
${vetor('uint32_t', 'posicoes', posicoes)}
${vetor('uint8_t', 'dados', dados)}
static const Tema tema${tema.id} = {
  "${tema.nome}", ${QUADROS_POR_SEGUNDO}, ${indice.length}, ${imagens.size}, ${dados.length},
  indice${tema.id}, posicoes${tema.id}, dados${tema.id}, 0x${crc}
};
`;
}

module.exports = { TEMAS, TOTAL_QUADROS, pontosDoQuadro, crcDoTema, gerarTexto };

if (require.main === module) {
  for (const tema of TEMAS) {
    const arquivo = path.join(__dirname, `tema${tema.id}.h`);
    fs.writeFileSync(arquivo, gerarTexto(tema));
    console.log(`${path.basename(arquivo)} gravado`);
  }
}
