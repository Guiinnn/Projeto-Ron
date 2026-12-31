// Liga os botões da página ao Ron. Aqui não há nada da simulação: só ron.estado() e ron.comando().
{
  const $ = (id) => document.getElementById(id);
  const EXPRESSOES = { feliz: 'Feliz', curioso: 'Curioso', piscar: 'Piscar', bravo: 'Bravo', triste: 'Triste', normal: 'Normal' };
  const TEMAS = { 'sem-boca': 'Sem boca', 'com-boca': 'Com boca' };
  const MINUTOS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60];
  const DORMINDO = ['cochilo', 'dormindo', 'apagado'];
  let estado = null, recebidoEm = 0, ultimoPedido = 0, emAndamento = 0, temaDasFiguras = '', mexendoNoBrilho = false;

  const passados = () => (performance.now() - recebidoEm) / 1000;
  const faltam = () => (estado.faltam === null ? null : Math.max(0, estado.faltam - passados()));

  function receber(novo) {
    estado = novo; recebidoEm = performance.now();
    $('aviso').hidden = true;
    mostrar();
  }
  // Um pedido antigo que responde atrasado não pode desfazer na página um comando mais novo.
  async function pedir(acao) {
    const numero = ++ultimoPedido;
    emAndamento++;
    try {
      const novo = await acao();
      if (numero === ultimoPedido) receber(novo);
    } catch (erro) {
      if (numero !== ultimoPedido) return;
      console.error(erro);
      $('aviso').textContent = `${erro.message} Confira se o celular está na mesma rede que ele.`;
      $('aviso').hidden = false;
    } finally {
      emAndamento--;
    }
  }
  const mandar = (nome, valor) => pedir(() => ron.comando(nome, valor));

  function criarRostos(lugar, opcoes, aoTocar) {
    for (const [id, nome] of Object.entries(opcoes)) {
      const b = document.createElement('button'), c = document.createElement('canvas');
      c.width = 256; c.height = 128;
      b.dataset.id = id; b.append(c, nome); b.onclick = () => aoTocar(id);
      lugar.append(b);
    }
  }
  criarRostos($('expressoes'), EXPRESSOES, (id) => mandar('expressao', id));
  criarRostos($('temas'), TEMAS, (id) => mandar('tema', id));
  for (const b of $('temas').children) RonRosto.pintar(b.firstChild, RonRosto.parado('normal', b.dataset.id));

  function criarPassos(id, descricao) {
    const mudar = (sentido) => {
      if (!estado) return; // o Ron ainda não respondeu; o aviso já está na tela
      const lista = sentido > 0 ? MINUTOS : [...MINUTOS].reverse();
      const novo = lista.find((m) => (m - estado[id]) * sentido > 0);
      if (novo) mandar(id, novo);
    };
    const botao = (texto, rotulo, sentido) => {
      const b = document.createElement('button');
      b.textContent = texto; b.setAttribute('aria-label', `${rotulo} ${descricao}`); b.onclick = () => mudar(sentido);
      return b;
    };
    $(id).append(botao('−', 'Diminuir', -1), document.createElement('output'), botao('+', 'Aumentar', 1));
  }
  criarPassos('minutosAcordado', 'tempo sem comando');
  criarPassos('minutosCochilo', 'tempo de cochilo');

  $('demonstracao').onclick = () => mandar('demonstracao');
  $('dormir').onclick = () => mandar(estado && DORMINDO.includes(estado.modo) ? 'acordar' : 'dormir');
  const mostrarBrilho = (v) => { $('valorBrilho').textContent = `${v}%`; $('brilho').style.setProperty('--cheio', `${(v - 5) / 0.95}%`); };
  // Enquanto o dedo arrasta, só o número muda; o comando sai ao soltar, para não encher o Ron de pedidos.
  $('brilho').oninput = () => { mexendoNoBrilho = true; mostrarBrilho(+$('brilho').value); };
  $('brilho').onchange = () => { mexendoNoBrilho = false; mandar('brilho', +$('brilho').value); };

  function mostrar() {
    const { modo, expressao, tema } = estado;
    for (const b of $('expressoes').children) {
      b.setAttribute('aria-pressed', (modo === 'expressao' || modo === 'normal') && b.dataset.id === expressao);
      if (tema !== temaDasFiguras) RonRosto.pintar(b.firstChild, RonRosto.parado(b.dataset.id, tema));
    }
    temaDasFiguras = tema;
    for (const b of $('temas').children) b.setAttribute('aria-pressed', b.dataset.id === tema);
    $('demonstracao').setAttribute('aria-pressed', modo === 'demonstracao');
    $('dormir').textContent = DORMINDO.includes(modo) ? 'Acordar' : 'Dormir';
    if (!mexendoNoBrilho) { $('brilho').value = estado.brilho; mostrarBrilho(estado.brilho); }
    for (const id of ['minutosAcordado', 'minutosCochilo']) {
      const [menos, valor, mais] = $(id).children;
      valor.textContent = `${estado[id]} min`;
      menos.disabled = estado[id] <= MINUTOS[0]; mais.disabled = estado[id] >= MINUTOS[MINUTOS.length - 1];
    }
    mostrarContagem();
  }

  const relogio = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function mostrarContagem() {
    const s = Math.ceil(faltam() ?? 0);
    const [humor, contagem] = {
      normal: ['Acordado', `cochila em ${relogio(s)}`],
      expressao: [EXPRESSOES[estado.expressao], `volta ao normal em ${s} s`],
      demonstracao: ['Demonstração', `acaba em ${s} s`],
      cochilo: ['Cochilando', `acorda em ${relogio(s)}`],
      dormindo: ['Dormindo', `a tela apaga em ${s} s`],
      apagado: ['Dormindo', 'tela apagada'],
    }[estado.modo];
    if ($('humor').textContent !== humor) $('humor').textContent = humor;
    if ($('contagem').textContent !== contagem) $('contagem').textContent = contagem;
  }

  let ultimoQuadro = -1;
  function animar() {
    requestAnimationFrame(animar);
    if (!estado) return;
    const n = Math.floor(performance.now() / 40); // 25 quadros por segundo, como na placa
    if (n === ultimoQuadro) return;
    ultimoQuadro = n;
    const brilho = mexendoNoBrilho ? +$('brilho').value : estado.brilho;
    RonRosto.pintar($('rosto'), RonRosto.pontosDoEstado(estado, estado.passaram + passados(), faltam()), { brilho, fundo: '#000' });
    mostrarContagem();
  }
  // Só consulta se nada estiver a caminho: numa rede lenta, a consulta descartaria a resposta do comando.
  const consultar = () => { if (!emAndamento) pedir(() => ron.estado()); };
  consultar();
  setInterval(consultar, 1000);
  requestAnimationFrame(animar);
}
