// Desenha no site o mesmo rosto que o Ron está mostrando, a partir do estado que ele informa.
(function (raiz) {
  const noNode = typeof module !== 'undefined';
  const R = noNode ? require('../design/desenhos.js') : raiz.Ron;
  const comBoca = noNode ? require('../design/desenhos-com-boca.js') : raiz.RonComBoca;
  const { quadro, duracaoSequencia } = noNode ? require('../design/animacao.js') : raiz.RonAnimado;
  const dormindo = noNode ? require('../design/dormindo.js') : raiz.RonDormindo;

  const FECHAR = 0.9;  // segundos para os olhos se fecharem de sono
  const TROCA = 0.16;  // piscada que esconde a troca de rosto
  const desenhos = { 'sem-boca': R.desenhar, 'com-boca': comBoca.desenhar };

  // Mesmo movimento, com as pálpebras fechadas pelo menos até o valor pedido.
  const comFecho = (desenhar, minimo) => (nome, m) => desenhar(nome, { ...m, fecho: Math.max(m.fecho || 0, minimo) });

  // s: segundos desde que o modo começou; faltam: segundos até ele acabar (null se não acaba).
  function pontosDoEstado({ modo, tema, expressao }, s, faltam) {
    const desenhar = desenhos[tema];
    if (modo === 'apagado') return new Uint8Array(R.L * R.A);
    if (modo === 'cochilo' || modo === 'dormindo') {
      if (s >= FECHAR) return dormindo.quadro(s - FECHAR, tema);
      return desenhar('normal', { fecho: s / FECHAR, sobe: -s / FECHAR });
    }
    if (modo === 'demonstracao') return quadro('sequencia', Math.min(s, duracaoSequencia - 0.04), desenhar);
    const fim = modo === 'expressao' && faltam !== null ? 1 - faltam / TROCA : 0;
    return quadro(expressao, s, comFecho(desenhar, Math.min(1, Math.max(0, 1 - s / TROCA, fim))));
  }

  // fundo: cor atrás dos pontos, ou null para deixar transparente.
  function pintar(tela, pontos, { brilho = 100, fundo = null } = {}) {
    const x = tela.getContext('2d'), e = tela.width / R.L, vao = e > 3 ? e * 0.14 : 0;
    x.globalAlpha = 1;
    x.clearRect(0, 0, tela.width, tela.height);
    if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, tela.width, tela.height); }
    x.globalAlpha = 0.3 + 0.7 * (brilho / 100);
    pontos.forEach((aceso, i) => {
      if (!aceso) return;
      const linha = Math.floor(i / R.L);
      x.fillStyle = linha < 16 ? '#ffd21f' : '#4fc3ff'; // a tela do Ron tem a faixa de cima amarela
      x.fillRect((i % R.L) * e, linha * e, e - vao, e - vao);
    });
  }

  const api = { pontosDoEstado, pintar, parado: (nome, tema) => desenhos[tema](nome), dormindo };
  if (noNode) module.exports = api; else raiz.RonRosto = api;
})(this);
