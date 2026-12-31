// Proposta 1: rosto com boca. Usa as mesmas ferramentas e movimentos da versão sem boca, para comparar.
(function (raiz) {
  const R = typeof module !== 'undefined' ? require('./desenhos.js') : raiz.Ron;
  const { novaTela, espelhar, curva, mistura, PARADO } = R.ferramentas;
  const dois = (f) => { f(1); f(-1); };
  const olhoFechado = (t, l) => curva(t, l, [19, 38], [36, 43], [53, 38], 1.2, 2.3, 1.2);

  // Mesmos parâmetros do olho sem boca; aqui ele é menor e fica mais alto.
  // O olhar quase não desce: neste tamanho, a íris cortaria o contorno de baixo.
  function olho(t, lado, { cy = 37, rx = 16.7, ry = 15.7, palpebra, olhar = [2, 1], iris = [10.5, 11.5], tremor = 0, fecho = 0 }) {
    if (fecho >= 0.85) return olhoFechado(t, lado);
    const cx = 36, ix = cx + olhar[0], iy = cy + olhar[1];
    const linha = (x) => 43 - ((x - cx) / 17) ** 2 * 5; // onde as pálpebras se encontram
    const aberto = (x) => (palpebra ? palpebra[0] + ((x - (cx - rx)) / (2 * rx)) * (palpebra[1] - palpebra[0]) : cy - ry);
    const topo = (x) => (fecho ? mistura(aberto(x), linha(x) - 2, fecho) : palpebra ? aberto(x) : -1);
    const base = (x) => (fecho ? mistura(cy + ry, linha(x) + 3, fecho) : 99);
    const pintar = (forma, folga, v) => t.area((x, y) => { const e = espelhar(x, lado); return y >= topo(e) + folga && y <= base(e) - folga && forma(e, y); }, v);
    const noOlho = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const bola = (dx, dy, r) => (x, y) => (x - ix - dx) ** 2 + (y - iy - dy) ** 2 <= r * r;
    pintar(noOlho, 0, 1);
    pintar((x, y) => noOlho(x, y) && ((x - ix) / iris[0]) ** 2 + ((y - iy) / iris[1]) ** 2 <= 1, 2.5, 0);
    pintar(bola(-3 + tremor, -4.5, 3.7), 2.5, 1);
    pintar(bola(4, 5, 1.8), 2.5, 1);
  }

  const sobrancelha = (t, l, y, fora, meio, dentro) =>
    curva(t, l, [fora[0], fora[1] + y], [meio[0], meio[1] + y], [dentro[0], dentro[1] + y], 1.2, 2.3, 2.3);
  // A boca acompanha o olhar de leve.
  const boca = (t, x, pontas, meio) => curva(t, 1, [57 + x, pontas], [63.5 + x, meio], [70 + x, pontas], 1.2);

  const expressoes = {
    normal(t, m) {
      dois((l) => {
        olho(t, l, { olhar: [2 + m.olharX * l, 1 + m.olharY], fecho: m.fecho });
        const p = (a, b) => [mistura(a[0], b[0], m.fecho), mistura(a[1], b[1], m.fecho)];
        sobrancelha(t, l, -m.sobe, p([20, 14], [20, 14]), p([32, 9], [32, 11]), p([46, 12], [46, 12.8]));
      });
      boca(t, Math.round(m.olharX * 0.6), 54, 57);
    },
    piscar(t, m) {
      expressoes.normal(t, { ...m, fecho: m.fecho || 1 });
    },
    feliz(t, m) {
      dois((l) => {
        if (m.fecho > 0.4) olhoFechado(t, l);
        else t.area((x, y) => {
          const e = espelhar(x, l);
          return y <= 41 && ((e - 36) / 16.7) ** 2 + ((y - 40) / 16.7) ** 2 <= 1 && ((e - 36) / 13) ** 2 + ((y - 43) / 14.3) ** 2 > 1;
        }, 1);
        sobrancelha(t, l, -m.sobe, [20, 11], [32, 5], [46, 8]);
        for (const x of [17, 23, 29]) curva(t, l, [x, 52], [x + 1.5, 49], [x + 3, 46], 1.1);
      });
      const altura = 9.5 - Math.max(0, m.dy); // abre mais no alto do pulinho, como uma risada
      t.area((x, y) => y >= 47 && ((x - 63.5) / 8.5) ** 2 + ((y - 47) / altura) ** 2 <= 1, 1);
    },
    bravo(t, m) {
      dois((l) => {
        olho(t, l, { cy: 38, ry: 14.7, palpebra: [25 + m.aperto, 36 + m.aperto], olhar: [4 + m.olharX * l, 3], iris: [9, 10], fecho: m.fecho });
        const d = m.aperto + m.fecho * 3;
        curva(t, l, [16, 17 + d], [33, 22 + d], [52, 31 + d], 1.4, 2.8, 2.8);
      });
      boca(t, 0, 58, 55 - m.aperto * 0.4);
    },
    curioso(t, m) {
      const x = m.olharX, y = m.olharY, d = m.fecho * 3;
      olho(t, 1, { cy: 39, ry: 13.7, palpebra: [33, 33], olhar: [3 + x, 1], iris: [10, 11], fecho: m.fecho });
      sobrancelha(t, 1, d, [19, 25], [32, 23], [48, 26]);
      olho(t, -1, { cy: 36, rx: 17.7, ry: 16.7, olhar: [-1 - x, y], iris: [10.7, 11.7], fecho: m.fecho });
      sobrancelha(t, -1, d - m.sobe, [20, 11], [32, 4], [46, 8]);
      const cx = 63.5 + Math.round(x * 0.4), r = 4.2 + m.sobe * 0.2; // o "o" encolhe quando ele examina
      t.area((px, py) => (px - cx) ** 2 + (py - 56) ** 2 <= r * r, 1);
      t.area((px, py) => (px - cx) ** 2 + (py - 56) ** 2 <= (r - 2.2) ** 2, 0);
    },
    triste(t, m) {
      dois((l) => {
        olho(t, l, { cy: 36, ry: 14.7, palpebra: [32, 20], olhar: [2 + m.olharX * l, 2], tremor: m.tremor, fecho: m.fecho });
        // Limite de descida: a sobrancelha não pode passar da faixa amarela para a azul.
        sobrancelha(t, l, Math.min(1, m.fecho * 3 - m.sobe), [19, 13], [33, 9], [47, 3.8]);
      });
      boca(t, Math.round(m.tremor), 58, 54);
      if (m.lagrima <= 0) return;
      const r = 3.3 * Math.min(1, 0.4 + m.lagrima * 1.2), centro = 49 + m.lagrima * 14;
      const gota = (x, y, folga) => {
        const dx = Math.abs(x - 21), dy = y - centro, h = r * 8 / 3.3;
        return dy >= 0 ? dx * dx + dy * dy <= (r + folga) ** 2 : dy >= -h - folga && dx <= (r + folga) * (1 + dy / (h + folga));
      };
      t.area((x, y) => gota(x, y, 1.8), 0);
      t.area((x, y) => gota(x, y, 0), 1);
    },
  };

  function desenhar(nome, movimento) {
    const t = novaTela(), m = { ...PARADO, ...movimento };
    t.dx = Math.round(m.dx); t.dy = Math.round(m.dy);
    expressoes[nome](t, m);
    return t.pontos;
  }

  const api = { desenhar, nomes: Object.keys(expressoes) };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonComBoca = api;
})(this);
