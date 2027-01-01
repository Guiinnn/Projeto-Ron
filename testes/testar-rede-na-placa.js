// Roda o expCod/ron/rede.h de verdade, com um Wi-Fi de mentira, no compilador do ESP32.
// Só a troca de nomes abaixo muda no arquivo; toda a lógica testada é a que vai para a placa.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const PASTA = path.join(__dirname, '../expCod/ron');

const raiz = path.join(process.env.LOCALAPPDATA || '', 'Arduino15/packages/esp32/tools/esp-x32');
const compilador = fs.existsSync(raiz) && fs.readdirSync(raiz).map((v) => path.join(raiz, v, 'bin/xtensa-esp32-elf-g++.exe')).find(fs.existsSync);
if (!compilador) { console.log('FALHOU - não achei o compilador do ESP32 em Arduino15. Sem ele, a rede não foi testada.'); process.exit(1); }

let rede = fs.readFileSync(path.join(PASTA, 'rede.h'), 'utf8').replace(/\r\n/g, '\n').replace(/^#(pragma once|include <.*)\n/gm, '');
const trocar = (de, para) => { if (!rede.includes(de)) throw new Error(`rede.h não tem mais: ${de}`); rede = rede.replaceAll(de, para); };
trocar('class Rede {\n public:\n', 'class Rede {\n public:\n  Mundo *m;\n  constexpr explicit Rede(Mundo *mundo) : m(mundo) {}\n');
trocar('Preferences p;', 'Preferences p(m);');
trocar('millis()', 'm->agora');
for (const nome of ['WiFi', 'MDNS', 'Serial']) trocar(`${nome}.`, 'm->');

const BASE = `#include "wifi-de-mentira.h"
${rede}
// "Celular" funciona e é fraca; "Casa" é forte. O Ron começa dentro de "Celular".
struct Cena {
  Mundo mundo; Rede rede{&mundo};
  constexpr Cena() {
    mundo.ar[0] = {"Casa", "senha-certa", -40, true}; mundo.ar[1] = {"Celular", "outra-certa", -70, true}; mundo.ar[2] = {"Vizinho", "x", -20, true};
    rede.iniciar(); rede.guardar("Celular", "outra-certa"); passar(20);
    if (!em("Celular")) throw "o Ron deveria comecar dentro de Celular";
  }
  constexpr void passar(int segundos, bool soPropria = false) { for (int i = 0; i < segundos * 2; i++) { mundo.andar(500); rede.atualizar(soPropria); } }
  constexpr bool em(const char *nome) const { return rede.dentro() && mundo.conectado && mundo.alvo == String(nome); }
};
`;
const CASOS = {
  'com a senha certa, entra na rede nova': `c.rede.guardar("Casa", "senha-certa"); c.passar(20); return c.em("Casa") && c.rede.falha().isEmpty();`,
  'com a senha errada, volta para a que funciona e conta o motivo': `c.rede.guardar("Casa", "errada-errada"); c.passar(60); return c.em("Celular") && c.rede.falha().tem("Casa") && c.rede.falha().tem("senha") && c.rede.temFalhaNova();`,
  'rede que não está por perto: volta e conta o motivo': `c.rede.guardar("Praia", "qualquer-uma"); c.passar(60); return c.em("Celular") && c.rede.falha().tem("Praia") && c.rede.falha().tem("2,4 GHz");`,
  'cadastrar outra no meio de uma tentativa funciona': `c.rede.guardar("Casa", "errada-errada"); c.passar(4); c.rede.guardar("Casa", "senha-certa"); c.passar(20); return c.em("Casa") && c.rede.falha().isEmpty();`,
  'esquecer a rede que está sendo tentada passa para a próxima': `c.rede.guardar("Casa", "errada-errada"); c.passar(4); c.rede.esquecer("Casa"); c.passar(20); return c.em("Celular") && c.rede.falha().isEmpty();`,
  'o aviso some quando a rede volta a funcionar, e não se repete à toa': `c.rede.esquecer("Celular"); c.rede.guardar("Casa", "nova-senha"); c.passar(30);
    if (!c.rede.temFalhaNova() || c.rede.falha().isEmpty()) return false;
    c.passar(200); if (c.rede.temFalhaNova() || !c.rede.propriaAberta()) return false;
    c.mundo.ar[0].senha = "nova-senha"; c.passar(120); return c.em("Casa") && c.rede.falha().isEmpty();`,
  'com duas redes ruins, a telinha avisa uma vez de cada': `c.rede.esquecer("Celular"); c.rede.guardar("Vizinho", "errada-1"); c.passar(5); c.rede.guardar("Casa", "errada-2");
    int avisos = 0; for (int i = 0; i < 300; i++) { c.passar(1); avisos += c.rede.temFalhaNova(); } return avisos == 2;`,
  'se a rede cai, abre o Wi-Fi próprio; quando volta, entra e fecha o próprio': `c.mundo.ar[1].ligado = false; c.passar(20); if (!c.rede.propriaAberta() || c.rede.dentro()) return false;
    c.mundo.ar[1].ligado = true; c.passar(50); if (!c.em("Celular") || !c.rede.propriaAberta()) return false;
    c.passar(70); return c.em("Celular") && !c.rede.propriaAberta();`,
  'entra em rede escondida, e de novo depois de religar': `c.mundo.ar[0].escondido = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20);
    if (!c.em("Casa") || !c.rede.falha().isEmpty()) return false;
    c.rede.esquecer("Celular"); c.mundo.conectado = false;
    Rede outra{&c.mundo}; outra.iniciar(); for (int i = 0; i < 40; i++) { c.mundo.andar(500); outra.atualizar(false); }
    return outra.dentro() && c.mundo.conectado && c.mundo.alvo == String("Casa");`,
  'longe da rede escondida, usa as outras e não fica avisando': `c.mundo.ar[0].escondido = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20); c.mundo.ar[0].ligado = false; c.rede.temFalhaNova();
    c.passar(10); if (!c.em("Celular")) return false;
    c.mundo.ar[1].ligado = false; c.passar(200); return c.rede.propriaAberta() && !c.rede.temFalhaNova() && c.rede.falha().tem("escondida Casa");`,
  'erro 15: a rede escondida longe não cobre o motivo de outra rede': `c.rede.esquecer("Celular"); c.mundo.ar[0].escondido = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20);
    c.mundo.ar[0].ligado = false; c.passar(60); if (!c.rede.falha().tem("escondida Casa")) return false;
    c.rede.guardar("Celular", "errada-errada"); c.passar(20);
    for (int i = 0; i < 180; i++) { c.passar(1); if (!c.rede.falha().tem("rede Celular")) return false; }
    c.rede.guardar("Celular", "outra-certa"); c.passar(40); return c.em("Celular") && c.rede.falha().isEmpty();`,
  'erro 15: esquecer a rede escondida, ou entrar em outra, tira o aviso dela': `c.mundo.ar[1].ligado = false; c.mundo.ar[0].escondido = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20); c.mundo.ar[0].ligado = false; c.passar(60);
    if (!c.rede.falha().tem("escondida Casa")) return false;
    c.mundo.ar[1].ligado = true; c.passar(60); if (!c.em("Celular") || !c.rede.falha().isEmpty()) return false;
    c.mundo.ar[1].ligado = false; c.passar(60); if (!c.rede.falha().tem("escondida Casa")) return false;
    c.rede.esquecer("Casa"); c.passar(60); return c.rede.falha().isEmpty();`,
  'rede escondida que apareceu uma vez na busca não é esquecida': `c.rede.esquecer("Celular"); c.mundo.ar[0].escondido = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20);
    c.mundo.ar[0].escondido = false; c.mundo.conectado = false; c.passar(20); if (!c.em("Casa")) return false;
    c.mundo.ar[0].escondido = true; c.mundo.conectado = false; c.passar(60); return c.em("Casa");`,
  'rede escondida cadastrada com a busca falhando também é lembrada': `c.rede.esquecer("Celular"); c.mundo.ar[0].escondido = true; c.mundo.radioRuim = true; c.rede.guardar("Casa", "senha-certa"); c.passar(20);
    if (!c.em("Casa")) return false;
    c.mundo.radioRuim = false; c.mundo.conectado = false; c.passar(60); return c.em("Casa");`,
  'rede comum que sumiu não é tentada às cegas': `c.mundo.ar[1].ligado = false; c.passar(5); for (int i = 0; i < 200; i++) { c.passar(1); if (c.mundo.entrando) return false; } return true;`,
  'cópia sem senha não se passa pela rede verdadeira': `c.mundo.ar[2] = {"Casa", "", -10, true}; c.rede.olhar(); c.passar(10); if (c.rede.porPerto(0).aberta) return false;
    c.mundo.ar[2] = c.mundo.ar[0]; c.mundo.ar[0] = {"Casa", "", -10, true}; c.rede.olhar(); c.passar(10); return !c.rede.porPerto(0).aberta && c.rede.porPerto(0).forca == -10;`,
  'mostra as redes por perto, sem repetir nem trocar de rede': `c.mundo.ar[2] = {"Casa", "senha-certa", -60, true}; c.rede.olhar(); if (!c.rede.procurando()) return false;
    for (int i = 0; i < 10; i++) { c.passar(1); if (!c.em("Celular")) return false; }
    return !c.rede.procurando() && !c.rede.buscaFalhou() && c.rede.quantasPorPerto() == 2 && c.rede.porPerto(0).nome == String("Casa") && c.rede.porPerto(0).forca == -40 && !c.rede.porPerto(0).aberta;`,
  'rede sem senha aparece como aberta, e nome ilegível fica de fora': `c.mundo.ar[2].senha = ""; c.mundo.ar[0].nome = "Casa\\xe9"; c.rede.olhar(); c.passar(10);
    return c.rede.quantasPorPerto() == 2 && c.rede.porPerto(1).nome == String("Vizinho") && c.rede.porPerto(1).aberta;`,
  'com redes demais, ficam as 12 mais fortes': `for (int i = 0; i < 20; i++) { c.mundo.ar[i].nome = String((char)('a' + i)); c.mundo.ar[i].forca = -90 + i; c.mundo.ar[i].ligado = true; }
    c.rede.olhar(); c.passar(10); if (c.rede.quantasPorPerto() != 12) return false;
    for (int i = 0; i < 12; i++) if (c.rede.porPerto(i).forca < -82) return false;
    return true;`,
  'cadastrar durante a busca da lista funciona': `c.rede.olhar(); c.passar(1); c.rede.guardar("Casa", "senha-certa"); c.passar(20); return c.em("Casa") && c.rede.falha().isEmpty() && !c.rede.procurando();`,
  'cadastrar duas vezes seguidas não derruba a busca': `c.rede.guardar("Casa", "errada-errada"); c.passar(1); c.rede.guardar("Casa", "senha-certa"); c.passar(20); return c.em("Casa") && c.rede.falha().isEmpty() && !c.rede.buscaFalhou();`,
  'pedir a lista no meio de uma tentativa espera ela acabar': `c.rede.guardar("Casa", "senha-certa"); c.passar(4); c.rede.olhar(); c.passar(20); return c.em("Casa") && !c.rede.procurando() && !c.rede.buscaFalhou();`,
  'pedir a lista no Wi-Fi próprio, sem rede guardada, não fecha o próprio': `c.rede.esquecer("Celular"); c.passar(10); c.rede.olhar(); c.passar(10);
    return c.rede.propriaAberta() && !c.rede.dentro() && !c.rede.procurando() && c.rede.quantasPorPerto() == 3;`,
  'busca da lista que falha é contada à página': `c.mundo.radioRuim = true; c.rede.olhar(); c.passar(10); return c.em("Celular") && c.rede.buscaFalhou() && !c.rede.procurando();`,
  'sem senha do site, sai de toda rede e só abre a própria': `c.passar(60, true); if (!c.rede.foraDeOutraRede() || c.mundo.conectado || !c.rede.propriaAberta()) return false;
    c.passar(20); return c.em("Celular") && !c.rede.foraDeOutraRede();`,
};

const provisoria = fs.mkdtempSync(path.join(os.tmpdir(), 'ron-rede-'));
function compilar(corpo) {
  const arquivo = path.join(provisoria, 'teste.cpp');
  fs.writeFileSync(arquivo, `${BASE}\nconstexpr bool caso() { Cena c; ${corpo} }\nstatic_assert(caso());\n`);
  const r = spawnSync(compilador, ['-std=gnu++2a', '-fimplicit-constexpr', '-fsyntax-only', '-fconstexpr-ops-limit=400000000', '-fconstexpr-loop-limit=2000000', '-I', PASTA, '-I', __dirname, arquivo], { encoding: 'utf8' });
  return r.status === 0 ? '' : (r.stderr || String(r.error)).slice(0, 1500);
}
let falhas = 0;
for (const [nome, corpo] of Object.entries(CASOS)) {
  const erro = compilar(corpo);
  console.log(`${erro ? 'FALHOU' : 'ok    '} - rede: ${nome}${erro ? '\n' + erro : ''}`);
  if (erro) falhas++;
}
const erro = compilar('return c.em("Casa");');
if (!/static assertion failed/.test(erro)) { console.log('FALHOU - o teste não acusou um resultado errado de propósito\n' + erro); falhas++; }
fs.rmSync(provisoria, { recursive: true, force: true });
console.log(falhas ? `\n${falhas} teste(s) falharam.` : '\nTodos os testes passaram.');
process.exit(falhas ? 1 : 0);
