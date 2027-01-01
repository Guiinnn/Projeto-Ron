// Leva os pedidos da página ao Ron e cuida das respostas atrasadas, das falhas e dos avisos.
(function (raiz) {
  const LIMITE = 5000, AVISO_FICA = 6000; // milissegundos

  function criar({ aoReceber, aoAvisar, aoPrecisarEntrar = () => {}, limite = LIMITE, avisoFica = AVISO_FICA, relogio = () => performance.now() }) {
    let ultimo = 0, emAndamento = 0, falha = '', falhaAte = 0;

    function comLimite(promessa) {
      let alarme;
      const demorou = new Promise((_, recusar) => { alarme = setTimeout(() => recusar(new Error('O Ron demorou demais para responder.')), limite); });
      return Promise.race([promessa, demorou]).finally(() => clearTimeout(alarme));
    }
    async function pedir(acao, ehComando) {
      const numero = ++ultimo;
      emAndamento++;
      try {
        const estado = await comLimite(acao());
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
  const api = { criar };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonPedidos = api;
})(this);
