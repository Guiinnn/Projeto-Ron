// Desenhos das expressões do Ron em 128x64 pontos, cada um aceso (1) ou apagado (0).
// Serve para planejar o visual. Não é o código que roda na placa.
(function (raiz) {
  const L = 128, A = 64;

  function novaTela() {
    const pontos = new Uint8Array(L * A);
    const tela = { pontos, dx: 0, dy: 0 }; // dx e dy deslocam o rosto inteiro
    const por = (x, y, v) => { x += tela.dx; y += tela.dy; if (x >= 0 && x < L && y >= 0 && y < A) pontos[y * L + x] = v; };
    const area = (dentro, v) => {
      for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) if (dentro(x, y)) por(x, y, v);
    };
    return Object.assign(tela, { por, area });
  }

  // lado 1 = olho esquerdo da tela; -1 = direito, espelhado.
  const espelhar = (x, lado) => (lado === 1 ? x : L - 1 - x);

  // Curva suave que passa pelos três pontos; o raio pode mudar do começo ao fim.
  function curva(t, lado, [x0, y0], [xm, ym], [x1, y1], r0, rm = r0, r1 = r0, v = 1) {
    const cx = 2 * xm - (x0 + x1) / 2, cy = 2 * ym - (y0 + y1) / 2;
    for (let i = 0; i <= 200; i++) {
      const p = i / 200, q = 1 - p;
      const x = q * q * x0 + 2 * q * p * cx + p * p * x1;
      const y = q * q * y0 + 2 * q * p * cy + p * p * y1;
      const r = p < 0.5 ? r0 + (rm - r0) * p * 2 : rm + (r1 - rm) * (p - 0.5) * 2;
      for (let py = Math.floor(y - r); py <= y + r + 1; py++)
        for (let px = Math.floor(x - r); px <= x + r + 1; px++)
          if ((px - x) ** 2 + (py - y) ** 2 <= r * r) t.por(espelhar(px, lado), py, v);
    }
  }

  const mistura = (a, b, p) => a + (b - a) * p;
  const olhoFechado = (t, l) => curva(t, l, [15, 41], [34, 48.5], [53, 41], 1.4, 2.8, 1.4);

  // palpebra: [altura no canto de fora, no canto de dentro]; corta o olho acima dela.
  // fecho: 0 é aberto, 1 é fechado.
  // bochecha: altura da pálpebra de baixo no meio do olho; sobe como num sorriso.
  function olho(t, lado, { cy = 40, rx = 19.7, ry = 19.7, palpebra, bochecha, olhar = [2, 1], iris = [13, 14.3], brilho = 4.7, brilhoEm = [-4, -5], fecho = 0 } = {}) {
    if (fecho >= 0.85) return olhoFechado(t, lado);
    const cx = 34, ix = cx + olhar[0], iy = cy + olhar[1];
    const linha = (x) => 48.5 - ((x - cx) / 19) ** 2 * 7.5; // onde as pálpebras se encontram
    const topoAberto = (x) => (palpebra ? palpebra[0] + ((x - (cx - rx)) / (2 * rx)) * (palpebra[1] - palpebra[0]) : cy - ry);
    const baseAberta = (x) => (bochecha ? bochecha + ((x - cx) / rx) ** 2 * 5 : cy + ry);
    const topo = (x) => (fecho ? mistura(topoAberto(x), linha(x) - 2, fecho) : palpebra ? topoAberto(x) : -99);
    const base = (x) => (fecho ? mistura(baseAberta(x), linha(x) + 3, fecho) : bochecha ? baseAberta(x) : 99);
    // folga: espessura do contorno deixado nas pálpebras.
    const dentro = (x, y, folga) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && y >= topo(x) + folga && y <= base(x) - folga;
    const pintar = (forma, folga, v) => t.area((x, y) => { const e = espelhar(x, lado); return dentro(e, y, folga) && forma(e, y); }, v);
    const bola = (dx, dy, r) => (x, y) => (x - ix - dx) ** 2 + (y - iy - dy) ** 2 <= r * r;
    pintar(() => true, 0, 1);
    pintar((x, y) => ((x - ix) / iris[0]) ** 2 + ((y - iy) / iris[1]) ** 2 <= 1, 2.5, 0);
    pintar(bola(...brilhoEm, brilho), 2.5, 1);
    pintar(bola(5, 6, brilho < 4 ? 1.8 : 2.5), 2.5, 1);
  }

  const dois = (f) => { f(1); f(-1); };
  const sobrancelha = (t, l, fora, meio, dentro) => curva(t, l, fora, meio, dentro, 1.4, 2.8, 2.8);

  // As linhas 0 a 15 da tela do usuário são amarelas e o resto é azul. Cada sobrancelha fica inteira
  // de um lado só, até quando desce na piscada; por isso ela tem um limite de descida.

  // Símbolos de quadrinhos: ajudam a ler a emoção sem a boca.
  function simbolo(t, x0, y0, linhas) {
    linhas.forEach((linha, y) => [...linha].forEach((c, x) => { if (c === '#') t.por(x0 + x, y0 + y, 1); }));
  }
  const VEIA = ['..##...##..', '..##...##..', '####...####', '####...####', '...........', '...........', '...........',
    '####...####', '####...####', '..##...##..', '..##...##..'];
  const DUVIDA = ['.#####.', '#######', '##...##', '.....##', '...####', '..####.', '..##...', '.......', '..##...', '..##...'];

  // m é o movimento do instante. Sem ele, sai o desenho parado que o usuário aprovou.
  // olharX, olharY: para onde olha; sobe: sobrancelhas; fecho: pálpebras; os demais são de cada rosto.
  const PARADO = { olharX: 0, olharY: 0, sobe: 0, fecho: 0, dx: 0, dy: 0, simbolo: true, simboloY: 0, lagrima: 0.5, tremor: 0, aperto: 0 };

  const expressoes = {
    normal(t, m) {
      dois((l) => {
        olho(t, l, { olhar: [1 + m.olharX * l, m.olharY], iris: [14.3, 15.6], brilho: 5.6, brilhoEm: [-4, -4.5], fecho: m.fecho });
        const p = (aberto, fechado) => [mistura(aberto[0], fechado[0], m.fecho), mistura(aberto[1], fechado[1], m.fecho) - m.sobe];
        sobrancelha(t, l, p([17, 13], [18, 13.6]), p([29, 6.5], [30, 9.5]), p([45, 9], [45, 12]));
      });
    },
    piscar(t, m) {
      expressoes.normal(t, { ...m, fecho: m.fecho || 1 });
    },
    feliz(t, m) {
      dois((l) => {
        // Meia-lua: um arco cheio menos outro um pouco mais baixo afina as pontas.
        if (m.fecho > 0.4) olhoFechado(t, l);
        else t.area((x, y) => {
          const e = espelhar(x, l);
          return y <= 45 && ((e - 34) / 19.7) ** 2 + ((y - 43) / 19.7) ** 2 <= 1 && ((e - 34) / 15) ** 2 + ((y - 47) / 16.7) ** 2 > 1;
        }, 1);
        const s = m.sobe;
        sobrancelha(t, l, [17, 11.4 - s], [29, 4.5 - s], [45, 7 - s]);
        if (m.simbolo) for (const x of [14, 21, 28]) curva(t, l, [x, 59], [x + 2, 55.5], [x + 4, 52], 1.4);
      });
    },
    bravo(t, m) {
      dois((l) => {
        olho(t, l, { cy: 41, ry: 18.7, palpebra: [26 + m.aperto, 42 + m.aperto], bochecha: 57 - m.aperto, olhar: [5 + m.olharX * l, 5], iris: [10, 11], brilho: 3.6, fecho: m.fecho });
        const d = m.aperto + m.fecho * 3;
        curva(t, l, [11, 18 + d], [31, 24 + d], [53, 35 + d], 1.8, 3.4, 3.4);
      });
      if (m.simbolo) simbolo(t, 116, 1, VEIA);
    },
    curioso(t, m) {
      const x = m.olharX, y = m.olharY, d = m.fecho * 3;
      olho(t, 1, { cy: 42, ry: 17.7, palpebra: [36, 34], bochecha: 56, olhar: [5 + x, y], iris: [12, 13], brilho: 3.6, brilhoEm: [-4, 0], fecho: m.fecho });
      sobrancelha(t, 1, [15, 28 + d], [31, 24 + d], [50, 28 + d]);
      olho(t, -1, { cy: 41, rx: 20.7, ry: 20.7, olhar: [-4 - x, -3 + y], iris: [12.5, 13.5], fecho: m.fecho });
      const s = Math.max(-2, m.sobe - d);
      sobrancelha(t, -1, [18, 12 - s], [30, 4.5 - s], [46, 10 - s]);
      if (m.simbolo) simbolo(t, 118, 3 + m.simboloY, DUVIDA);
    },
    triste(t, m) {
      dois((l) => {
        olho(t, l, { cy: 42, ry: 18.7, palpebra: [39, 21], olhar: [3 + m.olharX * l, 2 + m.olharY], iris: [13.8, 14.6], brilho: 5.6, brilhoEm: [-4 + m.tremor, -5], fecho: m.fecho });
        const s = Math.max(-1, m.sobe - m.fecho * 3);
        sobrancelha(t, l, [15, 12.8 - s], [31, 9 - s], [47, 4 - s]);
      });
      if (m.lagrima <= 0) return;
      // Lágrima só de um lado, com contorno apagado para se separar do olho. Cresce e depois cai.
      const r = 3.8 * Math.min(1, 0.4 + m.lagrima * 1.2), centro = 50 + m.lagrima * 14;
      const gota = (x, y, folga) => {
        const dx = Math.abs(x - 15), dy = y - centro, h = r * 9 / 3.8;
        return dy >= 0 ? dx * dx + dy * dy <= (r + folga) ** 2 : dy >= -h - folga && dx <= (r + folga) * (1 + dy / (h + folga));
      };
      t.area((x, y) => gota(x, y, 1.8), 0);
      t.area((x, y) => gota(x, y, 0), 1);
    },
  };

  function desenhar(nome, movimento) {
    const t = novaTela();
    const m = { ...PARADO, ...movimento };
    t.dx = Math.round(m.dx); t.dy = Math.round(m.dy);
    expressoes[nome](t, m);
    return t.pontos;
  }

  const ferramentas = { novaTela, espelhar, curva, mistura, PARADO };
  const api = { L, A, desenhar, nomes: Object.keys(expressoes), ferramentas };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Ron = api;
})(this);
