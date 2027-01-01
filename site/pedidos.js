// Leva os pedidos da página ao Ron e cuida das respostas atrasadas, das falhas e dos avisos.
(function (raiz) {
  const LIMITE = 5000, AVISO_FICA = 6000; // milissegundos

  function comLimite(promessa, limite) {
    let alarme;
    const demorou = new Promise((_, recusar) => { alarme = setTimeout(() => recusar(new Error('O Ron demorou demais para responder.')), limite); });
    return Promise.race([promessa, demorou]).finally(() => clearTimeout(alarme));
  }

  // Olha as redes até a tentativa do Ron terminar. Ao trocar de rede, ele some por um instante:
  // uma consulta sem resposta não encerra o acompanhamento, só o prazo.
  function acompanhar({ consultar, aoMostrar, aoFalhar, aoPrecisarEntrar = () => {}, pausa = 2000, prazo = 180000, limite = LIMITE, relogio = () => performance.now() }) {
    let proxima, ate = -Infinity, vez = 0;
    async function ver() {
      const minha = ++vez;
      clearTimeout(proxima);
      try {
        const redes = await comLimite(consultar(), limite);
        if (minha === vez) receber(redes);
      } catch (erro) {
        if (minha !== vez) return;
        if (erro.precisaEntrar) { ate = -Infinity; aoPrecisarEntrar(); return; }
        console.error(erro);
        const continua = relogio() < ate;
        aoFalhar(erro, continua);
        if (continua) proxima = setTimeout(ver, pausa);
        else ate = -Infinity; // desistiu: a próxima tentativa ganha um prazo inteiro
      }
    }
    function receber(redes) {
      vez++; // uma consulta mais antiga, ainda a caminho, já não vale
      clearTimeout(proxima);
      const ocupado = redes.tentando || redes.procurando;
      if (!ocupado) ate = -Infinity;
      else if (ate === -Infinity) ate = relogio() + prazo;
      aoMostrar(redes);
      if (ocupado) proxima = setTimeout(ver, pausa);
    }
    // Para quando o pedido de cadastro ficou sem resposta: o Ron pode tê-lo recebido.
    function insistir() { vez++; ate = relogio() + prazo; clearTimeout(proxima); proxima = setTimeout(ver, pausa); }
    return { ver, receber, insistir };
  }

  // Um cadastro de rede sem resposta pode ter chegado ou não. Cada um leva um número, que o Ron devolve se o recebeu.
  function conferirCadastro() {
    let esperado = null;
    return {
      semResposta(nome, numero) { esperado = { nome, numero }; },
      desistir() { esperado = null; },
      esperando: () => esperado !== null,
      // Devolve se acabou de confirmar a chegada e o aviso a mostrar.
      conferir({ cadastro, guardadas }) {
        if (!esperado) return { chegou: false, aviso: '' };
        if (cadastro === esperado.numero) { esperado = null; return { chegou: true, aviso: '' }; }
        return { chegou: false, aviso: guardadas.includes(esperado.nome) ? 'Não consegui confirmar a senha nova desta rede. Toque em Guardar rede de novo.' : 'O cadastro não chegou ao Ron. Toque em Guardar rede de novo.' };
      },
    };
  }

  function criar({ aoReceber, aoAvisar, aoPrecisarEntrar = () => {}, limite = LIMITE, avisoFica = AVISO_FICA, relogio = () => performance.now() }) {
    let ultimo = 0, emAndamento = 0, falha = '', falhaAte = 0;

    async function pedir(acao, ehComando) {
      const numero = ++ultimo;
      emAndamento++;
      try {
        const estado = await comLimite(acao(), limite);
        // Um pedido antigo que responde atrasado não pode desfazer na página um comando mais novo.
        if (numero !== ultimo) return;
        aoReceber(estado);
        aoAvisar(relogio() < falhaAte ? falha : '');
      } catch (erro) {
        if (erro.precisaEntrar) { aoPrecisarEntrar(); return; }
        console.error(erro);
        const texto = erro.respondeu ? erro.message : `${erro.message} Confira se o celular está na mesma rede que ele.`;
        // A falha de um comando aparece sempre, e fica na tela mesmo que o pedido seguinte dê certo.
        if (ehComando) { falha = texto; falhaAte = relogio() + avisoFica; }
        if (ehComando || numero === ultimo) aoAvisar(texto);
      } finally {
        emAndamento--;
      }
    }
    return {
      comando: (acao) => pedir(acao, true),
      // Só consulta se nada estiver a caminho: numa rede lenta, a consulta descartaria a resposta do comando.
      consulta: (acao) => (emAndamento ? Promise.resolve() : pedir(acao, false)),
    };
  }
  const api = { criar, acompanhar, conferirCadastro, comLimite };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonPedidos = api;
})(this);
