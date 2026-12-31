// Confere se os temas gravados em expCod/olhosRon são iguais à simulação aprovada, ponto a ponto.
const fs = require('fs');
const path = require('path');
const { TEMAS, TOTAL_QUADROS, pontosDoQuadro, crcDoTema, gerarTexto } = require('../expCod/olhosRon/gerar.js');
const PASTA = path.join(__dirname, '../expCod/olhosRon');
const TAMANHO_TELA = 1024;
const LIMITE_DADOS = 655360; // metade do espaço de programa padrão do ESP32
let falhas = 0;
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };
// No Windows, o Git pode trocar o fim de linha dos arquivos.
const ler = (arquivo) => fs.readFileSync(path.join(PASTA, arquivo), 'utf8').replace(/\r\n/g, '\n');

// Lê os números do arquivo .h, sem usar nada do que o gerador calculou.
function lerTema(texto, id) {
  const vetor = (nome) => texto.match(new RegExp(`${nome}${id}\\[\\] PROGMEM = \\{([^}]*)\\}`))[1].split(',').filter((n) => n.trim()).map(Number);
  const [, nome, ...resto] = texto.match(new RegExp(`Tema tema${id} = \\{\\s*"([^"]*)", (\\d+), (\\d+), (\\d+), (\\d+),[^}]*(0x[0-9a-f]{8})`));
  const [quadrosPorSegundo, totalQuadros, totalImagens, tamanhoDados, crc] = resto.map(Number);
  return { nome, quadrosPorSegundo, totalQuadros, totalImagens, tamanhoDados, crc, indice: vetor('indice'), posicoes: vetor('posicoes'), dados: vetor('dados') };
}

// Mesmo algoritmo de descompactar() do olhosRon.ino. Devolve null quando a placa recusaria.
function descompactar(t, quadro) {
  const imagem = t.indice[quadro];
  if (imagem >= t.totalImagens) return null;
  const fim = t.posicoes[imagem + 1];
  if (fim > t.tamanhoDados) return null;
  const destino = new Uint8Array(TAMANHO_TELA);
  let escritos = 0;
  for (let i = t.posicoes[imagem]; i + 1 < fim; i += 2) {
    const n = t.dados[i];
    if (n > TAMANHO_TELA - escritos) return null;
    destino.fill(t.dados[i + 1], escritos, escritos + n);
    escritos += n;
  }
  return escritos === TAMANHO_TELA ? destino : null;
}

const programa = ler('olhosRon.ino');
let total = 0;
for (const tema of TEMAS) {
  const texto = ler(`tema${tema.id}.h`), t = lerTema(texto, tema.id), nome = `tema ${tema.nome}`;
  const cabe = (lista, maximo) => lista.every((n) => Number.isInteger(n) && n >= 0 && n <= maximo);
  conferir(t.nome === tema.nome && t.quadrosPorSegundo === 25 && t.totalQuadros === 525 && TOTAL_QUADROS === 525, `${nome}: 525 quadros, 25 por segundo`);
  conferir(t.indice.length === t.totalQuadros && t.posicoes.length === t.totalImagens + 1 && t.dados.length === t.tamanhoDados
    && t.posicoes[t.totalImagens] === t.tamanhoDados, `${nome}: tamanhos declarados batem com os dados`);
  conferir(cabe(t.indice, t.totalImagens - 1) && cabe(t.posicoes, t.tamanhoDados) && cabe(t.dados, 255), `${nome}: números dentro dos limites`);
  conferir(crcDoTema(t.indice, t.posicoes, t.dados) === t.crc, `${nome}: CRC confere`);

  let recusados = 0, quadrosDiferentes = 0, pontosDiferentes = 0;
  for (let i = 0; i < TOTAL_QUADROS; i++) {
    const tela = descompactar(t, i);
    if (!tela) { recusados++; continue; }
    const esperado = pontosDoQuadro(tema, i);
    let diferentes = 0;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
      if (((tela[(y >> 3) * 128 + x] >> (y & 7)) & 1) !== esperado[y * 128 + x]) diferentes++;
    }
    if (diferentes) quadrosDiferentes++;
    pontosDiferentes += diferentes;
  }
  conferir(recusados === 0, `${nome}: todos os quadros preenchem a tela exata (${recusados} recusados)`);
  conferir(quadrosDiferentes === 0, `${nome}: quadros iguais à simulação (${quadrosDiferentes} diferentes, ${pontosDiferentes} pontos)`);
  conferir(texto === gerarTexto(tema), `${nome}: arquivo atualizado em relação ao design`);

  const estragado = { ...t, dados: [...t.dados] };
  estragado.dados[0] = 255;
  estragado.dados[2] = estragado.dados[4] = estragado.dados[6] = estragado.dados[8] = 255;
  conferir(descompactar(estragado, 0) === null, `${nome}: dados que passariam do fim da tela são recusados`);
  conferir(programa.includes(`#include "tema${tema.id}.h"`) && programa.includes(`&tema${tema.id},`), `${nome}: está na lista do olhosRon.ino`);
  const bytes = t.indice.length * 2 + t.posicoes.length * 4 + t.dados.length;
  console.log(`         ${t.totalImagens} imagens diferentes, ${bytes} bytes`);
  total += bytes;
}
conferir(total <= LIMITE_DADOS, `os temas cabem com folga na placa (${total} de ${LIMITE_DADOS} bytes)`);
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
