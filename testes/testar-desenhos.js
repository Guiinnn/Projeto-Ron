// Confere se os desenhos cabem na tela e estão limpos. A beleza quem julga é o usuário.
const fs = require('fs');
const { L, A, desenhar, nomes } = require('../design/desenhos.js');
const comBoca = require('../design/desenhos-com-boca.js');
const montar = require('../design/montar.js');
const { quadro, duracao, QUADROS_POR_SEGUNDO } = require('../design/animacao.js');
const { createHash } = require('crypto');
let falhas = 0;

// Impressão digital dos desenhos mostrados ao usuário: a animação não pode mudá-los.
// Refeita na tarefa 005, que ajustou as sobrancelhas à faixa amarela.
const APROVADOS = {
  normal: 'fca31064bdae',
  piscar: 'e870545edc90',
  feliz: '626cc00473b4',
  bravo: '27a7f57fca4f',
  curioso: 'fa759cbb1a98',
  triste: '0a3fb3cd4c38'
};
const COM_BOCA = {
  normal: '26cdcde44b82',
  piscar: '2fe1335017aa',
  feliz: '06a162649bea',
  bravo: '11d87a3413c7',
  curioso: '45cc8f3b999a', // corrigido a pedido do usuário (erro 4)
  triste: 'f2790a3956ba',
};
const VERSOES = [['sem boca', desenhar, APROVADOS], ['com boca', comBoca.desenhar, COM_BOCA]];
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };

conferir(nomes.join() === 'normal,piscar,feliz,bravo,curioso,triste', 'as seis expressões existem');
for (const [versao, desenhar, digitais] of VERSOES) for (const rosto of nomes) {
  const nome = `${rosto} ${versao}`, p = desenhar(rosto);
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
  conferir(createHash('sha1').update(p).digest('hex').startsWith(digitais[rosto]), `${nome}: igual ao desenho mostrado ao usuário`);
  conferir(borda === 0, `${nome}: nada encosta na borda (${borda})`);
  conferir(soltos === 0, `${nome}: sem pontos soltos (${soltos})`);
  if (rosto !== 'curioso') conferir(assimetria === 0, `${nome}: simétrico (${assimetria})`);
}
// A faixa amarela da tela acaba na linha 15. Diz se algum traço contínuo passa dela para a parte azul.
function cruzaDivisa(p) {
  for (let x = 0; x < L; x++) {
    if (!p[15 * L + x]) continue;
    for (const i of [-1, 0, 1]) if (x + i >= 0 && x + i < L && p[16 * L + x + i]) return true;
  }
  return false;
}
for (const [versao, desenhar] of VERSOES) for (const rosto of [...nomes, 'sequencia']) {
  const nome = `${rosto} ${versao}`, quadroDe = (s) => quadro(rosto, s, desenhar);
  const total = Math.round(duracao(rosto) * QUADROS_POR_SEGUNDO);
  let vazios = 0, duasCores = 0, naBorda = 0, maiorSalto = 0, mudou = false, anterior = quadroDe((total - 1) / QUADROS_POR_SEGUNDO);
  for (let i = 0; i < total; i++) {
    const p = quadroDe(i / QUADROS_POR_SEGUNDO);
    if (p.reduce((a, b) => a + b) < 200) vazios++;
    // Rosto cortado deixa muitos pontos na borda. A veia do bravo só encosta (4 pontos, nenhum perdido), e a lágrima sai por baixo de propósito.
    let borda = 0;
    p.forEach((v, k) => {
      const x = k % L, y = Math.floor(k / L);
      if (v && (x === 0 || x === L - 1 || y === 0 || (y === A - 1 && x >= 30))) borda++;
    });
    naBorda = Math.max(naBorda, borda);
    if (cruzaDivisa(p)) duasCores++;
    const salto = p.reduce((soma, v, k) => soma + (v !== anterior[k]), 0);
    if (salto) mudou = true;
    if (i === 0) conferir(salto < 1500, `${nome}: recomeça sem tranco (${salto} pontos)`);
    maiorSalto = Math.max(maiorSalto, salto);
    anterior = p;
  }
  conferir(duasCores === 0, `${nome}: nenhuma parte em duas cores (${duasCores} quadros)`);
  conferir(naBorda <= 4, `${nome}: nada cortado durante o movimento (${naBorda} na borda)`);
  conferir(mudou && vazios === 0, `${nome}: ${total} quadros, com movimento e sem tela vazia (maior mudança: ${maiorSalto} pontos)`);
}
// Erro 4: a íris do curioso com boca abria um buraco no contorno de baixo do olho esquerdo.
let furados = 0;
for (let i = 0; i < duracao('curioso') * QUADROS_POR_SEGUNDO; i++) {
  const s = i / QUADROS_POR_SEGUNDO;
  if (s > 1.87 && s < 2.25) continue; // piscando, o contorno sobe
  const p = quadro('curioso', s, comBoca.desenhar);
  for (let x = 24; x <= 48; x++) {
    let aceso = false;
    for (let y = 47; y <= 53; y++) if (p[y * L + x]) aceso = true;
    if (!aceso) { furados++; break; }
  }
}
conferir(furados === 0, `curioso com boca: contorno de baixo do olho sem buracos (${furados} quadros)`);
conferir(fs.readFileSync(`${__dirname}/../design/ron-em-movimento.html`, 'utf8').replace(/\r\n/g, '\n') === montar(), 'ron-em-movimento.html está atualizado');
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
