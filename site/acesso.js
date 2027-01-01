// As telas de entrar com a senha e de cuidar das redes Wi-Fi.
var RonAcesso = (function () {
  const $ = (id) => document.getElementById(id);
  let aberta = false, criando = false;

  async function abrir() {
    if (aberta) return;
    aberta = true;
    $('controles').hidden = true; $('entrada').hidden = false;
    $('entradaTitulo').textContent = 'Entrar'; $('entradaTexto').textContent = 'Digite a senha do Ron.'; $('entradaErro').textContent = '';
    criando = false;
    try {
      const s = await ron.situacao();
      criando = !s.temSenha && s.podeCriar;
      if (criando) { $('entradaTitulo').textContent = 'Crie a senha do Ron'; $('entradaTexto').textContent = 'De 8 a 64 letras. Use uma que não seja de outro lugar.'; }
      else if (!s.temSenha) $('entradaTexto').textContent = 'O Ron ainda não tem senha. Toque no botão BOOT da placa e entre no Wi-Fi que aparecer na telinha.';
      $('entradaSenha').autocomplete = criando ? 'new-password' : 'current-password';
      $('formEntrada').hidden = !s.temSenha && !criando;
    } catch (erro) { $('entradaErro').textContent = erro.message; aberta = false; }
  }
  // As abas podem ser mais altas que o espaço delas: o aviso precisa ser trazido para a parte visível.
  function avisar(lugar, texto) {
    if ($(lugar).textContent === texto) return;
    $(lugar).textContent = texto;
    if (texto) $(lugar).scrollIntoView({ block: 'nearest' });
  }
  // Roda uma ação do formulário com o botão travado, e mostra o erro ao lado dele.
  async function enviar(form, lugarDoErro, acao) {
    const botao = form.querySelector('[type=submit]');
    botao.disabled = true; avisar(lugarDoErro, '');
    try { await acao(); form.reset(); } catch (erro) { console.error(erro); avisar(lugarDoErro, erro.message); } finally { botao.disabled = false; }
  }
  $('formEntrada').onsubmit = (e) => {
    e.preventDefault();
    enviar(e.target, 'entradaErro', async () => {
      const senha = $('entradaSenha').value;
      await (criando ? ron.criarSenha(senha) : ron.entrar(senha));
      aberta = false; $('entrada').hidden = true; $('controles').hidden = false;
      if (!$('painel-wifi').hidden) redes.ver(); // um cadastro pode ter se perdido com a entrada vencida
    });
  };

  // ---------- Redes
  const cadastro = RonPedidos.conferirCadastro();
  let escolhida = null, guardadas = [], desenhadas = '', recusa = ''; // recusa: fica na tela até a próxima ação, mesmo que uma consulta dê certo
  const avisarRede = (texto) => avisar('redeErro', texto);
  const limparAviso = () => { recusa = ''; avisarRede(''); };
  // rede: uma da lista, ou null para digitar o nome.
  function abrirCadastro(rede) {
    escolhida = rede;
    cadastro.desistir(); limparAviso();
    $('formRede').reset();
    $('redeEscolhida').textContent = rede ? rede.nome : 'Rede que não está na lista';
    $('redeNome').hidden = $('redeNome').disabled = !!rede;
    $('redeSenha').hidden = $('redeSenha').disabled = !!rede && rede.aberta;
    $('redeSenha').required = !!rede && !rede.aberta;
    $('redesLista').hidden = true; $('formRede').hidden = false;
  }
  function fecharCadastro() {
    cadastro.desistir(); $('formRede').reset();
    $('formRede').hidden = true; $('redesLista').hidden = false;
  }
  $('redeOutra').onclick = () => abrirCadastro(null);
  $('redeVoltar').onclick = () => { limparAviso(); fecharCadastro(); };
  $('redeProcurar').onclick = async () => {
    limparAviso();
    try { redes.receber(await RonPedidos.comLimite(ron.procurarRedes(), 5000)); } catch (erro) { falhouPedido(erro); }
  };
  function falhouPedido(erro) {
    console.error(erro);
    if (erro.precisaEntrar) abrir(); else { recusa = erro.message; avisarRede(recusa); }
  }

  const criar = (tag, classe, texto) => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; if (tag === 'button') e.type = 'button'; return e; };
  const sinal = (forca) => (forca >= -60 ? 'sinal forte' : forca >= -75 ? 'sinal médio' : 'sinal fraco');
  function desenharListas(perto, guardadas) {
    // Redesenhar sem mudança faria perder o toque de quem está escolhendo.
    const agora = JSON.stringify([perto, guardadas]);
    if (agora === desenhadas) return;
    desenhadas = agora;
    $('redesPerto').replaceChildren(...[...perto].sort((a, b) => b.forca - a.forca).map((rede) => {
      const b = criar('button', 'rede', '');
      b.append(criar('span', 'nome', rede.nome), criar('small', '', (rede.aberta ? 'sem senha, ' : '') + sinal(rede.forca)));
      b.onclick = () => abrirCadastro(rede);
      return b;
    }));
    $('redesGuardadas').replaceChildren(...(guardadas.length ? [criar('p', 'nota', 'Redes guardadas')] : []), ...guardadas.map((nome) => {
      const linha = criar('div', 'linha', ''), b = criar('button', 'pequeno', 'Esquecer');
      b.onclick = async () => {
        if (!confirm(`Esquecer a rede ${nome}?`)) return;
        limparAviso();
        try { redes.receber(await ron.esquecerRede(nome)); } catch (erro) { falhouPedido(erro); }
      };
      linha.append(criar('span', 'nome', nome), b);
      return linha;
    }));
  }
  function mostrarRedes(situacao) {
    guardadas = situacao.guardadas;
    const { dentro, endereco, tentando, falha, procurando, buscaFalhou, perto } = situacao;
    const { chegou, aviso } = cadastro.conferir(situacao);
    if (chegou) fecharCadastro();
    avisarRede(aviso || recusa || falha);
    $('redeAtual').textContent = tentando && guardadas.length ? 'Tentando entrar na rede. O endereço novo aparece na telinha.' : dentro ? `Na rede ${dentro}, em ${endereco}` : 'Fora de qualquer rede conhecida';
    $('redesTitulo').textContent = procurando ? 'Procurando redes' : buscaFalhou ? 'A busca falhou. Tente de novo.' : perto.length ? 'Redes por perto' : 'Nenhuma rede encontrada';
    $('redeProcurar').disabled = procurando;
    desenharListas(perto, guardadas);
  }
  const redes = RonPedidos.acompanhar({
    consultar: () => ron.redes(),
    aoMostrar: mostrarRedes,
    aoPrecisarEntrar: abrir,
    aoFalhar: (erro, continua) => {
      $('redeProcurar').disabled = false;
      $('redeAtual').textContent = continua ? 'O Ron está trocando de rede. Esperando ele voltar.' : 'Não sei em que rede o Ron está.';
      const duvida = cadastro.esperando() ? ' Não sei se o cadastro chegou.' : '';
      avisarRede(erro.respondeu ? erro.message : continua ? '' : `Sem resposta do Ron.${duvida} Veja na telinha onde ele está e entre na mesma rede.`);
    },
  });
  $('formRede').onsubmit = (e) => {
    e.preventDefault();
    // Pode ser uma cópia mal-intencionada da rede de casa.
    if (escolhida && escolhida.aberta && guardadas.includes(escolhida.nome) && !confirm(`A rede ${escolhida.nome} já está guardada, mas agora aparece sem senha. Pode ser uma cópia falsa. Guardar mesmo assim?`)) return;
    enviar(e.target, 'redeErro', async () => {
      const nome = escolhida ? escolhida.nome : $('redeNome').value, numero = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      cadastro.desistir(); recusa = '';
      try {
        const resposta = await RonPedidos.comLimite(ron.guardarRede(nome, $('redeSenha').value, numero), 10000);
        fecharCadastro(); redes.receber(resposta);
      } catch (erro) {
        if (!erro.respondeu || erro.precisaEntrar) cadastro.semResposta(numero);
        if (erro.precisaEntrar) abrir(); else if (!erro.respondeu) redes.insistir(); else recusa = erro.message;
        throw erro;
      }
    });
  };
  $('formSenha').onsubmit = (e) => {
    e.preventDefault();
    enviar(e.target, 'senhaErro', async () => { await ron.trocarSenha($('senhaAtual').value, $('senhaNova').value); avisar('senhaErro', 'Senha trocada.'); });
  };
  return { abrir, verRedes: redes.ver };
})();
