// Movimento das expressões do Ron: diz como cada rosto está em cada instante.
// Os valores aqui são o guia para programar a placa depois.
(function (raiz) {
  const R = typeof module !== 'undefined' ? require('./desenhos.js') : raiz.Ron;
  const QUADROS_POR_SEGUNDO = 25;

  // Passa suavemente pelos pontos [instante, valor].
  function trilha(s, pontos) {
    if (s <= pontos[0][0]) return pontos[0][1];
    for (let i = 1; i < pontos.length; i++) {
      const [s0, v0] = pontos[i - 1], [s1, v1] = pontos[i];
      if (s <= s1) { const p = (s - s0) / (s1 - s0); return v0 + (v1 - v0) * p * p * (3 - 2 * p); }
    }
    return pontos[pontos.length - 1][1];
  }
  // Fecha rápido e abre um pouco mais devagar, como uma piscada de verdade.
  const piscada = (s, inicio, fechar = 0.1, fechado = 0.06, abrir = 0.16) =>
    trilha(s, [[inicio, 0], [inicio + fechar, 1], [inicio + fechar + fechado, 1], [inicio + fechar + fechado + abrir, 0]]);
  const onda = (s, periodo) => Math.sin((s / periodo) * 2 * Math.PI);

  const animacoes = {
    // Olha em volta, pisca uma vez e depois duas seguidas.
    normal: { duracao: 6, em: (s) => ({
      olharX: trilha(s, [[0.8, 0], [1, -2.5], [1.9, -2.5], [2.15, 2.5], [3.1, 2.5], [3.3, 0]]),
      sobe: trilha(s, [[0.8, 0], [1, 1], [3.1, 1], [3.4, 0]]),
      fecho: Math.max(piscada(s, 2), piscada(s, 4.4), piscada(s, 4.8)),
    }) },
    piscar: { duracao: 2, em: (s) => ({ fecho: piscada(s, 0.8) || 0.0001 }) },
    // Dois pulinhos e uma pausa, com as sobrancelhas acompanhando.
    feliz: { duracao: 2, em: (s) => ({
      dy: s < 1.2 ? 2 - 3 * Math.abs(Math.sin((s / 0.6) * Math.PI)) : 2,
      sobe: s < 1.2 ? 0 : -Math.abs(onda(s - 1.2, 1.6)),
      simbolo: true,
    }) },
    // Aperta os olhos e treme de raiva; a veia pulsa.
    bravo: { duracao: 3, em: (s) => ({
      aperto: trilha(s, [[0.3, 0], [0.7, 2.5], [2.4, 2.5], [2.8, 0]]),
      dx: s > 0.8 && s < 2.2 ? (Math.floor(s * 12.5) % 2 ? 1 : -1) : 0,
      simbolo: (s % 0.75) < 0.5,
    }) },
    // Examina de um lado a outro e levanta a sobrancelha; a interrogação balança.
    curioso: { duracao: 4, em: (s) => ({
      olharX: trilha(s, [[0.6, 0], [0.9, -5], [1.8, -5], [2.2, 1], [3.6, 1], [3.9, 0]]),
      olharY: trilha(s, [[0.6, 0], [0.9, 2], [1.8, 2], [2.2, 0]]),
      sobe: trilha(s, [[0.6, 0], [0.9, -3], [1.8, -3], [2.05, 0], [2.6, 0], [2.75, -2], [2.95, 0]]),
      simboloY: Math.round(onda(s, 1)),
      fecho: piscada(s, 1.9),
    }) },
    // O brilho treme, o olhar cai, a lágrima cresce e escorre.
    triste: { duracao: 4, em: (s) => ({
      olharY: trilha(s, [[0.5, 0], [1.2, 0.6], [3, 0.6], [3.6, 0]]),
      sobe: trilha(s, [[0.5, 0], [1.2, -1], [3, -1], [3.6, 0]]),
      tremor: 0.8 * onda(s, 0.4),
      lagrima: trilha(s, [[0.4, 0], [1.6, 0.5], [2, 0.5], [2.6, 2]]) % 2,
      fecho: piscada(s, 3, 0.18, 0.12, 0.3),
    }) },
  };

  // Na sequência, uma piscada esconde a troca de um rosto para outro.
  const SEQUENCIA = [['normal', 6], ['curioso', 4], ['feliz', 4], ['bravo', 3], ['triste', 4]];
  const TROCA = 0.12;
  const duracaoSequencia = SEQUENCIA.reduce((soma, [, d]) => soma + d, 0);

  // Devolve os pontos acesos do rosto (ou da 'sequencia') no instante s, em segundos.
  // desenhar permite usar o mesmo movimento em outra versão do rosto.
  function quadro(nome, s, desenhar = R.desenhar) {
    s = Math.floor(s * QUADROS_POR_SEGUNDO + 1e-6) / QUADROS_POR_SEGUNDO;
    if (nome !== 'sequencia') return desenhar(nome, animacoes[nome].em(s % animacoes[nome].duracao));
    s %= duracaoSequencia;
    for (const [rosto, duracao] of SEQUENCIA) {
      if (s < duracao) {
        const m = animacoes[rosto].em(s % animacoes[rosto].duracao);
        const troca = Math.max(1 - s / TROCA, 1 - (duracao - s) / TROCA, 0);
        return desenhar(rosto, { ...m, fecho: Math.max(m.fecho || 0, troca) });
      }
      s -= duracao;
    }
  }

  const api = { quadro, QUADROS_POR_SEGUNDO, duracaoSequencia, duracao: (n) => (n === 'sequencia' ? duracaoSequencia : animacoes[n].duracao) };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonAnimado = api;
})(this);
