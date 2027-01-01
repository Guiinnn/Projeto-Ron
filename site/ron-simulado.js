// Um Ron de mentira, para ver o site sem a placa. Obedece aos mesmos comandos que a placa vai obedecer.
// O site só conversa com ele por estado() e comando(); trocar este arquivo pelo da placa não muda a página.
(function (raiz) {
  const DURA_EXPRESSAO = 10, DURA_DEMONSTRACAO = 21, APAGA_DEPOIS = 10; // segundos
  const EXPRESSOES = ['normal', 'piscar', 'feliz', 'bravo', 'curioso', 'triste'];
  const TEMAS = ['sem-boca', 'com-boca'];

  // relogio devolve segundos; o teste usa um relógio próprio para não esperar.
  function criar(relogio = () => performance.now() / 1000) {
    const guardado = { tema: 'sem-boca', brilho: 80, minutosAcordado: 5, minutosCochilo: 1 };
    const guardadas = ['Casa (exemplo)', 'iPhone (exemplo)'];
    const perto = [{ nome: 'Casa (exemplo)', forca: -48, aberta: false }, { nome: 'Vizinho (exemplo)', forca: -71, aberta: false }, { nome: 'Praça (exemplo)', forca: -84, aberta: true }];
    let cadastro = '';
    const redes = () => ({ perto: perto.map((p) => ({ ...p })), procurando: false, buscaFalhou: false, cadastro, dentro: guardadas[0] || null, endereco: guardadas.length ? '192.168.0.20' : null, tentando: false, falha: '', guardadas: [...guardadas] });
    let adiantado = 0, semResposta = false;
    let modo, expressao, inicio, fim, ultimoComando;
    const agora = () => relogio() + adiantado;

    function entrar(novo, quando, duracao, rosto = 'normal') {
      modo = novo; expressao = rosto; inicio = quando; fim = quando + duracao;
    }
    function ficarNormal(quando) {
      entrar('normal', quando, 0);
      fim = Math.max(quando, ultimoComando + guardado.minutosAcordado * 60);
    }
    // Faz as mudanças que já deviam ter acontecido até este instante.
    function atualizar() {
      while (agora() >= fim) {
        const quando = fim;
        if (modo === 'normal') entrar('cochilo', quando, guardado.minutosCochilo * 60);
        else if (modo === 'dormindo') entrar('apagado', quando, Infinity);
        else {
          if (modo === 'cochilo') ultimoComando = quando; // acordou sozinho: a contagem recomeça
          ficarNormal(quando);
        }
      }
    }

    function numero(valor, minimo, maximo) {
      if (!Number.isInteger(valor) || valor < minimo || valor > maximo) throw new Error('Valor fora do permitido.');
      return valor;
    }
    function escolha(valor, lista) {
      if (!lista.includes(valor)) throw new Error('Opção desconhecida.');
      return valor;
    }
    const comandos = {
      tema: (v) => { guardado.tema = escolha(v, TEMAS); },
      brilho: (v) => { guardado.brilho = numero(v, 5, 100); },
      minutosAcordado: (v) => { guardado.minutosAcordado = numero(v, 1, 60); },
      minutosCochilo: (v) => { guardado.minutosCochilo = numero(v, 1, 60); },
      expressao: (v, t) => {
        escolha(v, EXPRESSOES);
        if (v === 'normal') ficarNormal(t); else entrar('expressao', t, DURA_EXPRESSAO, v);
      },
      demonstracao: (_, t) => entrar('demonstracao', t, DURA_DEMONSTRACAO),
      dormir: (_, t) => entrar('dormindo', t, APAGA_DEPOIS),
      acordar: () => {},
    };

    const responder = () => {
      if (semResposta) throw new Error('Sem resposta do Ron.');
      atualizar();
      const t = agora();
      return { ...guardado, modo, expressao, passaram: t - inicio, faltam: fim === Infinity ? null : fim - t };
    };

    ultimoComando = agora();
    ficarNormal(ultimoComando);
    return {
      async estado() { return responder(); },
      async comando(nome, valor) {
        responder(); // falha aqui se estiver sem conexão
        if (!Object.hasOwn(comandos, nome)) throw new Error('Comando desconhecido.');
        const t = agora(), dormia = ['cochilo', 'dormindo', 'apagado'].includes(modo);
        comandos[nome](valor, t);
        ultimoComando = t;
        // Qualquer comando acorda e recomeça a contagem do cochilo, sem interromper uma expressão.
        if (nome !== 'dormir') {
          if (dormia && ['cochilo', 'dormindo', 'apagado'].includes(modo)) ficarNormal(t);
          else if (modo === 'normal') fim = t + guardado.minutosAcordado * 60;
        }
        return responder();
      },
      // Na prévia já se está dentro; as redes são inventadas.
      async situacao() { return { temSenha: true, podeCriar: false }; },
      async entrar() {}, async criarSenha() {}, async trocarSenha() {},
      async redes() { responder(); return redes(); },
      async procurarRedes() { responder(); return redes(); },
      async guardarRede(nome, senha, numero) { responder(); cadastro = numero; if (!guardadas.includes(nome)) guardadas.push(nome); return redes(); },
      async esquecerRede(nome) { responder(); guardadas.splice(guardadas.indexOf(nome), 1); return redes(); },
      // Só da simulação: vai para 3 segundos antes da próxima mudança.
      pularEspera() { atualizar(); if (fim !== Infinity) adiantado += Math.max(0, fim - agora() - 3); },
      simularQueda(caiu) { semResposta = caiu; },
    };
  }

  const api = { criar, EXPRESSOES, TEMAS };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonSimulado = api;
})(this);
