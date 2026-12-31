// Desenhos das expressões do Ron em 128x64 pontos, cada um aceso (1) ou apagado (0).
// Serve para planejar o visual. Não é o código que roda na placa.
(function (raiz) {
  const L = 128, A = 64;

  function novaTela() {
    const pontos = new Uint8Array(L * A);
    const por = (x, y, v) => { if (x >= 0 && x < L && y >= 0 && y < A) pontos[y * L + x] = v; };
    const area = (dentro, v) => {
      for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) if (dentro(x, y)) por(x, y, v);
    };
    return { pontos, por, area };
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

  // palpebra: [altura no canto de fora, no canto de dentro]; corta o olho acima dela.
  // bochecha: altura da pálpebra de baixo no meio do olho; sobe como num sorriso.
  function olho(t, lado, { cy = 40, rx = 19.7, ry = 19.7, palpebra, bochecha, olhar = [2, 1], iris = [13, 14.3], brilho = 4.7, brilhoEm = [-4, -5] } = {}) {
    const cx = 34, ix = cx + olhar[0], iy = cy + olhar[1];
    const topo = (x) => (palpebra ? palpebra[0] + ((x - (cx - rx)) / (2 * rx)) * (palpebra[1] - palpebra[0]) : -99);
    const base = (x) => (bochecha ? bochecha + ((x - cx) / rx) ** 2 * 5 : 99);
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

  // Símbolos de quadrinhos: ajudam a ler a emoção sem a boca.
  function simbolo(t, x0, y0, linhas) {
    linhas.forEach((linha, y) => [...linha].forEach((c, x) => { if (c === '#') t.por(x0 + x, y0 + y, 1); }));
  }
  const VEIA = ['..##...##..', '..##...##..', '####...####', '####...####', '...........', '...........', '...........',
    '####...####', '####...####', '..##...##..', '..##...##..'];
  const DUVIDA = ['.#####.', '#######', '##...##', '.....##', '...####', '..####.', '..##...', '.......', '..##...', '..##...'];

  const expressoes = {
    normal(t) {
      dois((l) => { olho(t, l, { olhar: [1, 0], iris: [14.3, 15.6], brilho: 5.6, brilhoEm: [-4, -4.5] });
        sobrancelha(t, l, [17, 13], [29, 6.5], [45, 9]); });
    },
    piscar(t) {
      dois((l) => {
        curva(t, l, [15, 41], [34, 48.5], [53, 41], 1.4, 2.8, 1.4);
        sobrancelha(t, l, [18, 21], [30, 15], [45, 17]);
      });
    },
    feliz(t) {
      dois((l) => {
        // Meia-lua: um arco cheio menos outro um pouco mais baixo afina as pontas.
        t.area((x, y) => {
          const e = espelhar(x, l);
          return y <= 45 && ((e - 34) / 19.7) ** 2 + ((y - 43) / 19.7) ** 2 <= 1 && ((e - 34) / 15) ** 2 + ((y - 47) / 16.7) ** 2 > 1;
        }, 1);
        sobrancelha(t, l, [17, 12], [29, 4.5], [45, 7]);
        for (const x of [14, 21, 28]) curva(t, l, [x, 59], [x + 2, 55.5], [x + 4, 52], 1.4);
      });
    },
    bravo(t) {
      dois((l) => {
        olho(t, l, { cy: 41, ry: 18.7, palpebra: [26, 42], bochecha: 57, olhar: [5, 5], iris: [10, 11], brilho: 3.6 });
        curva(t, l, [11, 16], [31, 23], [53, 35], 1.8, 3.4, 3.4);
      });
      simbolo(t, 116, 1, VEIA);
    },
    curioso(t) {
      olho(t, 1, { cy: 42, ry: 17.7, palpebra: [36, 34], bochecha: 56, olhar: [5, 0], iris: [12, 13], brilho: 3.6, brilhoEm: [-4, 0] });
      sobrancelha(t, 1, [15, 28], [31, 24], [50, 28]);
      olho(t, -1, { cy: 41, rx: 20.7, ry: 20.7, olhar: [-4, -3], iris: [12.5, 13.5] });
      sobrancelha(t, -1, [18, 12], [30, 4.5], [46, 10]);
      simbolo(t, 118, 3, DUVIDA);
    },
    triste(t) {
      dois((l) => {
        olho(t, l, { cy: 42, ry: 18.7, palpebra: [39, 21], olhar: [3, 2], iris: [13.8, 14.6], brilho: 5.6 });
        sobrancelha(t, l, [14, 28], [30, 18], [47, 6]);
      });
      // Lágrima só de um lado, com contorno apagado para se separar do olho.
      const gota = (x, y, folga) => {
        const dx = Math.abs(x - 15), dy = y - 57;
        return dy >= 0 ? dx * dx + dy * dy <= (3.8 + folga) ** 2 : dy >= -9 - folga && dx <= (3.8 + folga) * (1 + dy / (9 + folga));
      };
      t.area((x, y) => gota(x, y, 1.8), 0);
      t.area((x, y) => gota(x, y, 0), 1);
    },
  };

  function desenhar(nome) {
    const t = novaTela();
    expressoes[nome](t);
    return t.pontos;
  }

  const api = { L, A, desenhar, nomes: Object.keys(expressoes) };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Ron = api;
})(this);
