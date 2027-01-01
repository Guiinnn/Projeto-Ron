# Erros

## 1 - Trava de senhas acusou texto comum
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** bug (alarme falso)
- **O que houve:** a trava barrou três arquivos sem senha, entre eles `tarefas/001-readme.md`.
- **Mensagem exata:** `commit eaa2d60, tarefas/001-readme.md: senha escrita no texto`
- **Feito antes:** primeira versão da trava, com os testes passando.
- **Como repetir:** enviar um texto com a palavra "chaveiro" entre aspas, seguida de outro trecho entre aspas.
- **Quem percebeu:** Líder, ao rodar a trava nos commits reais.
- **Causa:** a regra não exigia `=` ou `:` entre o nome e o valor.
- **Solução:** exigir `=`, `:` ou `#define`.
- **Proteção:** teste "texto com a palavra chaveiro entre aspas", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido.

## 2 - Trava de senhas deixava passar casos comuns
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** reprovação do QA (1ª)
- **O que houve:** a trava não rodava em branches sem a pasta `.githooks`, como a `main`. Também não via senha sem aspas com nome em minúsculas, `wifiMulti.addAP` nem variável com `PROGMEM`.
- **Mensagem exata:** nenhuma. O envio era aceito em silêncio.
- **Feito antes:** correção do erro 1.
- **Como repetir:** criar uma branch a partir de um commit anterior à trava, gravar uma senha falsa e enviar para um repositório local.
- **Quem percebeu:** QA.
- **Causa:** o Git procurava a trava nos arquivos da branch aberta, e as regras cobriam poucas formas de escrever senha.
- **Solução:** instalar uma cópia em `.git/hooks`, que vale para todas as branches, e ampliar as regras.
- **Proteção:** testes "branch que não tem a pasta da trava", "minúsculas sem aspas", "configuração YAML", "comentário no código", "espaços em volta do igual", "wifiMulti.addAP", "vetor com PROGMEM" e "String com PROGMEM", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido, confirmado pelo QA no commit 97e63ae.

## 3 - Correção da trava deixou de barrar nomes como passphrase
- **Data e tarefa:** 2026-12-31, tarefa 002
- **Tipo:** reprovação do QA (2ª)
- **O que houve:** variáveis chamadas `passphrase`, `passwifi`, `passcode` ou `tokenbot`, com a senha entre aspas, passavam.
- **Mensagem exata:** nenhuma. O envio era aceito em silêncio.
- **Feito antes:** correção do erro 2.
- **Como repetir:** gravar uma senha falsa numa variável com um desses nomes e enviar para um repositório local.
- **Quem percebeu:** QA.
- **Causa:** para evitar alarme falso com "passo", a regra recusava qualquer letra minúscula depois de "pass" ou "token".
- **Solução:** aceitar nomes amplos e excluir só as palavras comuns conhecidas.
- **Proteção:** testes "nomes de senha" (18 formas), "jeitos de escrever" (13 formas) e "outros modelos e palavras parecidas", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido, confirmado pelo QA no commit 97e63ae.

## 4 - Buraco no contorno do olho do curioso com boca
- **Data e tarefa:** 2026-12-31, tarefa 003
- **Tipo:** bug de desenho
- **O que houve:** faltava 1 ponto no contorno de baixo do olho esquerdo, parado e em 59 quadros da animação.
- **Mensagem exata:** nenhuma.
- **Feito antes:** desenho da proposta 1.
- **Como repetir:** em `design/desenhos-com-boca.js`, tirar `iris: [10, 11]` do curioso e olhar a coluna 42, linha 52.
- **Quem percebeu:** QA, como sugestão. O usuário pediu a correção.
- **Causa:** a íris era grande demais para esse olho mais baixo e apagava o contorno.
- **Solução:** íris um pouco menor nesse olho.
- **Proteção:** teste "contorno de baixo do olho sem buracos", em `testes/testar-desenhos.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 1153647.

## 5 - Teste dizia conferir uma proteção sem provar
- **Data e tarefa:** 2026-12-31, tarefa 006
- **Tipo:** reprovação do QA (1ª)
- **O que houve:** sem a linha `if (fim > t.tamanhoDados) return false;` do `olhosRon.ino`, o teste continuava passando. O programa estava certo; só o teste falhava em acusar.
- **Mensagem exata:** "Todos os testes passaram."
- **Feito antes:** testes novos para as proteções de `descompactar()`, no commit c47e8c5.
- **Como repetir:** numa cópia do commit c47e8c5, apagar essa linha e rodar `node testes/testar-olhos-na-placa.js`.
- **Quem percebeu:** QA.
- **Causa:** o caso usava uma imagem que já enchia a tela, e outra proteção a barrava antes. O Líder provou só uma das proteções.
- **Solução:** caso com a última imagem deslocada para além dos dados, e outro com quantidade ímpar de bytes.
- **Proteção:** teste "imagem inexistente, fora dos dados ou incompleta é recusada", em `testes/testar-olhos-na-placa.js`. Cada proteção foi retirada numa cópia, e o teste acusou todas.
- **Situação:** resolvido, confirmado pelo QA no commit 4e093ff.

## 6 - Ajuste guardado inválido fazia perder os ajustes novos
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** bug
- **O que houve:** com um valor inválido na memória, o Ron usava os ajustes de fábrica, mas não consertava o valor. Um brilho novo era aceito e se perdia ao desligar.
- **Mensagem exata:** `AVISO: ajustes guardados inválidos. Usando os de fábrica.`
- **Feito antes:** primeira versão de `expCod/ron/memoria.h`.
- **Como repetir:** guardar o tema 2, que não existe, mudar o brilho para 30 e religar: ele volta a 80.
- **Quem percebeu:** QA, ao aprovar a etapa.
- **Causa:** a gravação comparava com o ajuste em uso, e não com o que estava guardado.
- **Solução:** trocar só o valor inválido, gravar o conserto e comparar com o que está na memória.
- **Proteção:** teste "um ajuste guardado inválido não estraga os outros nem os novos", em `testes/testar-ron-na-placa.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 4802c03.

## 7 - Falha de comando podia sumir da página sem ser vista
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** bug
- **O que houve:** se um comando falhasse depois de outro mais novo ser enviado, nada aparecia. Com um comando só, o aviso sumia em menos de 1 segundo.
- **Mensagem exata:** nenhuma.
- **Feito antes:** correção que faz a página ignorar respostas atrasadas.
- **Como repetir:** fazer um comando falhar em 400 ms e mandar outro, que dá certo, 50 ms depois.
- **Quem percebeu:** QA, ao aprovar a etapa.
- **Causa:** a página ignorava tudo o que vinha de um pedido antigo, inclusive a falha.
- **Solução:** `site/pedidos.js` sempre mostra a falha de um comando e a mantém por 6 segundos. Também desiste de um pedido sem resposta depois de 5 segundos.
- **Proteção:** 5 testes "pedidos", em `testes/testar-site.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 4802c03.

## 8 - Telinha demorava depois de reiniciar
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** bug
- **O que houve:** em alguns reinícios, a tela levava cerca de 2,3 segundos para responder.
- **Mensagem exata:** `ERRO: a tela não respondeu. Confira os fios e o endereço (0x3C ou 0x3D).`, 2 vezes seguidas.
- **Feito antes:** primeira gravação do `ron.ino`. O Líder chegou a descartar a causa cedo demais, depois de só 10 reinícios sem demora.
- **Como repetir:** reiniciar a placa várias vezes enquanto ela desenha. Sem o conserto: 5 demoras em 50.
- **Quem percebeu:** Líder, medindo pelo cabo.
- **Causa:** provável: reiniciada no meio de um envio, a tela segurava o fio de dados.
- **Solução:** `destravar()`, em `tela.h`, solta o fio ao ligar. Com ele: 0 demoras em 60.
- **Proteção:** sem teste automático, porque só acontece com a placa e a tela de verdade. A medida fica registrada aqui.
- **Situação:** resolvido, pela medida na placa.

## 9 - Dava para criar a primeira senha sem estar no Wi-Fi do Ron
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** reprovação do QA (1ª), segurança
- **O que houve:** com o Ron numa rede e sem senha do site, outro aparelho dessa rede poderia criar a senha.
- **Mensagem exata:** nenhuma.
- **Feito antes:** primeira versão de `expCod/ron/site.h`, no commit 4802c03.
- **Como repetir:** apagar a senha pelo botão BOOT e, de um computador da mesma rede, criar uma rota até 192.168.4.1 e mandar `nova` para `/api/senha`. O QA concluiu pelo código; ninguém fez o ataque na placa.
- **Quem percebeu:** QA.
- **Causa:** o programa conferia só o endereço de chegada, que também se alcança pela rede da casa.
- **Solução:** sem senha do site, o Ron sai das outras redes e só mantém a própria. Criar a senha exige isso.
- **Proteção:** testes "a primeira senha só nasce pelo Wi-Fi próprio", em `testes/testar-ron-na-placa.js`, e "sem senha do site, sai de toda rede", em `testes/testar-rede-na-placa.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 5c1cf21. No erro 9, só pelo código: o ataque não foi feito na placa.

## 10 - Uma rede com senha errada impedia o Ron de usar as outras
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** reprovação do QA (1ª)
- **O que houve:** o Ron tentava para sempre a rede conhecida mais forte, mesmo com a senha errada.
- **Mensagem exata:** `AVISO: não consegui entrar na rede. Confira a senha dela.`
- **Feito antes:** primeira versão de `expCod/ron/rede.h`, no commit 4802c03.
- **Como repetir:** dentro de uma rede fraca que funciona, cadastrar uma mais forte com a senha errada.
- **Quem percebeu:** QA.
- **Causa:** a escolha não lembrava quais redes já tinham falhado.
- **Solução:** pula as que falharam e só as tenta de novo na próxima rodada.
- **Proteção:** `testes/testar-rede-na-placa.js`, que roda o `rede.h` de verdade com um Wi-Fi de mentira. Tirando a correção, ele acusa.
- **Situação:** resolvido, confirmado pelo QA no commit 5c1cf21.

## 11 - A página não contava que o Ron não entrou na rede
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** reprovação do QA (1ª e 2ª)
- **O que houve:** com a senha da rede errada, a página dizia que estava guardada, e o endereço prometido nunca aparecia.
- **Mensagem exata:** "Guardada. O endereço novo aparece na telinha."
- **Feito antes:** primeira versão da aba Wi-Fi, no commit 4802c03.
- **Como repetir:** cadastrar uma rede com a senha errada.
- **Quem percebeu:** QA.
- **Causa:** o motivo só saía pelo cabo.
- **Solução:** a página acompanha a tentativa e mostra o motivo; a telinha também avisa.
- **2ª reprovação (commit 5c1cf21):** se o celular perdia o Ron por um instante, a página parava em "Tentando entrar na rede" e não voltava a perguntar. Agora ela insiste por até 3 minutos e, se desistir, avisa.
- **Proteção:** testes do motivo da falha, em `testes/testar-rede-na-placa.js`, e testes "redes", com queda no meio, em `testes/testar-site.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 219e349.

## 12 - Cadastro de rede perdido sumia sem aviso
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** reprovação do QA (3ª)
- **O que houve:** se o envio não chega ao Ron, a página volta ao normal em segundos, sem dizer que a rede não foi guardada.
- **Mensagem exata:** "O Ron está trocando de rede. Esperando ele voltar."
- **Feito antes:** correção da 2ª reprovação do erro 11, no commit b2da4eb.
- **Como repetir:** derrubar a conexão na hora de tocar em Guardar rede e voltar 5 segundos depois.
- **Quem percebeu:** QA.
- **Causa:** ao reencontrar o Ron, a página não confere se a rede está na lista.
- **Solução:** cada cadastro leva um número, que o Ron devolve se o recebeu. Sem esse número, a página avisa para guardar de novo e mantém a senha digitada. Vale também para rede já guardada e para entrada vencida.
- **Proteção:** testes "erro 12" e "entrada vencida", em `testes/testar-aba-wifi.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 219e349.

## 13 - Motivo da falha ficava fora da parte visível da aba Wi-Fi
- **Data e tarefa:** 2026-12-31, tarefa 007
- **Tipo:** reprovação do QA (3ª)
- **O que houve:** com 1 ou 2 redes guardadas, a mensagem aparece abaixo do corte do painel. Vale também para o aviso de sessão vencida.
- **Mensagem exata:** nenhuma visível.
- **Feito antes:** aba Wi-Fi com altura de 250 px e sem barra de rolagem.
- **Como repetir:** em 414x715, com uma rede guardada, cadastrar outra com a senha errada.
- **Quem percebeu:** QA.
- **Causa:** a mensagem fica depois do botão, no fim do formulário.
- **Solução:** o aviso fica no alto da aba e é trazido para a parte visível quando muda. O cadastro abre sozinho no painel, sem as listas.
- **Proteção:** testes "erro 13", em `testes/testar-aba-wifi.js`. O tamanho na tela foi medido no navegador, em 414x719.
- **Situação:** resolvido, confirmado pelo QA no commit 219e349.

## 14 - Rede escondida nunca conectava
- **Data e tarefa:** 2027-01-01, tarefa 007
- **Tipo:** reprovação do QA (1ª depois da decisão da lista)
- **O que houve:** a página deixa digitar o nome de uma rede escondida, mas o Ron desistia antes de tentar entrar.
- **Mensagem exata:** "Não achei a rede Oculta por perto. Ela precisa ser de 2,4 GHz."
- **Feito antes:** lista de redes, no commit 8c1fd83.
- **Como repetir:** cadastrar, com nome e senha certos, uma rede que não mostra o nome.
- **Quem percebeu:** QA.
- **Causa:** o Ron só tentava redes cujo nome aparecia na busca.
- **Solução:** tenta a recém-cadastrada mesmo sem vê-la e, se funcionar, lembra que ela é escondida.
- **Proteção:** testes "rede escondida", em `testes/testar-rede-na-placa.js`, inclusive se ela aparecer uma vez na busca ou se a busca falhar.
- **Situação:** resolvido, confirmado pelo QA no commit 219e349.

## 15 - Aviso da rede escondida cobria o motivo de outra rede
- **Data e tarefa:** 2027-01-01, tarefa 007
- **Tipo:** reprovação do QA (2ª depois da decisão da lista)
- **O que houve:** com uma rede escondida guardada e longe, a página falava dela em vez de dizer que a senha da rede nova estava errada. Esquecer a rede escondida também não tirava o aviso.
- **Mensagem exata:** "A rede escondida Casa não respondeu. Pode estar longe ou ter mudado de senha."
- **Feito antes:** correção dos casos raros do erro 14, no commit a2faf8c.
- **Como repetir:** guardar uma rede escondida, desligá-la e cadastrar outra com a senha errada.
- **Quem percebeu:** QA.
- **Causa:** o aviso era escrito por cima de qualquer outro e não ficava ligado à rede dele.
- **Solução:** só aparece se não houver motivo de outra rede, e sai ao esquecê-la ou ao entrar em qualquer rede.
- **Proteção:** testes "erro 15", em `testes/testar-rede-na-placa.js`.
- **Situação:** resolvido, confirmado pelo QA no commit 3b5802d.

## 16 - Trava de senhas bloqueia o site por alarme falso
- **Data e tarefa:** 2027-01-01, tarefa 007
- **Tipo:** reprovação do QA
- **O que houve:** a trava impede o envio da branch, embora os trechos apontados não sejam senhas de verdade.
- **Mensagem exata:** "ENVIO BLOQUEADO: possível senha ou chave nos itens acima."
- **Feito antes:** programação do site, desde o commit 87de204. O teste da trava passava, mas ele usa exemplos próprios e não lê os commits da branch.
- **Como repetir:** passar a branch pelo `.githooks/pre-push`, sem enviar. São 19 avisos, em 11 commits.
- **Quem percebeu:** QA.
- **Causa:** a trava estranha qualquer texto entre aspas depois de palavras como "chave", "password" e "senha". No site, elas são o nome de um desenho, um tipo de campo do navegador e a senha inventada de um teste.
- **Solução:** com autorização do usuário, a trava aceita só os três textos exatos do site e continua examinando o resto da linha. Mudar só os arquivos não bastava, porque ela lê cada commit.
- **Proteção:** testes "trechos do site que não são senhas" e "senhas parecidas com os trechos do site", em `testes/testar-trava-senhas.sh`.
- **Situação:** resolvido, confirmado pelo QA no commit 9e85a21.
