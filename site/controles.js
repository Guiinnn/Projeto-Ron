// Liga os botões da página ao Ron. Aqui não há nada da simulação: só ron.estado() e ron.comando().
{
  const $ = (id) => document.getElementById(id);
  const EXPRESSOES = { normal: 'Normal', feliz: 'Feliz', curioso: 'Curioso', bravo: 'Bravo', triste: 'Triste', piscar: 'Piscar' };
  const TEMAS = { 'sem-boca': 'Sem boca', 'com-boca': 'Com boca' };
  const MINUTOS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60];
  const DORMINDO = ['cochilo', 'dormindo', 'apagado'];
  let estado = null, recebidoEm = 0, ultimoPedido = 0, emAndamento = 0, temaDasFiguras = '', mexendoNoBrilho = false, avisoDaCena = '';

  const passados = () => (performance.now() - recebidoEm) / 1000;
  const faltam = () => (estado.faltam === null ? null : Math.max(0, estado.faltam - passados()));

  function avisar(texto) { $('aviso').textContent = texto; $('aviso').hidden = !texto; }
  function receber(novo) {
    estado = novo; recebidoEm = performance.now();
    avisar(avisoDaCena);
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
      avisar(`${erro.message} Confira se o celular está na mesma rede que ele.`);
    } finally {
      emAndamento--;
    }
  }
  const mandar = (nome, valor) => pedir(() => ron.comando(nome, valor));

  function criarRostos(lugar, opcoes, largura, aoTocar) {
    for (const [id, nome] of Object.entries(opcoes)) {
      const b = document.createElement('button'), c = document.createElement('canvas');
      c.width = largura; c.height = largura / 2;
      b.dataset.id = id; b.append(c, nome); b.onclick = () => aoTocar(id);
      lugar.append(b);
    }
  }
  function pintarFigura(tela, rosto, tema) {
    const x = tela.getContext('2d'), e = tela.width / 128;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); x.setTransform(e, 0, 0, e, 0, 0);
    RonFace.pintar(x, RonFace.parado(rosto, tema));
  }
  criarRostos($('expressoes'), EXPRESSOES, 192, (id) => mandar('expressao', id));
  criarRostos($('temas'), TEMAS, 512, (id) => mandar('tema', id));
  for (const b of $('temas').children) pintarFigura(b.firstChild, 'normal', b.dataset.id);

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

  const abas = document.querySelectorAll('[data-aba]');
  function abrirAba(nome) {
    for (const b of abas) {
      const aberta = b.dataset.aba === nome;
      b.setAttribute('aria-selected', aberta); $(`painel-${b.dataset.aba}`).hidden = !aberta;
    }
  }
  for (const b of abas) b.onclick = () => abrirAba(b.dataset.aba);
  abrirAba('expressao');

  $('demonstracao').onclick = () => mandar('demonstracao');
  $('dormir').onclick = () => mandar(estado && DORMINDO.includes(estado.modo) ? 'acordar' : 'dormir');
  const mostrarBrilho = (v) => { $('valorBrilho').textContent = `${v}%`; $('brilho').style.setProperty('--cheio', `${(v - 5) / 0.95}%`); };
  // Enquanto o dedo arrasta, só a página muda; o comando sai ao soltar, para não encher o Ron de pedidos.
  $('brilho').oninput = () => { mexendoNoBrilho = true; mostrarBrilho(+$('brilho').value); };
  $('brilho').onchange = () => { mexendoNoBrilho = false; mandar('brilho', +$('brilho').value); };

  function mostrar() {
    const { modo, expressao, tema } = estado;
    for (const b of $('expressoes').children) {
      b.setAttribute('aria-pressed', (modo === 'expressao' || modo === 'normal') && b.dataset.id === expressao);
      if (tema !== temaDasFiguras) pintarFigura(b.firstChild, b.dataset.id, tema);
    }
    temaDasFiguras = tema;
    for (const b of $('temas').children) b.setAttribute('aria-pressed', b.dataset.id === tema);
    $('demonstracao').setAttribute('aria-pressed', modo === 'demonstracao');
    $('dormir').firstElementChild.textContent = DORMINDO.includes(modo) ? 'Acordar' : 'Dormir';
    if (!mexendoNoBrilho) { $('brilho').value = estado.brilho; mostrarBrilho(estado.brilho); }
    for (const id of ['minutosAcordado', 'minutosCochilo']) {
      const [menos, valor, mais] = $(id).children;
      valor.textContent = `${estado[id]} min`;
      menos.disabled = estado[id] <= MINUTOS[0]; mais.disabled = estado[id] >= MINUTOS[MINUTOS.length - 1];
    }
  }

  const relogio = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  const escrever = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };
  function mostrarContagem() {
    const resta = faltam();
    const [humor, contagem] = {
      normal: ['Acordado', 'Cochila em'],
      expressao: [EXPRESSOES[estado.expressao], 'Volta ao normal em'],
      demonstracao: ['Demonstração', 'Acaba em'],
      cochilo: ['Cochilando', 'Acorda em'],
      dormindo: ['Dormindo', 'A telinha apaga em'],
      apagado: ['Dormindo', 'Telinha apagada'],
    }[estado.modo];
    escrever('humor', humor); escrever('contagem', contagem); escrever('tempo', resta === null ? '' : relogio(Math.ceil(resta)));
    const total = estado.passaram + (estado.faltam ?? 0);
    $('barra').style.transform = `scaleX(${resta === null || !total ? 0 : resta / total})`;
  }

  // O Ron olha para onde o dedo toca e depois volta a olhar para a frente.
  const olhar = { x: 0, y: 0 };
  let largar;
  addEventListener('pointermove', olharPara); addEventListener('pointerdown', olharPara);
  function olharPara(e) {
    olhar.x = (e.clientX / innerWidth - 0.5) * 2; olhar.y = Math.max(-1, Math.min(1, (e.clientY / innerHeight - 0.35) * 1.6));
    clearTimeout(largar); largar = setTimeout(() => { olhar.x = olhar.y = 0; }, 1600);
  }

  const animador = RonFace.criarAnimador(), calma = matchMedia('(prefers-reduced-motion: reduce)');
  let cena = null, antes = performance.now() / 1000;
  // Sem 3D a página continua servindo: o rosto aparece plano e o motivo é avisado.
  function semCena(erro) {
    console.error(erro);
    cena = null; $('cena').hidden = true; $('semCena').hidden = false;
    avisoDaCena = `${erro.message} O rosto aparece sem o corpo.`; avisar(avisoDaCena);
  }
  try { cena = RonCena.criar($('cena'), semCena); } catch (erro) { semCena(erro); }

  function animar() {
    requestAnimationFrame(animar);
    const agora = performance.now() / 1000, passo = Math.min(0.05, agora - antes);
    antes = agora;
    if (!estado) return;
    const rosto = animador(estado, estado.passaram + passados(), agora, passo);
    const brilho = mexendoNoBrilho ? +$('brilho').value : estado.brilho, luz = estado.modo === 'apagado' ? 0 : 0.35 + 0.65 * (brilho / 100);
    if (cena) {
      const p = $('palco').getBoundingClientRect(), sobe = Math.min(34, p.top); // a cabeça pode passar um pouco ao lado do título
      cena.desenhar({ ...rosto, luz, olhar, calmo: calma.matches, area: { x: p.left, y: p.top - sobe, largura: p.width, altura: p.height + sobe - 6 } }, agora, passo);
    } else {
      const x = $('semCena').getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1024, 512); x.setTransform(8, 0, 0, 8, 0, 0); RonFace.pintar(x, rosto.lista, luz);
    }
    mostrarContagem();
  }
  // Só consulta se nada estiver a caminho: numa rede lenta, a consulta descartaria a resposta do comando.
  const consultar = () => { if (!emAndamento) pedir(() => ron.estado()); };
  consultar();
  setInterval(consultar, 1000);
  requestAnimationFrame(animar);
}
