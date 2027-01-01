// O Ron de verdade, pela rede. Oferece à página as mesmas funções que o Ron simulado.
(function (raiz) {
  const LUGAR = 'ron-chave';
  // buscar e guarda são trocados nos testes.
  function criar({ buscar = (...a) => fetch(...a), guarda = localStorage } = {}) {
    async function pedir(caminho, dados) {
      const chave = guarda.getItem(LUGAR), opcoes = { headers: { 'X-Ron-Pagina': '1', ...(chave && { 'X-Ron-Chave': chave }) }, cache: 'no-store' };
      if (dados) { opcoes.method = 'POST'; opcoes.body = new URLSearchParams(dados); }
      let resposta;
      try { resposta = await buscar(`/api/${caminho}`, opcoes); } catch { throw new Error('Sem resposta do Ron.'); }
      const corpo = await resposta.json().catch(() => ({}));
      if (resposta.ok) return corpo;
      const erro = new Error(corpo.erro || `O Ron respondeu com erro ${resposta.status}.`);
      erro.respondeu = true; // a rede funciona: não adianta pedir para conferi-la
      erro.precisaEntrar = resposta.status === 401;
      throw erro;
    }
    const receberChave = async (promessa) => { guarda.setItem(LUGAR, (await promessa).chave); };
    return {
      estado: () => pedir('estado'),
      comando: (nome, valor = '') => pedir('comando', { nome, valor }),
      situacao: () => pedir('situacao'),
      entrar: (senha) => receberChave(pedir('entrar', { senha })),
      criarSenha: (nova) => receberChave(pedir('senha', { nova })),
      trocarSenha: (atual, nova) => receberChave(pedir('senha', { atual, nova })),
      redes: () => pedir('redes'),
      guardarRede: (nome, senha, numero) => pedir('redes', { nome, senha, pedido: numero }),
      procurarRedes: () => pedir('procurar', {}),
      esquecerRede: (nome) => pedir('esquecer', { nome }),
    };
  }
  const api = { criar };
  if (typeof module !== 'undefined') module.exports = api; else raiz.RonNaRede = api;
})(this);
