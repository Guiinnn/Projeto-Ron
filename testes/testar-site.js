// Confere o rosto dormindo e o comportamento do Ron simulado. A beleza quem julga é o usuário.
const fs = require('fs');
const path = require('path');
const { L, A } = require('../design/desenhos.js');
const dormindo = require('../design/dormindo.js');
const { criar, TEMAS, EXPRESSOES } = require('../site/ron-simulado.js');
const { pontosDoEstado } = require('../site/rosto.js');
const { montar, montarPagina } = require('../site/montar.js');
let falhas = 0;
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };
const recusa = async (promessa) => { try { await promessa; return false; } catch { return true; } };

for (const tema of TEMAS) {
  let borda = 0, soltos = 0, duasCores = 0, maiorSalto = 0, comLetras = 0;
  const total = dormindo.CICLO * 25;
  let anterior = dormindo.quadro((total - 1) / 25, tema);
  for (let i = 0; i < total; i++) {
    const p = dormindo.quadro(i / 25, tema);
    const v = (x, y) => (x >= 0 && x < L && y >= 0 && y < A ? p[y * L + x] : 0);
    let salto = 0;
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      salto += v(x, y) !== anterior[y * L + x];
      if (!v(x, y)) continue;
      if (x === 0 || y === 0 || x === L - 1 || y === A - 1) borda++;
      let vizinhos = -1;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) vizinhos += v(x + k, y + j);
      if (!vizinhos) soltos++;
      if (y === 15 && (v(x - 1, 16) || v(x, 16) || v(x + 1, 16))) duasCores++;
    }
    if (v(121, 1)) comLetras++;
    maiorSalto = Math.max(maiorSalto, salto);
    anterior = p;
  }
  conferir(!borda && !soltos, `dormindo ${tema}: nada na borda nem solto (${borda}, ${soltos})`);
  conferir(!duasCores, `dormindo ${tema}: nenhuma parte em duas cores (${duasCores})`);
  conferir(maiorSalto > 0 && maiorSalto < 400, `dormindo ${tema}: respira sem tranco (${maiorSalto} pontos)`);
  conferir(comLetras > 0 && comLetras < total, `dormindo ${tema}: o "Z" aparece e some`);
}

(async () => {
  let t = 0;
  const novo = () => { t = 0; return criar(() => t); };
  const modo = async (r) => (await r.estado()).modo;

  let r = novo();
  t = 299; conferir(await modo(r) === 'normal', 'aos 4:59 sem comando, continua acordado');
  t = 300; conferir(await modo(r) === 'cochilo', 'aos 5:00, cochila');
  t = 359; conferir(await modo(r) === 'cochilo', 'cochila por 1 minuto');
  t = 360; conferir(await modo(r) === 'normal', 'depois acorda sozinho');
  t = 659; conferir(await modo(r) === 'normal', 'e fica acordado mais 5 minutos');
  t = 660; conferir(await modo(r) === 'cochilo', 'antes do cochilo seguinte');

  for (const [nome, valor] of [['expressao', 'feliz'], ['tema', 'com-boca'], ['brilho', 50], ['minutosCochilo', 2], ['acordar'], ['demonstracao']]) {
    r = novo(); t = 310; await r.comando(nome, valor);
    conferir(!['cochilo', 'apagado'].includes(await modo(r)), `"${nome}" acorda do cochilo`);
    r = novo(); await r.comando('dormir'); t = 5000; await r.comando(nome, valor);
    conferir(await modo(r) !== 'apagado', `"${nome}" acorda depois de "Dormir"`);
  }

  r = novo(); await r.comando('expressao', 'bravo');
  t = 9.9; conferir((await r.estado()).expressao === 'bravo', 'a expressão dura 10 segundos');
  t = 10; conferir(await modo(r) === 'normal' && (await r.estado()).expressao === 'normal', 'e volta ao normal');
  r = novo(); await r.comando('expressao', 'bravo'); t = 4; await r.comando('brilho', 30);
  conferir((await r.estado()).expressao === 'bravo', 'mudar o brilho não corta a expressão');

  r = novo(); await r.comando('dormir');
  t = 9; conferir(await modo(r) === 'dormindo', '"Dormir": olhos fechados por 10 segundos');
  t = 10; conferir(await modo(r) === 'apagado', 'depois a tela apaga');
  t = 1e6; conferir(await modo(r) === 'apagado', 'e não acorda sozinho');

  r = novo(); await r.comando('demonstracao');
  t = 20.9; conferir(await modo(r) === 'demonstracao', 'a demonstração toca inteira');
  t = 21; conferir(await modo(r) === 'normal', 'e volta ao normal');

  r = novo(); await r.comando('minutosAcordado', 1); await r.comando('minutosCochilo', 3);
  t = 60; const inicio = await modo(r); t = 239; const meio = await modo(r); t = 240;
  conferir(inicio === 'cochilo' && meio === 'cochilo' && await modo(r) === 'normal', 'os tempos de cochilo escolhidos valem');

  r = novo();
  for (const [nome, valor] of [['brilho', 0], ['brilho', 101], ['brilho', '50'], ['tema', 'x'], ['expressao', 'x'], ['minutosAcordado', 0], ['minutosCochilo', 61], ['toString'], ['x']])
    conferir(await recusa(r.comando(nome, valor)), `recusa ${nome} = ${JSON.stringify(valor)}`);
  r.simularQueda(true);
  conferir(await recusa(r.estado()) && await recusa(r.comando('dormir')), 'sem conexão, avisa em vez de fingir que deu certo');

  // Tudo que o Ron pode mostrar precisa ter desenho.
  let vazios = 0;
  for (const tema of TEMAS) {
    for (const expressao of EXPRESSOES) for (let s = 0; s < 10; s += 0.04)
      if (!pontosDoEstado({ modo: 'expressao', tema, expressao }, s, 10 - s).some(Boolean)) vazios++;
    for (const m of ['normal', 'cochilo', 'dormindo', 'demonstracao']) for (let s = 0; s < 21; s += 0.04)
      if (!pontosDoEstado({ modo: m, tema, expressao: 'normal' }, s, null).some(Boolean)) vazios++;
    conferir(!pontosDoEstado({ modo: 'apagado', tema }, 0, null).some(Boolean), `${tema}: tela apagada fica preta`);
  }
  conferir(!vazios, `nenhum rosto vazio (${vazios})`);
  conferir(!/(src|href)="?https?:|@import|url\(/.test(montarPagina()), 'a página não busca nada na internet');
  const previa = path.join(__dirname, '../site/previa.html');
  conferir(fs.readFileSync(previa, 'utf8').replace(/\r\n/g, '\n') === montar(), 'previa.html está atualizada');

  console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
  process.exit(falhas ? 1 : 0);
})();
