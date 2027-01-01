// Confere o rosto dormindo e o comportamento do Ron simulado. A beleza quem julga é o usuário.
const fs = require('fs');
const path = require('path');
const { L, A } = require('../design/desenhos.js');
const dormindo = require('../design/dormindo.js');
const { criar, TEMAS, EXPRESSOES } = require('../site/ron-simulado.js');
const { pontosDoEstado } = require('../site/rosto.js');
const modelo = require('../site/modelo3d.js');
const face = require('../site/face.js');
const pedidos = require('../site/pedidos.js');
const naRede = require('../site/ron-na-rede.js');
const { montar, montarPagina, montarParaPlaca } = require('../site/montar.js');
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

  // Erro 7: a falha de um comando sumia da tela quando outro pedido dava certo.
  const mostrarErro = console.error;
  console.error = () => {};
  let aviso = '', hora = 0, recebidos = [];
  const p = pedidos.criar({ aoReceber: (e) => recebidos.push(e), aoAvisar: (a) => { aviso = a; }, limite: 60, avisoFica: 6000, relogio: () => hora });
  const daqui = (ms, valor) => () => new Promise((certo, erro) => setTimeout(() => (valor instanceof Error ? erro(valor) : certo(valor)), ms));
  await Promise.all([p.comando(daqui(30, new Error('Falhou.'))), p.comando(daqui(5, 'novo'))]);
  conferir(aviso.startsWith('Falhou.') && recebidos.join() === 'novo', 'pedidos: a falha de um comando aparece mesmo com outro mais novo');
  hora = 5000; await p.consulta(daqui(1, 'a')); const durante = aviso; hora = 6001; await p.consulta(daqui(1, 'b'));
  conferir(durante.startsWith('Falhou.') && aviso === '', 'pedidos: o aviso fica 6 segundos e depois some');
  recebidos = [];
  await Promise.all([p.comando(daqui(30, 'velho')), p.comando(daqui(5, 'novo')), p.consulta(daqui(1, 'consulta'))]);
  conferir(recebidos.join() === 'novo', 'pedidos: resposta atrasada não desfaz o comando mais novo, e a consulta espera a vez');
  await p.consulta(() => new Promise(() => {}));
  conferir(aviso.includes('demorou'), 'pedidos: sem resposta, desiste e avisa');
  recebidos = []; await p.consulta(daqui(1, 'voltou'));
  conferir(recebidos.join() === 'voltou' && aviso === '', 'pedidos: depois de desistir, volta a consultar');
  // Falando com a placa: a chave vai em cada pedido, e 401 abre a tela de entrar.
  const idas = [], lugar = new Map(), guarda = { getItem: (k) => lugar.get(k) ?? null, setItem: (k, v) => lugar.set(k, v) };
  let proxima = { ok: true, status: 200, json: async () => ({ chave: 'abc' }) };
  const r2 = naRede.criar({ guarda, buscar: async (...ida) => { idas.push(ida); if (proxima instanceof Error) throw proxima; return proxima; } });
  await r2.entrar('segredo & 1');
  await r2.comando('brilho', 50);
  conferir(idas[0][0] === '/api/entrar' && String(idas[0][1].body) === 'senha=segredo+%26+1' && idas[0][1].headers['X-Ron-Pagina'] === '1' && idas[1][1].headers['X-Ron-Chave'] === 'abc' && String(idas[1][1].body) === 'nome=brilho&valor=50', 'rede: entra com a senha e usa a chave nos comandos');
  let pediuEntrada = 0;
  const p2 = pedidos.criar({ aoReceber: () => {}, aoAvisar: (a) => { aviso = a; }, aoPrecisarEntrar: () => pediuEntrada++ });
  aviso = ''; proxima = { ok: false, status: 401, json: async () => ({ erro: 'Entre.' }) }; await p2.consulta(r2.estado);
  conferir(pediuEntrada === 1 && aviso === '', 'rede: sem chave válida, pede a senha');
  proxima = { ok: false, status: 400, json: async () => ({ erro: 'O Ron não aceitou.' }) }; await p2.comando(() => r2.comando('x'));
  conferir(aviso === 'O Ron não aceitou.', 'rede: mostra o motivo que o Ron deu');
  proxima = new Error('failed to fetch'); await p2.consulta(r2.estado);
  conferir(aviso.startsWith('Sem resposta do Ron.') && aviso.includes('mesma rede'), 'rede: avisa quando o Ron não responde');
  // Erro 11: o Ron some ao trocar de rede, e mesmo assim o motivo da falha precisa aparecer.
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const quedas = [], vistas = [], TENTANDO = { tentando: true, falha: '' }, FALHOU = { tentando: false, falha: 'Confira a senha dela.' };
  let fila = ['cai', 'pendura', 'cai', TENTANDO, FALHOU], consultas = 0;
  const consultar = () => { consultas++; const r = fila.shift(); return r === 'cai' ? Promise.reject(new Error('Sem resposta do Ron.')) : r === 'pendura' ? new Promise(() => {}) : Promise.resolve(r); };
  const a1 = pedidos.acompanhar({ consultar, aoMostrar: (r) => vistas.push(r), aoFalhar: (e, continua) => quedas.push(continua), pausa: 5, limite: 30 });
  a1.receber(TENTANDO); await espera(300);
  conferir(quedas.join() === 'true,true,true' && vistas.at(-1) === FALHOU && consultas === 5, 'redes: depois de uma queda, a página volta a perguntar e mostra o motivo');
  fila = ['cai', FALHOU]; vistas.length = 0; a1.insistir(); await espera(150);
  conferir(vistas.at(-1) === FALHOU, 'redes: cadastro sem resposta também é acompanhado');
  fila = Array(50).fill('cai'); quedas.length = 0; consultas = 0; hora = 0;
  const a2 = pedidos.acompanhar({ consultar, aoMostrar: () => {}, aoFalhar: (e, continua) => { quedas.push(continua); hora += 100; }, pausa: 1, prazo: 250, relogio: () => hora });
  a2.receber(TENTANDO); await espera(150);
  conferir(quedas.join() === 'true,true,true,false' && consultas === 4, 'redes: desiste depois do prazo e avisa');
  vistas.length = 0; hora = 1000;
  const a3 = pedidos.acompanhar({ consultar, aoMostrar: (r) => vistas.push(r), aoFalhar: () => { hora += 100; }, pausa: 1, prazo: 250, relogio: () => hora });
  fila = Array(4).fill('cai'); a3.receber(TENTANDO); await espera(80);
  fila = ['cai', FALHOU]; a3.receber(TENTANDO); await espera(80);
  conferir(vistas.at(-1) === FALHOU, 'redes: depois de desistir, a tentativa seguinte ganha um prazo inteiro');
  fila = [FALHOU]; vistas.length = 0; a3.receber({ tentando: false, procurando: true, falha: '' }); await espera(50);
  conferir(vistas.at(-1) === FALHOU, 'redes: espera a busca da lista terminar');
  console.error = mostrarErro;

  // O corpo 3D: malhas completas, e o visor sem atravessar o capuz (já deixou riscos pretos na lateral).
  for (const [nome, peca] of Object.entries(modelo.PECAS)) {
    const { dados, indices } = modelo.criarMalha(peca), vertices = dados.length / 8;
    conferir(vertices > 100 && dados.every(Number.isFinite) && indices.every((i) => i < vertices), `3D, ${nome}: malha completa (${vertices} vértices)`);
  }
  let parede = Infinity;
  for (let x = 0; x <= 1.5; x += 0.02) for (let y = -1.2; y <= 1.3; y += 0.02) for (let z = -0.1; z <= 0.4; z += 0.05)
    if (modelo.visor(x, y, z) <= 0) parede = Math.min(parede, -modelo.casca(x, y, z));
  conferir(parede > 0.07, `3D: o visor não atravessa o capuz (${parede.toFixed(3)})`);

  // Trocar de rosto não pode dar salto: compara a mudança de cada número entre dois instantes de 1/60 s.
  const rostos = TEMAS.flatMap((tema) => EXPRESSOES.map((expressao) => ({ modo: expressao === 'normal' ? 'normal' : 'expressao', tema, expressao })).concat({ modo: 'cochilo', tema, expressao: 'normal' }));
  let maiorPasso = 0, longe = 0, invalidos = 0;
  for (const de of rostos) for (const para of rostos) {
    if (de === para) continue;
    const animar = face.criarAnimador();
    let agora = 0, r;
    for (let i = 0; i < 30; i++, agora += 1 / 60) r = animar(de, 1, agora, 1 / 60);
    for (let i = 0; i < 150; i++, agora += 1 / 60) {
      const antes = r.lista;
      r = animar(para, 1, agora, 1 / 60);
      r.lista.forEach((v, k) => { if (!Number.isFinite(v)) invalidos++; if (i < 40) maiorPasso = Math.max(maiorPasso, Math.abs(v - antes[k])); });
    }
    const alvo = face.emLista(face.rostoDoEstado(para, 1));
    longe = Math.max(longe, ...r.lista.map((v, k) => Math.abs(v - alvo[k])));
  }
  conferir(!invalidos && maiorPasso < 3, `rosto liso: muda de qualquer expressão para outra sem salto (${maiorPasso.toFixed(2)} ponto por quadro)`);
  conferir(longe < 0.05, 'rosto liso: chega exatamente à expressão escolhida');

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
  const bytes = fs.readFileSync(path.join(__dirname, '../expCod/ron/pagina.h'), 'utf8').match(/PAGINA\[\] = \{([^}]*)\}/)[1].split(',').filter((n) => n.trim()).map(Number);
  conferir(require('zlib').gunzipSync(Buffer.from(bytes)).toString() === montarParaPlaca(), `a página da placa está atualizada (${bytes.length} bytes)`);
  conferir(!montarParaPlaca().includes('RonSimulado'), 'a página da placa não leva o Ron simulado');
  const previa = path.join(__dirname, '../site/previa.html');
  conferir(fs.readFileSync(previa, 'utf8').replace(/\r\n/g, '\n') === montar(), 'previa.html está atualizada');

  console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
  process.exit(falhas ? 1 : 0);
})();
