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
  // Roda uma ação do formulário com o botão travado, e mostra o erro ao lado dele.
  async function enviar(form, lugarDoErro, acao) {
    const botao = form.querySelector('[type=submit]');
    botao.disabled = true; $(lugarDoErro).textContent = '';
    try { await acao(); form.reset(); } catch (erro) { console.error(erro); $(lugarDoErro).textContent = erro.message; } finally { botao.disabled = false; }
  }
  $('formEntrada').onsubmit = (e) => {
    e.preventDefault();
    enviar(e.target, 'entradaErro', async () => {
      const senha = $('entradaSenha').value;
      await (criando ? ron.criarSenha(senha) : ron.entrar(senha));
      aberta = false; $('entrada').hidden = true; $('controles').hidden = false;
    });
  };

  function mostrarRedes({ dentro, endereco, guardadas, tentando, falha }) {
    $('redeErro').textContent = falha;
    $('redeAtual').textContent = tentando ? 'Tentando entrar na rede. O endereço novo aparece na telinha.' : dentro ? `Na rede ${dentro}, em ${endereco}` : 'Fora de qualquer rede conhecida';
    $('redesGuardadas').replaceChildren(...guardadas.map((nome) => {
      const linha = document.createElement('div'), texto = document.createElement('span'), b = document.createElement('button');
      linha.className = 'linha'; texto.className = 'nome'; texto.textContent = nome; b.type = 'button'; b.className = 'pequeno'; b.textContent = 'Esquecer';
      b.onclick = async () => {
        if (!confirm(`Esquecer a rede ${nome}?`)) return;
        try { redes.receber(await ron.esquecerRede(nome)); } catch (erro) { console.error(erro); $('redeErro').textContent = erro.message; }
      };
      linha.append(texto, b);
      return linha;
    }));
  }
  const redes = RonPedidos.acompanhar({
    consultar: () => ron.redes(),
    aoMostrar: mostrarRedes,
    aoPrecisarEntrar: abrir,
    aoFalhar: (erro, continua) => {
      $('redeAtual').textContent = continua ? 'O Ron está trocando de rede. Esperando ele voltar.' : 'Não sei em que rede o Ron está.';
      $('redeErro').textContent = erro.respondeu ? erro.message : continua ? '' : 'Sem resposta do Ron. Veja na telinha onde ele está e entre na mesma rede.';
    },
  });
  $('formRede').onsubmit = (e) => {
    e.preventDefault();
    enviar(e.target, 'redeErro', async () => {
      try { redes.receber(await ron.guardarRede($('redeNome').value, $('redeSenha').value)); }
      catch (erro) { if (!erro.respondeu) redes.insistir(); throw erro; }
    });
  };
  $('formSenha').onsubmit = (e) => {
    e.preventDefault();
    enviar(e.target, 'senhaErro', async () => { await ron.trocarSenha($('senhaAtual').value, $('senhaNova').value); $('senhaErro').textContent = 'Senha trocada.'; });
  };
  return { abrir, verRedes: redes.ver };
})();
