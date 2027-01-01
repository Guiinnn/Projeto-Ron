// Junta a página, os desenhos e o Ron simulado em previa.html, que abre com dois cliques,
// e grava em expCod/ron/pagina.h a página que vai para a placa.
// Rode depois de mudar algo em site/ ou design/: node site/montar.js
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const ler = (nome) => fs.readFileSync(path.join(__dirname, nome), 'utf8').replace(/\r\n/g, '\n');
const juntarTexto = (texto) => texto.replace(/<script src="(.+?)"><\/script>/g, (_, arquivo) => `<script>\n${ler(arquivo)}</script>`);
const juntar = (nome) => juntarTexto(ler(nome));
const montarPagina = () => juntar('pagina.html');
// A página que vai para a placa: a mesma, com o Ron de verdade no lugar do simulado.
function montarParaPlaca() {
  const trocas = [['<script src="ron-simulado.js"></script>', '<script src="ron-na-rede.js"></script>'], ['RonSimulado.criar()', 'RonNaRede.criar()']];
  let pagina = ler('pagina.html');
  for (const [de, para] of trocas) {
    if (pagina.split(de).length !== 2) throw new Error(`pagina.html precisa ter uma vez: ${de}`);
    pagina = pagina.replace(de, () => para);
  }
  return juntarTexto(pagina);
}
// \u003c no lugar de "<" impede que um </script> da página feche o script da prévia.
const montar = () => juntar('previa-modelo.html').replace("/*PAGINA*/''", () => JSON.stringify(montarPagina()).replace(/</g, '\\u003c'));

// Compactada, a página cabe melhor na placa; o navegador a abre sozinho.
function montarPaginaH() {
  const bytes = [...zlib.gzipSync(montarParaPlaca(), { level: 9 })], linhas = [];
  for (let i = 0; i < bytes.length; i += 32) linhas.push('  ' + bytes.slice(i, i + 32).join(',') + ',');
  return `// Gerado por site/montar.js. Não edite à mão: mude em site/ e gere de novo.\n#pragma once\n#include <stdint.h>\nstatic const uint8_t PAGINA[] = {\n${linhas.join('\n')}\n};\n`;
}

module.exports = { montar, montarPagina, montarParaPlaca };
if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'previa.html'), montar());
  fs.writeFileSync(path.join(__dirname, '../expCod/ron/pagina.h'), montarPaginaH());
}
