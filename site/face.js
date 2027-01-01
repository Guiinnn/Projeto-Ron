// O rosto do Ron em traços lisos. Usa as medidas e os movimentos de design/, mas cada rosto vira uma lista
// de números: misturar duas listas transforma uma expressão na outra sem corte.
(function (raiz) {
  const noNode = typeof module !== 'undefined';
  const { PARADO } = (noNode ? require('../design/desenhos.js') : raiz.Ron).ferramentas;
  const animacao = noNode ? require('../design/animacao.js') : raiz.RonAnimado;
  const mistura = (a, b, p) => a + (b - a) * p;
  const CICLO_DO_SONO = 4;

  // Olho visto do lado esquerdo; o direito é espelhado na hora de pintar.
  function olho({ cx, cy, rx, ry = rx, palpebra, base, curva = 0, ix, iy, iris, folga = 2.5, brilho, brilho2, fecho, linha }) {
    const topo = palpebra || [cy - ry - 3, cy - ry - 3];
    return [cx, cy, rx, ry, topo[0], topo[1], base ?? cy + ry + 3, curva, ix, iy, iris[0], iris[1], folga, ...brilho, ...brilho2, fecho, linha[0], linha[1]];
  }
  const LINHA = { 'sem-boca': [48.5, 7.5], 'com-boca': [43, 5] };
  const semBoca = (o) => olho({ cx: 34, cy: 40, rx: 19.7, linha: LINHA['sem-boca'], brilho2: o.brilho[2] < 4 ? [5, 6, 1.8] : [5, 6, 2.5], ...o });
  const comBoca = (o) => olho({ cx: 36, cy: 37, rx: 16.7, ry: 15.7, linha: LINHA['com-boca'], brilho: [-3, -4.5, 3.7], brilho2: [4, 5, 1.8], ...o });
  // azul: 1 quando a sobrancelha desce para a parte azul da tela do Ron.
  const sobrancelha = (fora, meio, dentro, raios, azul = 0) => [...fora, ...meio, ...dentro, ...raios, azul];
  // Boca: centro, meia largura, quanto o lábio de cima e o de baixo se curvam, traço, preenchimento, arredondamento e presença.
  const SEM = [63.5, 55, 3, 0, 1, 1, 0, 0, 0];
  const linhaBoca = (x, pontas, meio) => [63.5 + x, pontas, 6.5, meio - pontas, meio - pontas, 2.4, 0, 0, 1];
  const simbolos = (o = {}) => [o.marcas || 0, o.veia || 0, o.duvida || 0, o.duvidaY || 0, o.lagrima || 0, o.gota ?? 0.5, o.z1 || 0, o.z2 || 0, o.z3 || 0];

  const ROSTOS = {
    'sem-boca': {
      normal(m) {
        const f = m.fecho, s = m.sobe, G = [1.4, 2.8, 2.8];
        const um = (l) => semBoca({ ix: 35 + m.olharX * l, iy: 40 + m.olharY, iris: [14.3, 15.6], brilho: [-4, -4.5, 5.6], fecho: f });
        const b = sobrancelha([mistura(17, 18, f), mistura(13, 13.6, f) - s], [mistura(29, 30, f), mistura(6.5, 9.5, f) - s], [45, mistura(9, 12, f) - s], G);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: SEM, simbolos: simbolos() };
      },
      feliz(m) {
        const s = m.sobe, o = semBoca({ cy: 43, base: 45, ix: 34, iy: 47, iris: [15, 16.7], folga: 0, brilho: [-4, -5, 0], brilho2: [5, 6, 0], fecho: m.fecho });
        const b = sobrancelha([17, 11.4 - s], [29, 4.5 - s], [45, 7 - s], [1.4, 2.8, 2.8]);
        return { olhos: [o, o], sobrancelhas: [b, b], boca: SEM, simbolos: simbolos({ marcas: 1 }) };
      },
      bravo(m) {
        const a = m.aperto, d = a + m.fecho * 3;
        const um = (l) => semBoca({ cy: 41, ry: 18.7, palpebra: [26 + a, 42 + a], base: 57 - a, curva: 5, ix: 39 + m.olharX * l, iy: 46, iris: [10, 11], brilho: [-4, -5, 3.6], fecho: m.fecho });
        const b = sobrancelha([11, 18 + d], [31, 24 + d], [53, 35 + d], [1.8, 3.4, 3.4], 1);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: SEM, simbolos: simbolos({ veia: m.simbolo ? 1 : 0 }) };
      },
      curioso(m) {
        const x = m.olharX, y = m.olharY, d = m.fecho * 3, s = Math.max(-2, m.sobe - d);
        return {
          olhos: [
            semBoca({ cy: 42, ry: 17.7, palpebra: [36, 34], base: 56, curva: 5, ix: 39 + x, iy: 42 + y, iris: [12, 13], brilho: [-4, 0, 3.6], fecho: m.fecho }),
            semBoca({ cy: 41, rx: 20.7, ry: 20.7, ix: 30 - x, iy: 38 + y, iris: [12.5, 13.5], brilho: [-4, -5, 4.7], fecho: m.fecho })],
          sobrancelhas: [sobrancelha([15, 28 + d], [31, 24 + d], [50, 28 + d], [1.4, 2.8, 2.8], 1), sobrancelha([18, 12 - s], [30, 4.5 - s], [46, 10 - s], [1.4, 2.8, 2.8])],
          boca: SEM, simbolos: simbolos({ duvida: 1, duvidaY: m.simboloY }),
        };
      },
      triste(m) {
        const s = Math.max(-1, m.sobe - m.fecho * 3);
        const um = (l) => semBoca({ cy: 42, ry: 18.7, palpebra: [39, 21], ix: 37 + m.olharX * l, iy: 44 + m.olharY, iris: [13.8, 14.6], brilho: [-4 + m.tremor, -5, 5.6], fecho: m.fecho });
        const b = sobrancelha([15, 12.8 - s], [31, 9 - s], [47, 4 - s], [1.4, 2.8, 2.8]);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: SEM, simbolos: simbolos({ lagrima: 1, gota: m.lagrima }) };
      },
    },
    'com-boca': {
      normal(m) {
        const f = m.fecho, s = m.sobe;
        const um = (l) => comBoca({ ix: 38 + m.olharX * l, iy: 38 + m.olharY, iris: [10.5, 11.5], fecho: f });
        const b = sobrancelha([20, 14 - s], [32, mistura(9, 11, f) - s], [46, mistura(12, 12.8, f) - s], [1.2, 2.3, 2.3]);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: linhaBoca(m.olharX * 0.6, 54, 57), simbolos: simbolos() };
      },
      feliz(m) {
        const s = m.sobe, o = comBoca({ cy: 40, ry: 16.7, base: 41, ix: 36, iy: 43, iris: [13, 14.3], folga: 0, brilho: [-3, -4.5, 0], brilho2: [4, 5, 0], fecho: m.fecho });
        const b = sobrancelha([20, 11 - s], [32, 5 - s], [46, 8 - s], [1.2, 2.3, 2.3]);
        return { olhos: [o, o], sobrancelhas: [b, b], boca: [63.5, 47, 8.5, 0, 9.5 - Math.max(0, m.dy), 1, 1, 1, 1], simbolos: simbolos({ marcas: 1 }) };
      },
      bravo(m) {
        const a = m.aperto, d = a + m.fecho * 3;
        const um = (l) => comBoca({ cy: 38, ry: 14.7, palpebra: [25 + a, 36 + a], ix: 40 + m.olharX * l, iy: 41, iris: [9, 10], fecho: m.fecho });
        const b = sobrancelha([16, 17 + d], [33, 22 + d], [52, 31 + d], [1.4, 2.8, 2.8], 1);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: linhaBoca(0, 58, 55 - a * 0.4), simbolos: simbolos() };
      },
      curioso(m) {
        const x = m.olharX, y = m.olharY, d = m.fecho * 3, r = 3.2 + m.sobe * 0.2;
        return {
          olhos: [
            comBoca({ cy: 39, ry: 13.7, palpebra: [33, 33], ix: 39 + x, iy: 40, iris: [10, 11], fecho: m.fecho }),
            comBoca({ cy: 36, rx: 17.7, ry: 16.7, ix: 35 - x, iy: 36 + y, iris: [10.7, 11.7], fecho: m.fecho })],
          sobrancelhas: [sobrancelha([19, 25 + d], [32, 23 + d], [48, 26 + d], [1.2, 2.3, 2.3], 1), sobrancelha([20, 11 + d - m.sobe], [32, 4 + d - m.sobe], [46, 8 + d - m.sobe], [1.2, 2.3, 2.3])],
          boca: [63.5 + x * 0.4, 56, r, -r, r, 2.2, 0, 1, 1], simbolos: simbolos(),
        };
      },
      triste(m) {
        const d = Math.min(1, m.fecho * 3 - m.sobe);
        const um = (l) => comBoca({ cy: 36, ry: 14.7, palpebra: [32, 20], ix: 38 + m.olharX * l, iy: 38, iris: [10.5, 11.5], brilho: [-3 + m.tremor, -4.5, 3.7], fecho: m.fecho });
        const b = sobrancelha([19, 13 + d], [33, 9 + d], [47, 3.8 + d], [1.2, 2.3, 2.3]);
        return { olhos: [um(1), um(-1)], sobrancelhas: [b, b], boca: linhaBoca(m.tremor, 58, 54), simbolos: simbolos({ lagrima: 1, gota: m.lagrima }) };
      },
    },
  };

  function dormindo(s, tema) {
    const c = s % CICLO_DO_SONO, ar = (1 - Math.cos((c / CICLO_DO_SONO) * 2 * Math.PI)) / 2;
    const m = { ...PARADO, fecho: 1, sobe: -1 + ar * 2 }, r = ROSTOS[tema].normal(m);
    if (tema === 'com-boca') { const ry = 1.4 + 2.4 * ar; r.boca = [63.5, 56, 2 + 1.2 * ar, -ry, ry, 2, 1 - ar, 1, 1]; }
    const vez = (quando) => (c >= quando && c < 3.6 ? 1 : 0);
    r.simbolos = simbolos({ z1: vez(0.5), z2: vez(1.2), z3: vez(1.9) });
    return { ...r, m, ar };
  }

  // Diz como o rosto está agora. chave muda quando é hora de passar para outro rosto.
  function rostoDoEstado({ modo, tema, expressao }, s) {
    if (modo === 'cochilo' || modo === 'dormindo' || modo === 'apagado') return { chave: 'sono', ...dormindo(s, tema) };
    const [nome, movimento] = animacao.quadro(modo === 'demonstracao' ? 'sequencia' : expressao, s, (n, m) => [n, m]);
    const m = { ...PARADO, ...movimento };
    return { chave: nome, ...ROSTOS[tema][nome === 'piscar' ? 'normal' : nome](m), m, ar: 0 };
  }

  const emLista = (r) => [...r.olhos[0], ...r.olhos[1], ...r.sobrancelhas[0], ...r.sobrancelhas[1], ...r.boca, ...r.simbolos, r.m.dx, r.m.dy];
  const T_OLHO = 22, T_SOBRANCELHA = 10, T_BOCA = 9;

  const AMARELO = [255, 210, 31], AZUL = [79, 195, 255];
  const cor = (p) => `rgb(${AMARELO.map((a, i) => Math.round(mistura(a, AZUL[i], p))).join()})`;

  function pintarOlho(x, v) {
    const [cx, cy, rx, ry, topoFora, topoDentro, baseMeio, baseCurva, ix, iy, irx, iry, folga, b1x, b1y, b1r, b2x, b2y, b2r, fecho, linhaY, linhaCurva] = v;
    // O contorno do olho já cortado pelas pálpebras; recuo deixa a borda acesa em volta da íris.
    const caminho = (recuo) => {
      const cima = [], baixo = [];
      for (let i = 0; i <= 48; i++) {
        const u = -Math.cos((i / 48) * Math.PI), e = Math.sqrt(1 - u * u) * ry, linha = linhaY - u * u * linhaCurva;
        const a = Math.max(cy - e, mistura(mistura(topoFora, topoDentro, (u + 1) / 2), linha - 2.2, fecho) + recuo);
        const b = Math.min(cy + e, mistura(baseMeio + u * u * baseCurva, linha + 2.8, fecho) - recuo);
        if (a <= b) { cima.push([cx + u * rx, a]); baixo.unshift([cx + u * rx, b]); }
      }
      x.beginPath();
      for (const [px, py] of [...cima, ...baixo]) x.lineTo(px, py);
      x.closePath();
      return cima.length > 1;
    };
    const oval = (ox, oy, a, b) => { x.beginPath(); x.ellipse(ox, oy, Math.max(0, a), Math.max(0, b), 0, 0, 7); x.fill(); };
    if (!caminho(0)) return;
    x.fillStyle = cor(1); x.fill();
    x.save();
    if (caminho(folga)) {
      x.clip();
      x.globalCompositeOperation = 'destination-out'; oval(ix, iy, irx, iry);
      x.globalCompositeOperation = 'source-over'; oval(ix + b1x, iy + b1y, b1r, b1r); oval(ix + b2x, iy + b2y, b2r, b2r);
    }
    x.restore();
  }

  function pintarSobrancelha(x, [x0, y0, xm, ym, x1, y1, r0, rm, r1, azul]) {
    const cx = 2 * xm - (x0 + x1) / 2, cy = 2 * ym - (y0 + y1) / 2;
    x.fillStyle = cor(azul); x.beginPath();
    for (let i = 0; i <= 44; i++) {
      const p = i / 44, q = 1 - p, r = p < 0.5 ? mistura(r0, rm, p * 2) : mistura(rm, r1, p * 2 - 1);
      const px = q * q * x0 + 2 * q * p * cx + p * p * x1, py = q * q * y0 + 2 * q * p * cy + p * p * y1;
      x.moveTo(px + r, py); x.arc(px, py, r, 0, 7);
    }
    x.fill();
  }

  function pintarBoca(x, [cx, cy, largura, cima, baixo, traco, cheio, redondo, presenca], luz) {
    if (presenca < 0.02) return;
    const perfil = (u) => mistura(1 - u * u, Math.sqrt(1 - u * u), redondo);
    x.beginPath();
    for (let i = 0; i <= 24; i++) { const u = -Math.cos((i / 24) * Math.PI); x.lineTo(cx + u * largura, cy + cima * perfil(u)); }
    for (let i = 24; i >= 0; i--) { const u = -Math.cos((i / 24) * Math.PI); x.lineTo(cx + u * largura, cy + baixo * perfil(u)); }
    x.closePath();
    x.lineWidth = traco; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = x.fillStyle = cor(1);
    x.globalAlpha = luz * presenca; x.stroke();
    x.globalAlpha = luz * presenca * cheio; x.fill();
    x.globalAlpha = luz;
  }

  function pintarSimbolos(x, [marcas, veia, duvida, duvidaY, lagrima, gota, z1, z2, z3], temBoca, luz) {
    const traco = (pontos, largura) => { x.lineWidth = largura; x.lineJoin = x.lineCap = 'round'; x.beginPath(); for (const [a, b] of pontos) x.lineTo(a, b); x.stroke(); };
    const com = (alfa, tinta, f) => { if (alfa < 0.02) return; x.globalAlpha = luz * Math.min(1, alfa); x.strokeStyle = x.fillStyle = cor(tinta); f(); x.globalAlpha = luz; };
    com(marcas, 1, () => {
      for (const l of [1, -1]) for (let i = 0; i < 3; i++) {
        const px = mistura(14 + i * 7, 17 + i * 6, temBoca), k = (v) => (l === 1 ? v : 127 - v);
        traco([[k(px), mistura(59, 52, temBoca)], [k(px + mistura(4, 3, temBoca)), mistura(52, 46, temBoca)]], mistura(2.8, 2.2, temBoca));
      }
    });
    com(veia, 0, () => {
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) traco([[116 + a * 2.6, 7.5 + b * 5], [116 + a * 2.6, 7.5 + b * 2.4], [116 + a * 5.4, 7.5 + b * 2.4]], 1.7);
    });
    com(duvida, 0, () => {
      const y = 3.5 + duvidaY;
      x.lineWidth = 1.9; x.lineCap = 'round'; x.beginPath(); x.arc(117, y + 2.6, 2.8, Math.PI, Math.PI * 2.4); x.quadraticCurveTo(117, y + 5.6, 117, y + 7); x.stroke();
      x.beginPath(); x.arc(117, y + 10, 1.2, 0, 7); x.fill();
    });
    const Z = (px, py, n, w) => traco([[px, py], [px + n, py], [px, py + n], [px + n, py + n]], w);
    com(z1, 0, () => Z(107, 13, 3, 1.1)); com(z2, 0, () => Z(111, 6.5, 4, 1.3)); com(z3, 0, () => Z(116, 0.5, 5, 1.5));
    if (lagrima > 0.02 && gota > 0.01) {
      // Cresce no canto do olho e depois cai. O contorno vazio separa a lágrima do olho.
      const cx = mistura(15, 21, temBoca), r = mistura(3.8, 3.3, temBoca) * Math.min(1, 0.4 + gota * 1.2) * lagrima, cy = mistura(50, 49, temBoca) + gota * 14;
      const forma = (g) => { x.beginPath(); x.arc(cx, cy, r + g, -0.35, Math.PI + 0.35); x.quadraticCurveTo(cx - r * 0.35, cy - r * 1.3, cx, cy - r * 2.4 - g); x.quadraticCurveTo(cx + r * 0.35, cy - r * 1.3, cx + (r + g) * Math.cos(0.35), cy - (r + g) * Math.sin(0.35)); x.fill(); };
      x.globalCompositeOperation = 'destination-out'; forma(1.6);
      x.globalCompositeOperation = 'source-over'; x.fillStyle = cor(1); forma(0);
    }
  }

  // Pinta uma lista de números no quadro x, em unidades de 128 x 64 já escaladas por quem chama.
  function pintar(x, lista, luz = 1) {
    let i = 0;
    const pegar = (n) => lista.slice(i, (i += n));
    const olhos = [pegar(T_OLHO), pegar(T_OLHO)], sob = [pegar(T_SOBRANCELHA), pegar(T_SOBRANCELHA)], boca = pegar(T_BOCA), simb = pegar(9), [dx, dy] = pegar(2);
    if (luz < 0.01) return;
    x.save(); x.globalAlpha = luz; x.translate(0.5 + dx, 0.5 + dy);
    for (const l of [0, 1]) {
      x.save();
      if (l) { x.translate(127, 0); x.scale(-1, 1); }
      pintarOlho(x, olhos[l]); pintarSobrancelha(x, sob[l]);
      x.restore();
    }
    pintarBoca(x, boca, luz); pintarSimbolos(x, simb, boca[8], luz);
    x.restore();
  }

  // Guarda o que está na tela e leva até o rosto novo aos poucos.
  function criarAnimador() {
    let atual = null, partida = null, chave = '', inicio = 0, duracao = 0.5;
    return (estado, s, agora, passo) => {
      const r = rostoDoEstado(estado, s), alvo = emLista(r), nova = `${r.chave} ${estado.tema}`;
      if (!atual) { atual = alvo; chave = nova; }
      if (nova !== chave) { duracao = r.chave === 'sono' ? 1.1 : 0.5; partida = atual; inicio = agora; chave = nova; }
      let meta = alvo;
      if (partida) {
        const p = Math.min(1, (agora - inicio) / duracao), k = p * p * (3 - 2 * p);
        meta = alvo.map((v, i) => mistura(partida[i], v, k));
        if (p === 1) partida = null;
      }
      const k = 1 - Math.exp(-passo * 32); // alisa os 25 quadros por segundo do movimento original
      atual = atual.map((v, i) => mistura(v, meta[i], k));
      return { lista: atual, nome: r.chave, m: r.m, ar: r.ar };
    };
  }

  const parado = (nome, tema) => emLista({ ...ROSTOS[tema][nome === 'piscar' ? 'normal' : nome]({ ...PARADO, fecho: nome === 'piscar' ? 1 : 0 }), m: PARADO });
  const api = { criarAnimador, pintar, parado, rostoDoEstado, emLista };
  if (noNode) module.exports = api; else raiz.RonFace = api;
})(this);
