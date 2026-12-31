// Junta animacao.html e os desenhos num arquivo só, que abre em qualquer lugar.
// Rode depois de mudar os desenhos: node design/montar.js
const fs = require('fs');
const ler = (nome) => fs.readFileSync(`${__dirname}/${nome}`, 'utf8').replace(/\r\n/g, '\n');
const montar = () => ler('animacao.html').replace(/<script src="(.+?)"><\/script>/g, (_, nome) => `<script>\n${ler(nome)}</script>`);

module.exports = montar;
if (require.main === module) fs.writeFileSync(`${__dirname}/ron-em-movimento.html`, montar());
