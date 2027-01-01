// Confere se os temas gravados em expCod/olhosRon são iguais à simulação aprovada, ponto a ponto.
// As funções testadas são as do próprio olhosRon.ino, convertidas para JavaScript.
const fs = require('fs');
const path = require('path');
const { TEMAS, TOTAL_QUADROS, pontosDoQuadro, crcDoTema, gerarTexto } = require('../expCod/olhosRon/gerar.js');
const PASTA = path.join(__dirname, '../expCod/olhosRon');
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

const programa = ler('olhosRon.ino');

// Só entende o que está escrito aqui: se o formato do código mudar, para e avisa em vez de testar errado.
function pararConversao(motivo) {
  console.log(`FALHOU - não consegui converter o olhosRon.ino: ${motivo}.\nSe o formato do código mudou, ajuste converter() em testes/testar-olhos-na-placa.js.`);
  process.exit(1);
}

// Cada troca é [texto em C++, texto em JavaScript] e precisa aparecer uma única vez.
function converter(nome, trocas) {
  const achado = programa.match(new RegExp(`^(?:bool|void|uint32_t) ${nome}\\(([^)]*)\\) \\{\\n([\\s\\S]*?)^\\}`, 'm'));
  if (!achado) pararConversao(`${nome}() não foi encontrada`);
  const argumentos = achado[1].split(',').map((a) => a.match(/\w*$/)[0]).join(', ');
  let corpo = achado[2].replace(/\/\/.*/g, '');
  for (const [de, para] of trocas) {
    if (corpo.split(de).length !== 2) pararConversao(`em ${nome}(), esperava uma vez o trecho "${de}"`);
    corpo = corpo.replace(de, () => para);
  }
  corpo = corpo.replace(/\bconst (?:uint32_t|size_t) (?=\w+ =)/g, 'const ')
    .replace(/\b(?:uint32_t|size_t|int) (?=\w+ =)/g, 'let ');
  const sobra = corpo.match(/.*(?:\b(?:u?int\d*(?:_t)?|size_t|sizeof|float|bool|char|auto|static)\b|->|::|[(=,] *[*&]\w).*/);
  if (sobra) pararConversao(`em ${nome}(), não sei converter "${sobra[0].trim()}"`);
  return `function ${nome}(${argumentos}) {\n${corpo}}\n`;
}

const conta = programa.match(/^const size_t TAMANHO_TELA = ([\d */]+);/m);
if (!conta) pararConversao('TAMANHO_TELA não foi encontrado');
const TAMANHO_TELA = Function(`return ${conta[1]}`)();
conferir(TAMANHO_TELA === 1024, 'olhosRon.ino: a tela tem 1024 bytes');

// Em C++, ler fora do vetor traria lixo sem avisar; aqui vira erro.
const vigiar = (vetor) => new Proxy(vetor, {
  get(alvo, posicao) {
    if (!(posicao in alvo)) throw new Error(`leitura fora da memória, posição ${String(posicao)}`);
    return alvo[posicao];
  },
});
const naPlaca = (t) => ({
  ...t, indice: vigiar(Uint16Array.from(t.indice)), posicoes: vigiar(Uint32Array.from(t.posicoes)), dados: vigiar(Uint8Array.from(t.dados)),
});
function lerBytes(vetor) {
  const bytes = vigiar(new Uint8Array(vetor.buffer));
  let posicao = 0;
  return () => bytes[posicao++];
}
function preencher(destino, inicio, valor, quantidade) {
  if (inicio + quantidade > destino.length) throw new Error(`escrita fora da memória, posição ${inicio + quantidade}`);
  destino.fill(valor, inicio, inicio + quantidade);
}

// O ">>> 0" mantém a conta em 32 bits sem sinal, como o uint32_t da placa.
const FUNCOES = [
  converter('somarCrc', [
    ['const uint8_t *p = (const uint8_t *)inicio;', 'const proximoByte = lerBytes(inicio);'],
    ['*p++', 'proximoByte()'],
    ['crc >> 1', 'crc >>> 1'],
    ['return ~crc;', 'return ~crc >>> 0;'],
  ]),
  converter('dadosIntegros', ['indice', 'posicoes'].map((v) => [`sizeof(t.${v}[0])`, `t.${v}.BYTES_PER_ELEMENT`])),
  converter('descompactar', [
    ['TAMANHO_TELA - escritos', '((TAMANHO_TELA - escritos) >>> 0)'],
    ['memset(destino + escritos, ', 'preencher(destino, escritos, '],
  ]),
].join('');
const ron = Function('TAMANHO_TELA', 'lerBytes', 'preencher', `'use strict';\n${FUNCOES}return { somarCrc, dadosIntegros, descompactar };`)(TAMANHO_TELA, lerBytes, preencher);
const tentar = (funcao) => { try { return funcao(); } catch (erro) { return erro.message; } };

// Devolve null quando a placa recusaria o quadro.
function descompactar(t, quadro) {
  const destino = new Uint8Array(TAMANHO_TELA);
  return ron.descompactar(naPlaca(t), quadro, destino) ? destino : null;
}

let total = 0;
for (const tema of TEMAS) {
  const texto = ler(`tema${tema.id}.h`), t = lerTema(texto, tema.id), nome = `tema ${tema.nome}`;
  const cabe = (lista, maximo) => lista.every((n) => Number.isInteger(n) && n >= 0 && n <= maximo);
  conferir(t.nome === tema.nome && t.quadrosPorSegundo === 25 && t.totalQuadros === 525 && TOTAL_QUADROS === 525, `${nome}: 525 quadros, 25 por segundo`);
  conferir(t.indice.length === t.totalQuadros && t.posicoes.length === t.totalImagens + 1 && t.dados.length === t.tamanhoDados
    && t.posicoes[t.totalImagens] === t.tamanhoDados, `${nome}: tamanhos declarados batem com os dados`);
  conferir(cabe(t.indice, t.totalImagens - 1) && cabe(t.posicoes, t.tamanhoDados) && cabe(t.dados, 255), `${nome}: números dentro dos limites`);
  conferir(crcDoTema(t.indice, t.posicoes, t.dados) === t.crc, `${nome}: CRC confere`);
  const mudado = { ...t, dados: [...t.dados] };
  mudado.dados[mudado.dados.length - 1] ^= 1;
  const integros = tentar(() => ron.dadosIntegros(naPlaca(t))), aceitouMudado = tentar(() => ron.dadosIntegros(naPlaca(mudado)));
  conferir(integros === true, `${nome}: olhosRon.ino aceita os dados (${integros})`);
  conferir(aceitouMudado === false, `${nome}: olhosRon.ino recusa um ponto trocado (${aceitouMudado})`);

  let recusados = 0, quadrosDiferentes = 0, pontosDiferentes = 0;
  for (let i = 0; i < TOTAL_QUADROS; i++) {
    const tela = tentar(() => descompactar(t, i));
    if (!(tela instanceof Uint8Array)) { recusados++; continue; }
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
  conferir(tentar(() => descompactar(estragado, 0)) === null, `${nome}: dados que passariam do fim da tela são recusados`);
  const ultima = t.totalImagens;
  const comPosicao = (i, valor) => ({ ...t, posicoes: t.posicoes.map((p, n) => (n === i ? valor : p)) });
  const ruins = [
    { ...t, indice: [ultima, ...t.indice.slice(1)] },
    comPosicao(t.indice[0] + 1, t.tamanhoDados + 2),
    comPosicao(t.indice[0] + 1, t.posicoes[t.indice[0] + 1] - 2),
    comPosicao(t.indice[0] + 1, t.posicoes[t.indice[0] + 1] - 1),
    // A última imagem deslocada passa do fim dos dados sem encher a tela antes.
    { ...t, indice: [ultima - 1, ...t.indice.slice(1)], posicoes: t.posicoes.map((p, n) => (n >= ultima - 1 ? p + 2 : p)) },
  ].map((ruim) => tentar(() => descompactar(ruim, 0)));
  conferir(ruins.every((r) => r === null), `${nome}: imagem inexistente, fora dos dados ou incompleta é recusada`);
  conferir(programa.includes(`#include "tema${tema.id}.h"`) && programa.includes(`&tema${tema.id},`), `${nome}: está na lista do olhosRon.ino`);
  const bytes = t.indice.length * 2 + t.posicoes.length * 4 + t.dados.length;
  console.log(`         ${t.totalImagens} imagens diferentes, ${bytes} bytes`);
  total += bytes;
}
conferir(total <= LIMITE_DADOS, `os temas cabem com folga na placa (${total} de ${LIMITE_DADOS} bytes)`);

// Roda loop() e tocar() com 2 temas de 3 quadros. A tela some uma vez, no 2º quadro que tocar.
const LOOP = [
  converter('tocar', [
    ['const Tema &t = *temas', 'const t = temas'],
    ['1e6f', '1e6'],
  ]),
  converter('loop', [['*temas[', 'temas[']]),
].join('');
function simularLoop(voltas, corrompido) {
  const passos = [];
  let perguntas = 0;
  const placa = {
    temas: ['A', 'B'].map((nome) => ({ nome, totalQuadros: 3, quadrosPorSegundo: 25 })),
    TOTAL_TEMAS: 2,
    display: { getBuffer: () => null, display: () => passos.push('quadro') },
    descompactar: (t, i) => { passos.push(`${t.nome}${i}`); return t.nome !== corrompido; },
    telaResponde: () => ++perguntas !== 2,
    conectarTela: () => passos.push('reconectou'),
    reenviarConfiguracao: () => passos.push('configurou'),
    avisarCorrompido: (t) => passos.push(`aviso ${t.nome}`),
    esperarProximoQuadro: (intervalo) => passos.push(`espera${intervalo}`), esperarUmSegundoPiscando: () => {},
    micros: () => 0, Serial: { printf: () => {}, println: (texto) => passos.push(texto.startsWith('AVISO') ? 'avisou' : texto) },
  };
  const bons = Function(...Object.keys(placa), 'voltas', `'use strict';
    const temaBom = [true, true];
    let temasBons = 2, temaAtual = 0;
    ${LOOP}
    while (voltas--) loop();
    return temasBons;`)(...Object.values(placa), voltas);
  return `${passos.join(' ')} | temas bons: ${bons}`;
}
const mostrou = (quadro) => `${quadro} quadro espera40000`;
const inteiro = (tema) => `configurou ${[0, 1, 2].map((i) => mostrou(tema + i)).join(' ')}`;
const conferirPassos = (obtido, esperado, texto) => conferir(obtido === esperado, `${texto}${obtido === esperado ? '' : `\n         esperado: ${esperado}\n         obtido:   ${obtido}`}`);
conferirPassos(tentar(() => simularLoop(4)), `configurou ${mostrou('A0')} A1 avisou reconectou ${inteiro('A')} ${inteiro('B')} ${inteiro('A')} | temas bons: 2`,
  'olhosRon.ino: configura a tela a cada tema e, ao reconectar, recomeça o tema atual');
conferirPassos(tentar(() => simularLoop(3, 'A')), `configurou A0 aviso A configurou ${mostrou('B0')} B1 avisou reconectou ${inteiro('B')} | temas bons: 1`,
  'olhosRon.ino: tema corrompido é pulado com aviso');
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
