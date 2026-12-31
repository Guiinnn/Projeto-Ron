// O corpo do Ron em 3D: cada peça é uma fórmula de distância, transformada em malha quando a página abre.
// Assim o modelo ocupa poucos KB na placa. Unidades: a cabeça tem cerca de 2,5 de largura; y para cima, z para quem olha.
(function (raiz) {
  const { hypot, abs, min, max, sin, exp, sqrt } = Math;
  const limitar = (v, a, b) => max(a, min(b, v));
  const suave = (a, b, v) => { const p = limitar((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  // União e corte com emenda arredondada de largura k.
  const unir = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
  const cortar = (a, b, k) => -unir(-a, -b, k);

  function caixa(x, y, z, bx, by, bz, r) {
    const a = abs(x) - bx + r, b = abs(y) - by + r, c = abs(z) - bz + r;
    return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
  }
  function retangulo(x, y, bx, by, r) {
    const a = abs(x) - bx + r, b = abs(y) - by + r;
    return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - r;
  }
  function ovo(x, y, z, rx, ry, rz) {
    const a = hypot(x / rx, y / ry, z / rz), b = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return b < 1e-6 ? -min(rx, ry, rz) : a * (a - 1) / b;
  }
  // Cápsula de a até b, com raio que muda no caminho e, se pedido, dobras de tecido.
  function tubo(x, y, z, a, b, ra, rb, dobra = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = limitar((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
    return hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t) - (dobra ? dobra * sin(t * 15 + px * 5) : 0);
  }

  // Peças da cabeça, com a origem no centro dela.
  // Atrás o visor termina cedo: inteiro, os cantos dele atravessavam o capuz.
  const visor = (x, y, z) => max(cortar(caixa(x, y, z + 0.05, 1.03, 0.8, 0.7, 0.62), hypot(x, y, z + 2.4) - 3, 0.12), -0.1 - z);
  const abertura = (x, y) => retangulo(x, y + 0.02, 0.96, 0.71, 0.6);
  // O lado de fora do capuz, antes de abrir o buraco do rosto.
  const casca = (x, y, z) => caixa(x, y - 0.04, z + 0.16, 1.31, 1.14, 1.06, 1.02);
  function capuz(x, y, z) {
    let d = casca(x, y, z);
    d = unir(d, ovo(x, y - 0.78, z + 0.85, 0.55, 0.5, 0.55), 0.6);
    d += 0.014 * sin(y * 6 + abs(x) * 5) * suave(0.35, -0.3, z);
    const borda = abertura(x, y);
    if (z > 0.1) d -= 0.035 * exp(-(((borda - 0.1) / 0.075) ** 2)); // bainha em volta da abertura
    d = cortar(d, -max(borda - max(0, z - 0.45) * 0.2, 0.05 - z), 0.08);
    return max(d, 0.03 - visor(x, y, z));
  }

  // Peças do corpo, com a origem no pescoço.
  function tronco(x, y, z) {
    const r = 0.55 + 0.23 * suave(-0.2, -1.2, y);
    let d = (hypot(x, y - limitar(y, -1.15, -0.4), z * 1.2) - r) * 0.85;
    d = unir(d, tubo(x, y, z, [-0.48, -0.42, 0], [0.48, -0.42, 0], 0.29, 0.29), 0.25);
    d += 0.02 * sin(y * 13 + x * 4 + sin(x * 5)) * suave(-0.85, -1.5, y);
    d = cortar(d, -1.68 - y, 0.12);
    const bolso = max(d - 0.045, retangulo(x, y + 1.26, 0.46 - (y + 1.26) * 0.4, 0.24, 0.07), -z);
    d = unir(d, bolso, 0.02);
    const barra = max(abs(hypot(x, z * 1.2) - 0.35) - 0.36, abs(y + 1.72) - 0.1) - 0.03;
    d = unir(d, barra, 0.03);
    const gola = hypot(hypot(x, z * 1.05) - 0.56, y + 0.1) - 0.2;
    return unir(d, gola, 0.12);
  }
  function cordoes(x, y, z) {
    const a = abs(x);
    return min(
      tubo(a, y, z, [0.17, -0.12, 0.72], [0.2, -0.5, 0.63], 0.03, 0.03),
      tubo(a, y, z, [0.2, -0.5, 0.63], [0.2, -0.98, 0.67], 0.03, 0.03),
      tubo(a, y, z, [0.2, -0.98, 0.67], [0.2, -1.1, 0.7], 0.042, 0.042));
  }
  // Braço direito de quem olha, com a origem no ombro. O outro é este espelhado.
  function manga(x, y, z) {
    let d = tubo(x, y, z, [0, 0, 0], [0.3, -0.46, 0.02], 0.27, 0.31, 0.015);
    d = unir(d, tubo(x, y, z, [0.3, -0.46, 0.02], [0.33, -0.86, 0.14], 0.31, 0.29, 0.022), 0.12);
    return unir(d, tubo(x, y, z, [0.33, -1.06, 0.2], [0.33, -1.14, 0.22], 0.185, 0.18), 0.06);
  }
  function mao(x, y, z) {
    let d = ovo(x - 0.33, y + 1.34, z - 0.26, 0.12, 0.13, 0.15);
    for (let i = 0; i < 4; i++) {
      const c = 0.15 + i * 0.075;
      d = min(d, tubo(x, y, z, [0.36, -1.42, c], [0.38, -1.54, c + 0.02], 0.036, 0.034), tubo(x, y, z, [0.38, -1.55, c + 0.02], [0.33, -1.64, c + 0.03], 0.034, 0.028));
    }
    return min(d, tubo(x, y, z, [0.25, -1.36, 0.36], [0.22, -1.5, 0.42], 0.036, 0.03));
  }
  const pernas = (x, y, z) => tubo(abs(x), y, z, [0.34, -1.72, 0], [0.37, -2.32, 0], 0.3, 0.3, 0.012);
  const barras = (x, y, z) => max(abs(hypot(abs(x) - 0.37, z) - 0.28) - 0.07, abs(y + 2.36) - 0.08) - 0.03;
  function sapatos(x, y, z) {
    const a = abs(x) - 0.41;
    const pe = cortar(ovo(a, y + 2.68, z - 0.16, 0.34, 0.28, 0.54), -2.76 - y, 0.05);
    return unir(pe, caixa(a, y + 2.78, z - 0.16, 0.33, 0.07, 0.53, 0.07), 0.02);
  }

  const CABECA = [0, 1.0, 0.05], OMBRO = [0.6, -0.42, 0];
  // O conjunto parado, usado para calcular onde a luz não chega.
  function inteiro(x, y, z) {
    const hx = x - CABECA[0], hy = y - CABECA[1], hz = z - CABECA[2], bx = abs(x) - OMBRO[0], by = y - OMBRO[1];
    return min(capuz(hx, hy, hz), visor(hx, hy, hz), tronco(x, y, z), manga(bx, by, z), pernas(x, y, z), sapatos(x, y, z));
  }

  const PECAS = {
    capuz: { forma: capuz, de: [-1.5, -1.25, -1.65], ate: [1.5, 1.5, 1.1], passo: 0.036, origem: CABECA },
    visor: { forma: visor, de: [-1.15, -0.95, -0.2], ate: [1.15, 0.95, 0.8], passo: 0.04, origem: CABECA },
    tronco: { forma: tronco, de: [-1, -1.95, -0.9], ate: [1, 0.25, 0.95], passo: 0.035, origem: [0, 0, 0] },
    cordoes: { forma: cordoes, de: [-0.3, -1.2, 0.5], ate: [0.3, 0, 0.82], passo: 0.018, origem: [0, 0, 0] },
    manga: { forma: manga, de: [-0.35, -1.4, -0.45], ate: [0.75, 0.35, 0.55], passo: 0.032, origem: OMBRO },
    mao: { forma: mao, de: [0.1, -1.75, 0], ate: [0.55, -1.15, 0.55], passo: 0.018, origem: OMBRO },
    pernas: { forma: pernas, de: [-0.75, -2.7, -0.4], ate: [0.75, -1.35, 0.4], passo: 0.045, origem: [0, 0, 0] },
    barras: { forma: barras, de: [-0.85, -2.55, -0.5], ate: [0.85, -2.2, 0.5], passo: 0.035, origem: [0, 0, 0] },
    sapatos: { forma: sapatos, de: [-0.85, -2.95, -0.5], ate: [0.85, -2.3, 0.8], passo: 0.035, origem: [0, 0, 0] },
  };
  const LUZ = [-0.48, 0.7, 0.53];

  // Transforma a fórmula em triângulos (método "surface nets"): um vértice por cubinho cortado pela superfície.
  function criarMalha({ forma, de, ate, passo: h, origem }) {
    const nx = Math.ceil((ate[0] - de[0]) / h) + 1, ny = Math.ceil((ate[1] - de[1]) / h) + 1, nz = Math.ceil((ate[2] - de[2]) / h) + 1;
    const valor = new Float32Array(nx * ny * nz), vertice = new Int32Array(nx * ny * nz).fill(-1);
    const em = (i, j, k) => i + nx * (j + ny * k);
    // Blocos longe da superfície não precisam de conta ponto a ponto.
    const B = 6, folga = B * h * 1.3;
    for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
      const meio = forma(de[0] + (i0 + B / 2) * h, de[1] + (j0 + B / 2) * h, de[2] + (k0 + B / 2) * h), longe = abs(meio) > folga;
      for (let k = k0; k < min(k0 + B, nz); k++) for (let j = j0; j < min(j0 + B, ny); j++) for (let i = i0; i < min(i0 + B, nx); i++)
        valor[em(i, j, k)] = longe ? meio : forma(de[0] + i * h, de[1] + j * h, de[2] + k * h);
    }
    const dados = [], indices = [], e = h * 0.4;
    const lado = (a, b, c, d) => indices.push(a, b, c, a, c, d);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let sx = 0, sy = 0, sz = 0, n = 0;
      const aresta = (a, b, c, eixo) => {
        const v0 = valor[em(i + a, j + b, k + c)], v1 = valor[em(i + a + (eixo === 0), j + b + (eixo === 1), k + c + (eixo === 2))];
        if (v0 < 0 === v1 < 0) return;
        const t = v0 / (v0 - v1);
        sx += a + (eixo === 0 ? t : 0); sy += b + (eixo === 1 ? t : 0); sz += c + (eixo === 2 ? t : 0); n++;
      };
      for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) { aresta(0, p, q, 0); aresta(p, 0, q, 1); aresta(p, q, 0, 2); }
      if (!n) continue;
      let x = de[0] + (i + sx / n) * h, y = de[1] + (j + sy / n) * h, z = de[2] + (k + sz / n) * h, gx, gy, gz;
      for (let volta = 0; volta < 2; volta++) { // encosta o vértice na superfície e acha para onde ela aponta
        gx = forma(x + e, y, z) - forma(x - e, y, z); gy = forma(x, y + e, z) - forma(x, y - e, z); gz = forma(x, y, z + e) - forma(x, y, z - e);
        const g = hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g;
        if (volta === 0) { const d = limitar(forma(x, y, z), -h / 2, h / 2); x -= gx * d; y -= gy * d; z -= gz * d; }
      }
      const X = x + origem[0], Y = y + origem[1], Z = z + origem[2];
      let fechado = 0;
      for (let a = 1; a <= 4; a++) { const r = a * 0.075; fechado += max(0, r - inteiro(X + gx * r, Y + gy * r, Z + gz * r)) / (r * 2 ** a); }
      let sombra = 1;
      for (let a = 0, r = 0.07; a < 11 && sombra > 0; a++) {
        const d = inteiro(X + gx * 0.03 + LUZ[0] * r, Y + gy * 0.03 + LUZ[1] * r, Z + gz * 0.03 + LUZ[2] * r);
        sombra = min(sombra, max(0, 6 * d / r)); r += limitar(d, 0.05, 0.4);
      }
      vertice[em(i, j, k)] = dados.length / 8;
      dados.push(x, y, z, gx, gy, gz, limitar(1 - fechado, 0, 1), sqrt(sombra));
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const dentro = valor[em(i, j, k)] < 0, v = (a, b, c) => vertice[em(i - a, j - b, k - c)];
      if (dentro !== valor[em(i + 1, j, k)] < 0) lado(v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1));
      if (dentro !== valor[em(i, j + 1, k)] < 0) lado(v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1));
      if (dentro !== valor[em(i, j, k + 1)] < 0) lado(v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0));
    }
    return { dados: new Float32Array(dados), indices: new Uint32Array(indices) };
  }

  const api = { visor, casca, PECAS, criarMalha, CABECA, OMBRO, LUZ };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonModelo = api;
})(this);
