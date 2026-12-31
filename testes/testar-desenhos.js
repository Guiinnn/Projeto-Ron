// Confere se os desenhos cabem na tela e estão limpos. A beleza quem julga é o usuário.
const { L, A, desenhar, nomes } = require('../design/desenhos.js');
const { quadro, duracao, QUADROS_POR_SEGUNDO } = require('../design/animacao.js');
const { createHash } = require('crypto');
let falhas = 0;

// Impressão digital dos desenhos que o usuário aprovou: a animação não pode mudá-los.
const APROVADOS = {
  normal: 'fca31064bdae',
  piscar: '24feb4833a06',
  feliz: '965b428bd2a4',
  bravo: 'a8e8dea23c8e',
  curioso: 'fa759cbb1a98',
  triste: 'ea7c7699deed'
};
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };

conferir(nomes.join() === 'normal,piscar,feliz,bravo,curioso,triste', 'as seis expressões existem');
for (const nome of nomes) {
  const p = desenhar(nome);
  const v = (x, y) => (x >= 0 && x < L && y >= 0 && y < A ? p[y * L + x] : 0);
  let borda = 0, soltos = 0, assimetria = 0;
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    if (!v(x, y)) continue;
    if (x === 0 || y === 0 || x === L - 1 || y === A - 1) borda++;
    let vizinhos = -1;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) vizinhos += v(x + i, y + j);
    if (vizinhos === 0) soltos++;
    // Fora desta área ficam a lágrima e os símbolos, que são só de um lado.
    if (y < 46 && x < 116 && !v(L - 1 - x, y)) assimetria++;
  }
  conferir(p.length === L * A && p.some(Boolean), `${nome}: 128x64 e não está vazio`);
  conferir(createHash('sha1').update(p).digest('hex').startsWith(APROVADOS[nome]), `${nome}: igual ao desenho aprovado`);
  conferir(borda === 0, `${nome}: nada encosta na borda (${borda})`);
  conferir(soltos === 0, `${nome}: sem pontos soltos (${soltos})`);
  if (nome !== 'curioso') conferir(assimetria === 0, `${nome}: simétrico (${assimetria})`);
}
for (const nome of [...nomes, 'sequencia']) {
  const total = Math.round(duracao(nome) * QUADROS_POR_SEGUNDO);
  let vazios = 0, maiorSalto = 0, mudou = false, anterior = quadro(nome, (total - 1) / QUADROS_POR_SEGUNDO);
  for (let i = 0; i < total; i++) {
    const p = quadro(nome, i / QUADROS_POR_SEGUNDO);
    if (p.reduce((a, b) => a + b) < 200) vazios++;
    const salto = p.reduce((soma, v, k) => soma + (v !== anterior[k]), 0);
    if (salto) mudou = true;
    if (i === 0) conferir(salto < 1500, `${nome}: recomeça sem tranco (${salto} pontos)`);
    maiorSalto = Math.max(maiorSalto, salto);
    anterior = p;
  }
  conferir(mudou && vazios === 0, `${nome}: ${total} quadros, com movimento e sem tela vazia (maior mudança: ${maiorSalto} pontos)`);
}
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
