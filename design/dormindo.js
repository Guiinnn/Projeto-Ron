// Proposta do rosto dormindo, nos dois temas. Fica separado dos desenhos já aprovados até o usuário decidir.
(function (raiz) {
  const R = typeof module !== 'undefined' ? require('./desenhos.js') : raiz.Ron;
  const { novaTela, curva } = R.ferramentas;
  const CICLO = 4; // segundos de uma respiração inteira
  const QUADROS_POR_SEGUNDO = 25;
  const ALTURA_DA_RESPIRACAO = 2; // quantos pontos o rosto sobe ao puxar o ar

  // Pontos de cada traço: fora, meio e dentro, seguidos das três espessuras.
  // A sobrancelha termina antes da ponta normal para dar lugar aos "Z" na faixa amarela.
  const TEMAS = {
    'sem-boca': { olho: [[15, 42], [34, 49.5], [53, 42], 1.4, 2.8, 1.4], sobrancelha: [[21, 13], [32, 10], [46, 12], 1.2, 2.4, 2.2] },
    'com-boca': { olho: [[19, 39], [36, 44], [53, 39], 1.2, 2.3, 1.2], sobrancelha: [[21, 13], [33, 10.4], [46, 12.4], 1.2, 2, 2], boca: true },
  };

  // [coluna, linha, tamanho, instante em que aparece]
  const LETRAS = [[110, 11, 4, 0.5], [115, 6, 5, 1.2], [121, 1, 6, 1.9]];
  const SOMEM = 3.6;

  function letraZ(t, x0, y0, n) {
    for (let i = 0; i < n; i++) {
      t.por(x0 + i, y0, 1);
      t.por(x0 + i, y0 + n - 1, 1);
      t.por(x0 + n - 1 - i, y0 + i, 1);
    }
  }

  function boca(t, ar) {
    const rx = 2.4 + 1.4 * ar, ry = 1.3 + 3 * ar;
    const oval = (folga) => (x, y) => ((x - 63.5) / (rx - folga)) ** 2 + ((y - 56) / (ry - folga)) ** 2 <= 1;
    t.area(oval(0), 1);
    if (ry > 3) t.area(oval(1.8), 0);
  }

  function quadro(s, tema) {
    s = (Math.floor(s * QUADROS_POR_SEGUNDO + 1e-6) / QUADROS_POR_SEGUNDO) % CICLO;
    const ar = (1 - Math.cos((s / CICLO) * 2 * Math.PI)) / 2; // 0 vazio, 1 cheio
    const t = novaTela(), d = TEMAS[tema];
    const traco = (lado, [fora, meio, dentro, ...raios]) =>
      curva(t, lado, ...[fora, meio, dentro].map(([x, y]) => [x, y - ar * ALTURA_DA_RESPIRACAO]), ...raios);
    for (const lado of [1, -1]) { traco(lado, d.olho); traco(lado, d.sobrancelha); }
    if (d.boca) boca(t, ar);
    for (const [x, y, n, quando] of LETRAS) if (s >= quando && s < SOMEM) letraZ(t, x, y, n);
    return t.pontos;
  }

  const api = { quadro, CICLO };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonDormindo = api;
})(this);
