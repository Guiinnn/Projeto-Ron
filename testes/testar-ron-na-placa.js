// Confere o programa da V.0.2 (expCod/ron) sem a placa.
// tema.h e comportamento.h são testados pelo compilador do próprio ESP32: ele faz as contas ao compilar
// e recusa o arquivo se um resultado não for o esperado. Assim o código testado é o que vai para a placa.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { TEMAS, ANIMACOES, pontosDoQuadro, gerarTexto } = require('../expCod/ron/gerar.js');
const simulado = require('../site/ron-simulado.js');
const PASTA = path.join(__dirname, '../expCod/ron');
let falhas = 0;
const conferir = (ok, texto) => { console.log(`${ok ? 'ok    ' : 'FALHOU'} - ${texto}`); if (!ok) falhas++; };
const ler = (nome) => fs.readFileSync(path.join(PASTA, nome), 'utf8').replace(/\r\n/g, '\n');

// ---------- Desenhos gravados
let total = 0;
for (const tema of TEMAS) {
  const texto = ler(`tema${tema.id}.h`);
  const vetor = (nome) => texto.match(new RegExp(`${nome}${tema.id}\\[\\] = \\{([^}]*)\\}`))[1].split(',').filter((n) => n.trim()).map(Number);
  const indice = vetor('indice'), posicoes = vetor('posicoes'), dados = vetor('dados');
  const trechos = [...texto.matchAll(/^ {2}\{(\d+), (\d+), (\d+)\},/gm)].map((m) => m.slice(1).map(Number));
  let diferentes = 0;
  ANIMACOES.forEach((a, k) => {
    for (let i = 0; i < a.quadros; i++) {
      const imagem = indice[trechos[k][0] + i], tela = [];
      for (let j = posicoes[imagem]; j < posicoes[imagem + 1]; j += 2) for (let n = 0; n < dados[j]; n++) tela.push(dados[j + 1]);
      const esperado = pontosDoQuadro(tema, a, i);
      if (tela.length !== 1024 || esperado.some((v, p) => ((tela[(p >> 10) * 128 + p % 128] >> ((p >> 7) & 7)) & 1) !== v)) diferentes++;
    }
  });
  conferir(trechos.length === ANIMACOES.length && !diferentes, `tema ${tema.nome}: todos os quadros iguais à prévia (${indice.length} quadros, ${diferentes} diferentes)`);
  conferir(texto === gerarTexto(tema), `tema ${tema.nome}: arquivo atualizado em relação ao design`);
  total += indice.length * 2 + posicoes.length * 4 + dados.length;
}
conferir(total <= 400000, `os desenhos cabem na placa (${total} bytes)`);
const enumAnimacoes = ler('tema.h').match(/enum class Animacao[^{]*\{([^}]*)\}/)[1].split(',').map((n) => n.trim().toLowerCase());
conferir(enumAnimacoes.join() === ANIMACOES.map((a) => a.nome).join(), 'as animações estão na mesma ordem no gerador e no programa');

// ---------- Endereços do site: sem chave, só os três que servem para entrar
const rotas = [...ler('site.h').matchAll(/web_\.on\("(\/api\/\w+)", HTTP_(\w+), \[this\] \{\s*(.*)/g)];
const abertas = rotas.filter((r) => !/^if \(!?autorizado\(\)\)/.test(r[3]));
conferir(rotas.length === 9 && abertas.map((r) => r[1]).join() === '/api/situacao,/api/entrar,/api/senha' && abertas.every((r) => r[3].startsWith('if (aqui())')),
  `site: todo endereço que mexe no Ron exige a chave (${rotas.length} endereços)`);

// ---------- Código C++
function acharCompilador() {
  const raiz = path.join(process.env.LOCALAPPDATA || '', 'Arduino15/packages/esp32/tools/esp-x32');
  if (!fs.existsSync(raiz)) return null;
  return fs.readdirSync(raiz).map((v) => path.join(raiz, v, 'bin/xtensa-esp32-elf-g++.exe')).find(fs.existsSync) || null;
}
const compilador = acharCompilador();
if (!compilador) {
  console.log('FALHOU - não achei o compilador do ESP32 em Arduino15. Sem ele, o comportamento não foi testado.');
  process.exit(1);
}
const provisoria = fs.mkdtempSync(path.join(os.tmpdir(), 'ron-teste-'));
// Devolve '' se o compilador aceitou tudo.
function compilar(codigo) {
  const arquivo = path.join(provisoria, 'teste.cpp');
  fs.writeFileSync(arquivo, codigo);
  const r = spawnSync(compilador, ['-std=gnu++2a', '-fsyntax-only', '-Wall', '-Wextra', '-Werror', '-fconstexpr-ops-limit=400000000', '-fconstexpr-loop-limit=2000000', '-I', PASTA, arquivo], { encoding: 'utf8' });
  return r.status === 0 ? '' : (r.stderr || String(r.error)).slice(0, 1500);
}

const BASE = `#include "comportamento.h"
struct Passo { uint32_t quando; const char *nome, *valor; };
// Executa os comandos e devolve o Ron no instante final. Um comando recusado estraga o resultado de propósito.
template <size_t N> constexpr Comportamento rodar(const Passo (&passos)[N], uint32_t fim, uint32_t comeco = 0) {
  Comportamento r{Ajustes(), comeco};
  for (const Passo &p : passos) if (!r.comando(p.nome, p.valor, comeco + p.quando)) throw "recusado";
  r.atualizar(comeco + fim);
  return r;
}
constexpr bool recusa(const char *nome, const char *valor) {
  Comportamento r{Ajustes(), 0};
  return !r.comando(nome, valor, 1000) && r.modo() == Modo::Normal && r.ajustes().brilho == 80;
}
`;
const MEMORIA = `#include "memoria.h"
// Memória de mentira, com um tema que não existe.
struct Falsa {
  uint8_t tema = 2, brilho = 45, acordado = 7, cochilo = 1;
  int gravacoes = 0;
  constexpr uint8_t &lugar(const char *n) { return igual(n, "tema") ? tema : igual(n, "brilho") ? brilho : igual(n, "acordado") ? acordado : cochilo; }
  constexpr uint8_t getUChar(const char *n, uint8_t) { return lugar(n); }
  constexpr size_t putUChar(const char *n, uint8_t v) { lugar(n) = v; gravacoes++; return 1; }
};
constexpr bool memoriaRuim(uint8_t brilhoNovo) {
  Falsa f;
  Ajustes a = consertar(lerDe(f));
  if (a.tema != 0 || a.brilho != 45 || a.minutosAcordado != 7) return false;
  a.brilho = brilhoNovo;
  if (!gravarEm(f, a) || f.gravacoes != 2) return false;
  const Ajustes depois = lerDe(f);
  return ajustesValidos(depois) && depois.brilho == brilhoNovo && depois.minutosAcordado == 7 && gravarEm(f, a) && f.gravacoes == 2;
}
`;
const REGRAS = `#include "regras.h"
constexpr const char *S63 = "123456789012345678901234567890123456789012345678901234567890123";
constexpr uint32_t depoisDe(int erros, uint32_t passou, uint32_t comeco) { Tentativas t; for (int i = 0; i < erros; i++) t.errou(comeco); return t.espera(comeco + passou); }
constexpr bool perdoa() { Tentativas t; for (int i = 0; i < 9; i++) t.errou(0); t.acertou(); t.errou(0); return t.espera(0) == 0; }
`;
const TEMA_FALSO = `
constexpr uint16_t indice[] = {0, 1, 0};
constexpr uint32_t posicoes[] = {0, 10, 20, 30};
constexpr uint8_t dados[] = {255,1, 255,1, 255,1, 255,1, 4,9,  255,1, 255,1, 255,1, 255,1, 5,9,  255,1, 255,1, 255,1, 255,1, 3,9};
constexpr Tema tema(uint16_t const *i, uint32_t crc) { return {"x", nullptr, 3, 3, 30, i, posicoes, dados, crc}; }
constexpr uint16_t soCurta[] = {2, 2, 2}, foraDaLista[] = {3, 3, 3};
constexpr uint32_t passaDoFim[] = {0, 10, 20, 40}, impar[] = {0, 9, 20, 30};
constexpr bool abreCom(const uint32_t *p, uint32_t quadro) { uint8_t tela[TAMANHO_TELA] = {}; constexpr uint16_t i[] = {0, 2}; return descompactar(Tema{"x", nullptr, 2, 3, 30, i, p, dados, 0}, quadro, tela); }
constexpr bool abre(const uint16_t *i, uint32_t quadro) { uint8_t tela[TAMANHO_TELA] = {}; return descompactar(tema(i, 0), quadro, tela) && tela[1019] == 1 && tela[1023] == 9; }
`;
const PROVAS = {
  'cochila aos 5 minutos, por 1 minuto, e acorda sozinho': `
    constexpr Passo p[] = {{0, "acordar", ""}};
    static_assert(rodar(p, 299999).modo() == Modo::Normal && rodar(p, 300000).modo() == Modo::Cochilo);
    static_assert(rodar(p, 359999).modo() == Modo::Cochilo && rodar(p, 360000).modo() == Modo::Normal && rodar(p, 660000).modo() == Modo::Cochilo);`,
  'a expressão dura 10 segundos, e o brilho não a interrompe': `
    constexpr Passo p[] = {{0, "expressao", "bravo"}, {4000, "brilho", "30"}};
    static_assert(rodar(p, 9999).animacao() == Animacao::Bravo && rodar(p, 10000).animacao() == Animacao::Normal && rodar(p, 5000).ajustes().brilho == 30);`,
  '"Dormir" apaga a tela 10 segundos depois e só acorda com comando': `
    constexpr Passo p[] = {{0, "dormir", ""}}, q[] = {{0, "dormir", ""}, {900000000, "brilho", "50"}};
    static_assert(rodar(p, 9999).modo() == Modo::Dormindo && rodar(p, 10000).modo() == Modo::Apagado && rodar(p, 4000000000u).modo() == Modo::Apagado);
    static_assert(rodar(q, 900000001).modo() == Modo::Normal);`,
  'continua certo quando o relógio da placa recomeça do zero (49 dias)': `
    constexpr Passo p[] = {{0, "expressao", "feliz"}};
    constexpr uint32_t perto = UINT32_MAX - 5000;
    static_assert(rodar(p, 9999, perto).animacao() == Animacao::Feliz && rodar(p, 10000, perto).modo() == Modo::Normal);
    static_assert(rodar(p, 299999, perto).modo() == Modo::Normal && rodar(p, 300000, perto).modo() == Modo::Cochilo);`,
  'recusa comandos e valores errados sem mudar nada': `
    static_assert(recusa("brilho", "4") && recusa("brilho", "101") && recusa("brilho", "") && recusa("brilho", "-5") && recusa("brilho", " 50") && recusa("brilho", "336") && recusa("brilho", "99999999999"));
    static_assert(recusa("tema", "x") && recusa("tema", "") && recusa("expressao", "sono") && recusa("minutosAcordado", "0") && recusa("minutosCochilo", "61"));
    static_assert(recusa("", "") && recusa("x", "1") && recusa("dormi", "") && recusa("dormirr", ""));`,
  'escolhe o quadro certo e repete só a parte que deve': `
    constexpr Trecho a{100, 250, 250}, b{10, 123, 23};
    static_assert(quadroNoInstante(a, 0) == 100 && quadroNoInstante(a, 39) == 100 && quadroNoInstante(a, 40) == 101 && quadroNoInstante(a, 9999) == 349 && quadroNoInstante(a, 60000) == 349);
    static_assert(quadroNoInstante(b, 122 * 40) == 132 && quadroNoInstante(b, 123 * 40) == 33 && quadroNoInstante(b, 223 * 40) == 33 && quadroNoInstante(b, 4000000000u) < 133);`,
  'um ajuste guardado inválido não estraga os outros nem os novos': `
    static_assert(memoriaRuim(30));`,
  'senhas erradas: 4 passam, depois a espera dobra até 16 minutos': `
    static_assert(depoisDe(4, 0, 9) == 0 && depoisDe(5, 0, 9) == 30000 && depoisDe(5, 30000, 9) == 0 && depoisDe(6, 0, 9) == 60000 && depoisDe(99, 0, 9) == 960000 && depoisDe(5, 1000, UINT32_MAX) == 29000 && perdoa());`,
  'aceita só senhas e nomes de rede do tamanho certo': `
    static_assert(!senhaDoSiteValida("1234567") && senhaDoSiteValida("12345678") && !senhaDoSiteValida("") && senhaDeRedeValida("") && !senhaDeRedeValida("1234567") && senhaDeRedeValida(S63));
    static_assert(!nomeDeRedeValido("") && nomeDeRedeValido("a") && !nomeDeRedeValido(S63));
    constexpr uint8_t a[] = {1, 2}, b[] = {1, 3}; static_assert(iguaisSemPressa(a, a, 2) && !iguaisSemPressa(a, b, 2));`,
  'só mostra nomes de rede em UTF-8 correto': `
    static_assert(utf8Certo("") && utf8Certo("Casa 2,4") && utf8Certo("Jos\\xc3\\xa9") && utf8Certo("\\xe2\\x80\\x99") && utf8Certo("\\xf0\\x9f\\x93\\xb6"));
    static_assert(!utf8Certo("\\xe9") && !utf8Certo("a\\xc3") && !utf8Certo("\\xc0\\x80") && !utf8Certo("\\xe0\\x80\\x80") && !utf8Certo("\\xed\\xa0\\x80") && !utf8Certo("\\xf4\\x90\\x80\\x80") && !utf8Certo("\\xff"));`,
  'a primeira senha só nasce pelo Wi-Fi próprio, com o Ron fora de outra rede': `
    static_assert(podeCriarSenha(false, false, true, true, true));
    static_assert(!podeCriarSenha(true, false, true, true, true) && !podeCriarSenha(false, true, true, true, true) && !podeCriarSenha(false, false, false, true, true)
      && !podeCriarSenha(false, false, true, false, true) && !podeCriarSenha(false, false, true, true, false));`,
  'uma rede com senha errada não impede de tentar a próxima': `
    constexpr bool rodada() {
      Escolha<6> e; e.comecarBusca(); e.vi(0, -40); e.vi(1, -70); e.vi(-1, -10); e.vi(1, -90);
      if (e.melhor(-1) != 0 || e.melhor(1) != 1 || e.melhor(5) != 0) return false;
      e.falhou(0); e.comecarBusca(); e.vi(0, -40); e.vi(1, -70);
      if (e.melhor(0) != 1) return false;
      e.falhou(1); if (e.melhor(-1) != -1) return false;
      e.novaRodada(); return e.melhor(-1) == 0;
    }
    static_assert(rodada());`,
  'recusa desenhos que não preencham a tela exata': `${TEMA_FALSO}
    static_assert(abre(indice, 0) && !abre(indice, 1) && !abre(indice, 3) && !abre(soCurta, 0) && !abre(foraDaLista, 0));
    static_assert(abreCom(posicoes, 0) && !abreCom(passaDoFim, 1) && !abreCom(impar, 0));`,
};
for (const [nome, codigo] of Object.entries(PROVAS)) {
  const erro = compilar(BASE + MEMORIA + REGRAS + codigo);
  conferir(!erro, `${nome}${erro && `\n${erro}`}`);
}
conferir(compilar(`${BASE}static_assert(recusa("brilho", "50"));`).includes('static assertion failed'), 'o teste acusa um resultado errado');

// O CRC de verdade: o compilador confere os dois temas inteiros.
const crc = compilar('#include "temaSemBoca.h"\n#include "temaComBoca.h"\nstatic_assert(dadosIntegros(temaSemBoca) && dadosIntegros(temaComBoca));');

(async () => {
  // Sequências sorteadas: a placa precisa fazer o mesmo que o Ron simulado que o usuário aprovou.
  let semente = 7;
  const sorteio = (n) => { semente = (semente * 1103515245 + 12345) % 2147483648; return Math.floor(semente / 65536) % n; };
  const OPCOES = [
    () => ['expressao', simulado.EXPRESSOES[sorteio(6)]], () => ['expressao', simulado.EXPRESSOES[sorteio(6)]], () => ['tema', simulado.TEMAS[sorteio(2)]], () => ['brilho', 5 + sorteio(96)],
    () => ['minutosAcordado', 1 + sorteio(8)], () => ['minutosCochilo', 1 + sorteio(4)], () => ['demonstracao', ''], () => ['dormir', ''], () => ['acordar', ''],
  ];
  const ESPERAS = [0, 500, 2000, 9500, 10000, 21000, 60000, 180000, 300000, 420000];
  const nomeModo = (m) => m[0].toUpperCase() + m.slice(1);
  let codigo = BASE, conferencias = 0;
  for (let s = 0; s < 30; s++) {
    let agora = 0;
    const r = simulado.criar(() => agora / 1000), passos = [], provas = [];
    for (let i = 0; i < 15; i++) {
      agora += ESPERAS[sorteio(ESPERAS.length)];
      const [nome, valor] = OPCOES[sorteio(OPCOES.length)]();
      await r.comando(nome, valor);
      passos.push(`{${agora}u, "${nome}", "${valor}"}`);
    }
    for (let i = 0; i < 6; i++) {
      agora += ESPERAS[sorteio(ESPERAS.length)];
      const e = await r.estado(), x = `rodar(p${s}, ${agora}u)`, ms = (v) => (v === null ? 'SEM_FIM' : `${Math.round(v * 1000)}u`);
      provas.push(`static_assert(${x}.modo() == Modo::${nomeModo(e.modo)} && ${x}.expressao() == Animacao::${nomeModo(e.expressao)} && ${x}.passaram(${agora}u) == ${ms(e.passaram)} && ${x}.faltam(${agora}u) == ${ms(e.faltam)}`
        + ` && ${x}.ajustes().tema == ${simulado.TEMAS.indexOf(e.tema)} && ${x}.ajustes().brilho == ${e.brilho} && ${x}.ajustes().minutosAcordado == ${e.minutosAcordado} && ${x}.ajustes().minutosCochilo == ${e.minutosCochilo});`);
      conferencias++;
    }
    codigo += `constexpr Passo p${s}[] = {${passos.join(', ')}};\n${provas.join('\n')}\n`;
  }
  const erro = compilar(codigo);
  conferir(!erro, `a placa se comporta como o Ron simulado (30 sequências sorteadas, ${conferencias} conferências)${erro && `\n${erro}`}`);
  conferir(!crc, `olhos sem dados corrompidos: o CRC dos dois temas confere${crc && `\n${crc}`}`);
  fs.rmSync(provisoria, { recursive: true });
  console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
  process.exit(falhas ? 1 : 0);
})();
