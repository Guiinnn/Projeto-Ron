// Gera os arquivos tema*.h com os mesmos rostos que a prévia do site mostra na telinha.
// Rode depois de mudar um desenho ou movimento: node expCod/ron/gerar.js
const fs = require('fs');
const path = require('path');
const { crc32 } = require('zlib');
const { L, A } = require('../../design/desenhos.js');
const { pontosDoEstado } = require('../../site/rosto.js');

const QUADROS_POR_SEGUNDO = 25;
const TEMAS = [
  { id: 'SemBoca', nome: 'sem-boca' },
  { id: 'ComBoca', nome: 'com-boca' },
];
// A ordem é a mesma de Animacao em tema.h. voltaPara: de onde repete; sem ele, a animação toca uma vez.
const expressao = (nome) => ({ nome, modo: 'expressao', expressao: nome, quadros: 250 });
const ANIMACOES = [
  { nome: 'normal', modo: 'normal', expressao: 'normal', quadros: 300, voltaPara: 150 }, // só a 1ª volta abre os olhos
  ...['piscar', 'feliz', 'bravo', 'curioso', 'triste'].map(expressao),
  { nome: 'demonstracao', modo: 'demonstracao', expressao: 'normal', quadros: 525 },
  { nome: 'sono', modo: 'cochilo', expressao: 'normal', quadros: 123, voltaPara: 23 }, // fecha os olhos e depois respira
];
function pontosDoQuadro(tema, a, i) {
  const s = i / QUADROS_POR_SEGUNDO;
  return pontosDoEstado({ modo: a.modo, tema: tema.nome, expressao: a.expressao }, s, a.modo === 'expressao' ? a.quadros / QUADROS_POR_SEGUNDO - s : null);
}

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
  const imagens = new Map(), indice = [], posicoes = [0], dados = [], trechos = [];
  for (const a of ANIMACOES) {
    trechos.push(`  {${indice.length}, ${a.quadros}, ${a.voltaPara ?? a.quadros}},  // ${a.nome}`);
    for (let i = 0; i < a.quadros; i++) {
      const bytes = paraTela(pontosDoQuadro(tema, a, i)), chave = bytes.toString('hex');
      if (!imagens.has(chave)) {
        imagens.set(chave, imagens.size);
        for (const b of compactar(bytes)) dados.push(b);
        posicoes.push(dados.length);
      }
      indice.push(imagens.get(chave));
    }
  }
  const vetor = (tipo, nome, numeros) => {
    const linhas = [];
    for (let i = 0; i < numeros.length; i += 32) linhas.push('  ' + numeros.slice(i, i + 32).join(',') + ',');
    return `static constexpr ${tipo} ${nome}${tema.id}[] = {\n${linhas.join('\n')}\n};\n`;
  };
  const crc = crcDoTema(indice, posicoes, dados).toString(16).padStart(8, '0');
  return `// Gerado por gerar.js. Não edite à mão: mude em design/ e gere de novo.
#pragma once
#include "tema.h"

static constexpr Trecho animacoes${tema.id}[TOTAL_ANIMACOES] = {
${trechos.join('\n')}
};
${vetor('uint16_t', 'indice', indice)}
${vetor('uint32_t', 'posicoes', posicoes)}
${vetor('uint8_t', 'dados', dados)}
static constexpr Tema tema${tema.id} = {
  "${tema.nome}", animacoes${tema.id}, ${indice.length}, ${imagens.size}, ${dados.length},
  indice${tema.id}, posicoes${tema.id}, dados${tema.id}, 0x${crc}
};
`;
}

module.exports = { TEMAS, ANIMACOES, pontosDoQuadro, gerarTexto };

if (require.main === module) {
  for (const tema of TEMAS) {
    const arquivo = path.join(__dirname, `tema${tema.id}.h`);
    fs.writeFileSync(arquivo, gerarTexto(tema));
    console.log(`${path.basename(arquivo)} gravado`);
  }
}
