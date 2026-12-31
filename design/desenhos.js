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

  function elipse(t, cx, cy, rx, ry, v) {
    t.area((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, v);
  }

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

  // palpebra: [altura no canto de fora, altura no canto de dentro]; corta o olho acima dela.
  function olho(t, lado, { cy = 37, rx = 16.7, ry = 15.7, palpebra, olhar = [2, 1], iris = [10.5, 11.5] } = {}) {
    const cx = 36;
    const noOlho = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const corte = (x) => (palpebra ? palpebra[0] + ((x - (cx - rx)) / (2 * rx)) * (palpebra[1] - palpebra[0]) : -1);
    const ix = cx + olhar[0], iy = cy + olhar[1];
    t.area((x, y) => { const e = espelhar(x, lado); return noOlho(e, y) && y >= corte(e); }, 1);
    t.area((x, y) => {
      const e = espelhar(x, lado);
      return noOlho(e, y) && y >= corte(e) + 2.5 && ((e - ix) / iris[0]) ** 2 + ((y - iy) / iris[1]) ** 2 <= 1;
    }, 0);
    const brilho = (dx, dy, r) => t.area((x, y) => {
      const e = espelhar(x, lado);
      return y >= corte(e) + 2.5 && (e - ix - dx) ** 2 + (y - iy - dy) ** 2 <= r * r;
    }, 1);
    brilho(-3, -4.5, 3.7);
    brilho(4, 5, 1.8);
  }

  const dois = (f) => { f(1); f(-1); };

  function cilios(t, lado) {
    curva(t, lado, [25, 24], [19, 21], [13, 20], 2, 1.5, 0.8);
    curva(t, lado, [21, 30], [16, 28], [12, 28], 1.6, 1.3, 0.8);
  }

  const expressoes = {
    normal(t) {
      dois((l) => { olho(t, l); curva(t, l, [20, 14], [32, 9], [46, 12], 1.2, 2.3, 2.3); });
      curva(t, 1, [57, 54], [63.5, 57], [70, 54], 1.2);
    },
    piscar(t) {
      dois((l) => {
        curva(t, l, [19, 38], [36, 43], [53, 38], 1.2, 2.3, 1.2);
        curva(t, l, [20, 18], [32, 14], [46, 17], 1.2, 2.3, 2.3);
      });
      curva(t, 1, [57, 54], [63.5, 57], [70, 54], 1.2);
    },
    feliz(t) {
      dois((l) => {
        // Meia-lua: um arco cheio menos outro um pouco mais baixo afina as pontas.
        t.area((x, y) => {
          const e = espelhar(x, l);
          return y <= 41 && ((e - 36) / 16.7) ** 2 + ((y - 40) / 16.7) ** 2 <= 1 && ((e - 36) / 13) ** 2 + ((y - 43) / 14.3) ** 2 > 1;
        }, 1);
        curva(t, l, [20, 11], [32, 5], [46, 8], 1.2, 2.3, 2.3);
        for (const x of [17, 23, 29]) curva(t, l, [x, 52], [x + 1.5, 49], [x + 3, 46], 1.1);
      });
      t.area((x, y) => y >= 47 && ((x - 63.5) / 8.5) ** 2 + ((y - 47) / 9.5) ** 2 <= 1, 1);
    },
    bravo(t) {
      dois((l) => {
        olho(t, l, { cy: 38, ry: 14.7, palpebra: [25, 36], olhar: [4, 3], iris: [9, 10] });
        curva(t, l, [16, 17], [33, 22], [52, 31], 1.4, 2.8, 2.8);
      });
      curva(t, 1, [57, 58], [63.5, 55], [70, 58], 1.2);
    },
    curioso(t) {
      olho(t, 1, { cy: 39, ry: 13.7, palpebra: [33, 33], olhar: [3, 1] });
      curva(t, 1, [19, 25], [32, 23], [48, 26], 1.2, 2.3, 2.3);
      olho(t, -1, { cy: 36, rx: 17.7, ry: 16.7, olhar: [-1, 0], iris: [10.7, 11.7] });
      curva(t, -1, [20, 11], [32, 4], [46, 8], 1.2, 2.3, 2.3);
      elipse(t, 63.5, 56, 4.2, 4.2, 1);
      elipse(t, 63.5, 56, 2, 2, 0);
    },
    triste(t) {
      dois((l) => {
        olho(t, l, { cy: 36, ry: 14.7, palpebra: [32, 20], olhar: [2, 2] });
        curva(t, l, [19, 23], [33, 17], [46, 9], 1.2, 2.3, 2.3);
      });
      // Lágrima só de um lado, com contorno apagado para se separar do olho.
      const gota = (x, y, folga) => {
        const dx = Math.abs(x - 21), dy = y - 56;
        return dy >= 0 ? dx * dx + dy * dy <= (3.3 + folga) ** 2 : dy >= -8 - folga && dx <= (3.3 + folga) * (1 + dy / (8 + folga));
      };
      t.area((x, y) => gota(x, y, 1.8), 0);
      t.area((x, y) => gota(x, y, 0), 1);
      curva(t, 1, [57, 58], [63.5, 54], [70, 58], 1.2);
    },
  };

  const variantes = {
    'normal com cílios'(t) { expressoes.normal(t); dois((l) => cilios(t, l)); },
  };

  function desenhar(nome) {
    const t = novaTela();
    (expressoes[nome] || variantes[nome])(t);
    return t.pontos;
  }

  const api = { L, A, desenhar, nomes: Object.keys(expressoes), variantes: Object.keys(variantes) };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Ron = api;
})(this);
