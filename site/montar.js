// Junta a página, os desenhos e o Ron simulado em previa.html, que abre com dois cliques.
// Rode depois de mudar algo em site/ ou design/: node site/montar.js
const fs = require('fs');
const path = require('path');
const ler = (nome) => fs.readFileSync(path.join(__dirname, nome), 'utf8').replace(/\r\n/g, '\n');
const montarPagina = () => ler('pagina.html').replace(/<script src="(.+?)"><\/script>/g, (_, nome) => `<script>\n${ler(nome)}</script>`);
// \u003c no lugar de "<" impede que um </script> da página feche o script da prévia.
const montar = () => ler('previa-modelo.html').replace("/*PAGINA*/''", () => JSON.stringify(montarPagina()).replace(/</g, '\\u003c'));

module.exports = { montar, montarPagina };
if (require.main === module) fs.writeFileSync(path.join(__dirname, 'previa.html'), montar());
