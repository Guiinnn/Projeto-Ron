// Roda o site/acesso.js de verdade, com uma página de mentira, e toca nos botões da aba Wi-Fi como o usuário.
// O tamanho real na tela do celular só se confere no navegador.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const pedidos = require('../site/pedidos.js');
const ler = (nome) => fs.readFileSync(path.join(__dirname, '../site', nome), 'utf8');
const pagina = ler('pagina.html');
let falhas = 0;
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
console.error = () => {}; // as falhas daqui são de propósito

function abrirPagina(ron, confirmar = () => true) {
  const lugares = new Map(), trazidos = [];
  const criarElemento = (id = '') => ({
    id, textContent: '', value: '', hidden: false, disabled: false, filhos: [],
    append(...f) { this.filhos.push(...f); }, replaceChildren(...f) { this.filhos = f; },
    scrollIntoView() { trazidos.push(this.textContent); }, querySelector: () => criarElemento(),
    reset() { for (const c of { formRede: ['redeNome', 'redeSenha'], formEntrada: ['entradaSenha'], formSenha: [] }[id]) lugar(c).value = ''; },
  });
  const lugar = (id) => {
    if (!lugares.has(id)) {
      if (!pagina.includes(`id="${id}"`)) throw new Error(`a página não tem ${id}`);
      lugares.set(id, criarElemento(id));
    }
    return lugares.get(id);
  };
  lugar('formRede').hidden = true;
  const contexto = vm.createContext({ document: { getElementById: lugar, createElement: () => criarElemento() }, ron, console, confirm: confirmar,
    RonPedidos: { ...pedidos, acompanhar: (o) => pedidos.acompanhar({ ...o, pausa: 5 }) } });
  vm.runInContext(`${ler('acesso.js')}\nthis.RonAcesso = RonAcesso;`, contexto);
  const enviar = (id) => lugar(id).onsubmit({ preventDefault() {}, target: lugar(id) });
  return { $: lugar, trazidos, enviar, acesso: contexto.RonAcesso, tocarNaRede: (i) => lugar('redesPerto').filhos[i].onclick() };
}
const SEM_RESPOSTA = new Error('Sem resposta do Ron.');
const VENCIDA = Object.assign(new Error('Entre com a senha do Ron.'), { respondeu: true, precisaEntrar: true });
function criarRon() {
  const r = {
    base: { dentro: null, endereco: null, guardadas: ['Antiga'], tentando: false, falha: '', procurando: false, buscaFalhou: false, cadastro: '',
      perto: [{ nome: 'Fraca', forca: -80, aberta: true }, { nome: ' Casa\u2019s ', forca: -40, aberta: false }] },
    enviados: [], aoGuardar: null, erroNaConsulta: null,
    redes: async () => { if (r.erroNaConsulta) throw r.erroNaConsulta; return structuredClone(r.base); },
    guardarRede: async (...dados) => { r.enviados.push(dados); if (r.aoGuardar) throw r.aoGuardar; r.base.cadastro = dados[2]; r.base.guardadas.push(dados[0]); return structuredClone(r.base); },
    procurarRedes: async () => structuredClone(r.base), situacao: async () => ({ temSenha: true, podeCriar: false }), entrar: async () => {}, esquecerRede: async () => structuredClone(r.base),
  };
  return r;
}

(async () => {
  let ron = criarRon(), p = abrirPagina(ron);
  await p.acesso.verRedes();
  const nomes = p.$('redesPerto').filhos.map((b) => b.filhos[0].textContent);
  conferir(nomes.join('|') === ' Casa\u2019s |Fraca', 'mostra as redes encontradas, da mais forte para a mais fraca');
  const antes = p.$('redesPerto').filhos[0]; await p.acesso.verRedes();
  conferir(p.$('redesPerto').filhos[0] === antes, 'não redesenha a lista à toa, para não perder o toque');
  p.tocarNaRede(0);
  conferir(p.$('redeNome').hidden && !p.$('redeSenha').hidden && p.$('redeSenha').required && p.$('redesLista').hidden && !p.$('formRede').hidden, 'ao tocar numa rede, pede só a senha');
  p.$('redeSenha').value = 'senha-boa'; p.enviar('formRede'); await espera(20);
  conferir(ron.enviados[0][0] === ' Casa\u2019s ' && ron.enviados[0][1] === 'senha-boa' && p.$('formRede').hidden, 'guarda com o nome exato que o Ron encontrou');
  p.tocarNaRede(1); conferir(p.$('redeSenha').hidden && !p.$('redeSenha').required, 'rede aberta não pede senha');
  p.$('redeVoltar').onclick(); p.$('redeOutra').onclick();
  conferir(!p.$('redeNome').hidden && !p.$('redeSenha').hidden && !p.$('redeSenha').required, 'rede escondida: ainda dá para digitar o nome');

  // Erro 12
  ron = criarRon(); p = abrirPagina(ron); await p.acesso.verRedes(); p.tocarNaRede(0);
  ron.aoGuardar = SEM_RESPOSTA; ron.erroNaConsulta = SEM_RESPOSTA; p.$('redeSenha').value = 'senha-boa';
  p.enviar('formRede'); await espera(20); ron.erroNaConsulta = null; await espera(20);
  conferir(p.$('redeErro').textContent.startsWith('Não consegui confirmar o cadastro') && !p.$('formRede').hidden && p.$('redeSenha').value === 'senha-boa', 'erro 12: cadastro perdido é avisado, e a senha digitada continua ali');
  ron.aoGuardar = null; p.enviar('formRede'); await espera(20);
  conferir(p.$('redeErro').textContent === '' && p.$('formRede').hidden, 'erro 12: guardar de novo resolve e tira o aviso');

  ron = criarRon(); ron.base.perto[1].nome = 'Antiga'; p = abrirPagina(ron); await p.acesso.verRedes(); p.tocarNaRede(0);
  ron.aoGuardar = SEM_RESPOSTA; p.enviar('formRede'); await espera(20);
  conferir(p.$('redeErro').textContent.startsWith('Não consegui confirmar o cadastro'), 'erro 12: também avisa quando a rede já estava guardada');

  ron = criarRon(); p = abrirPagina(ron); await p.acesso.verRedes(); p.tocarNaRede(0);
  const guardar = ron.guardarRede; ron.guardarRede = async (...d) => { await guardar(...d); throw SEM_RESPOSTA; };
  p.enviar('formRede'); await espera(20);
  conferir(p.$('formRede').hidden && p.$('redeErro').textContent === '', 'se só a resposta se perdeu, confirma que chegou e não assusta à toa');

  ron = criarRon(); p = abrirPagina(ron); await p.acesso.verRedes(); p.tocarNaRede(0);
  ron.aoGuardar = VENCIDA; p.enviar('formRede'); await espera(20);
  const pediu = !p.$('entrada').hidden; ron.aoGuardar = null; p.enviar('formEntrada'); await espera(20);
  conferir(pediu && p.$('redeErro').textContent.startsWith('Não consegui confirmar o cadastro'), 'entrada vencida: depois de entrar, avisa que falta guardar');

  ron = criarRon(); ron.base.guardadas = ['Fraca']; let perguntas = 0; p = abrirPagina(ron, () => { perguntas++; return false; }); await p.acesso.verRedes(); p.tocarNaRede(1);
  p.enviar('formRede'); await espera(10);
  conferir(perguntas === 1 && !ron.enviados.length, 'rede guardada que aparece sem senha: pergunta antes de trocar');

  p.$('redeVoltar').onclick(); p.$('redeOutra').onclick(); p.$('redeNome').value = 'Fraca'; p.enviar('formRede'); await espera(10);
  conferir(perguntas === 2 && !ron.enviados.length, 'também pergunta quando o nome é digitado e a senha fica vazia');

  // Erro 13
  ron = criarRon(); p = abrirPagina(ron); await p.acesso.verRedes();
  ron.base.falha = 'Não consegui entrar na rede Casa.'; await p.acesso.verRedes();
  conferir(p.trazidos.includes(ron.base.falha), 'erro 13: o motivo da falha é trazido para a parte visível');
  ron.esquecerRede = async () => { throw Object.assign(new Error('Não consegui esquecer.'), { respondeu: true }); };
  const esquecer = () => p.$('redesGuardadas').filhos.at(-1).filhos[1].onclick();
  await esquecer(); await esquecer();
  conferir(p.trazidos.filter((t) => t === 'Não consegui esquecer.').length === 2, 'a mesma falha repetida volta a ser trazida para a tela');
  const aba = pagina.slice(pagina.indexOf('id="painel-wifi"'));
  conferir(aba.indexOf('id="redeErro"') < aba.indexOf('id="formRede"'), 'erro 13: o aviso fica no alto da aba, antes do formulário e das listas');

  ron = criarRon(); p = abrirPagina(ron); await p.acesso.verRedes(); p.tocarNaRede(0);
  ron.aoGuardar = Object.assign(new Error('Cabem 6 redes.'), { respondeu: true }); p.enviar('formRede'); await espera(20); await p.acesso.verRedes();
  conferir(p.$('redeErro').textContent === 'Cabem 6 redes.', 'a recusa do Ron continua na tela depois de uma consulta');
  ron = criarRon(); ron.base.buscaFalhou = true; p = abrirPagina(ron); await p.acesso.verRedes();
  conferir(p.$('redesTitulo').textContent.startsWith('A busca falhou'), 'busca que falhou é avisada');

  console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
  process.exit(falhas ? 1 : 0);
})();
