// Confere se os desenhos cabem na tela e estão limpos. A beleza quem julga é o usuário.
const { L, A, desenhar, nomes } = require('../design/desenhos.js');
let falhas = 0;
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
  conferir(borda === 0, `${nome}: nada encosta na borda (${borda})`);
  conferir(soltos === 0, `${nome}: sem pontos soltos (${soltos})`);
  if (nome !== 'curioso') conferir(assimetria === 0, `${nome}: simétrico (${assimetria})`);
}
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
