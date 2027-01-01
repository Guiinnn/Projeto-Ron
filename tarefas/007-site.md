# 007 - Site do Ron (V.0.2)

Data: 2026-12-31

## O que o usuário quer
Controlar o Ron pelo navegador do celular, sem instalar aplicativo. Uso só dele, em todos os lugares aonde for. Celular: iPhone 11.

## Como deve ser

### Site
- Fica dentro do Ron. A página e os comandos são separados, para o site poder ir à internet depois.
- Funções: tema, expressão, brilho, "Dormir", "Demonstração" e os tempos de cochilo.
- Acesso com senha do Ron.
- Visual combinado com o Ron: fundo escuro, azul e amarelo, botões grandes e o rosto dele se mexendo no topo. Feito primeiro para o celular.
- O usuário vai mudar bastante o visual: a primeira versão é mostrada no computador, com um Ron simulado, e só vai para a placa depois que ele aprovar.

### Visual pedido em 2026-12-31, depois da primeira versão
- Estilo das duas primeiras imagens enviadas pelo usuário: fundo azul enevoado, letras finas, cartões e botões de vidro.
- Ao fundo, um robô de capuz como o da terceira imagem, com o rosto do Ron.
- O robô é uma animação 3D: ao escolher uma expressão, rosto e corpo mudam de forma contínua, sem corte.
- Substitui o visual anterior, de fundo escuro com o rosto em pontos no topo. A telinha da placa continua em pontos.

### Comportamento
- Expressão escolhida dura 10 segundos e volta ao normal.
- Sem comandos: rosto normal, olhando em volta e piscando.
- "Demonstração" toca a sequência completa.
- Cochilo: depois de 5 minutos sem comando, dorme 1 minuto e acorda sozinho. Os dois tempos são regulados no site. Qualquer comando o acorda na hora.
- "Dormir": fecha os olhos e, 10 segundos depois, apaga a tela, até ser acordado pelo site.
- Rosto dormindo nos dois temas: olhos fechados, sobrancelhas relaxadas, respiração lenta e "Z z z" na faixa amarela; no tema com boca, a boquinha abre e fecha. Mostrar na simulação antes de programar.
- Tema, brilho e tempos ficam guardados ao desligar.

### Wi-Fi
- Guarda várias redes e entra na que encontrar.
- No cadastro, a página mostra as redes que o Ron encontrou: o usuário toca na dele e digita só a senha. Para rede escondida, ainda dá para digitar o nome. Pedido em 2027-01-01.
- Um cadastro que se perde precisa ser avisado, e os avisos ficam sempre na parte visível da aba (erros 12 e 13).
- Sem rede conhecida, cria um Wi-Fi próprio, com senha, para o usuário cadastrar outra.
- Sem Wi-Fi, os olhos continuam funcionando, com o último tema, e a busca não trava a animação.
- Redes com tela de login, como as de hotel, ficam de fora: nelas, usa-se a internet compartilhada do celular.

## O que não quer
- IA, sensores ou TinyML nesta versão, mas é preciso deixar espaço para eles. Ver `pesquisas/2026-12-31-site-e-tinyml.md`.
- Senhas no código ou no GitHub.
- Perder os 25 quadros por segundo ou o cuidado com a faixa amarela.

## Como saber que deu certo
- Cada função do site muda o Ron de verdade, conferido no iPhone, em casa e com a internet compartilhada do celular.
- Tarefa delicada, por ter senha e rede: o QA faz também uma revisão de segurança.
- A RAM livre com o Wi-Fi ligado é medida na placa e registrada.

## Combinado com o usuário em 2026-12-31
- Senhas: o Ron inventa a do Wi-Fi próprio e a mostra na telinha. O usuário cria a do site no primeiro acesso e pode trocá-la. Se esquecer, segura um botão da placa por 10 segundos para criar outra, sem perder as redes guardadas. Falta confirmar que a placa tem esse botão.
- Endereço: `ron.local` e, ao entrar numa rede, o endereço em números na telinha por alguns segundos.
- Rosto dormindo aprovado nos 2 temas, como em `design/dormindo.js`.

## Etapas
- [x] Página e rosto dormindo, na prévia do computador.
- [x] Programa que toca cada expressão, em `expCod/ron/`, com comandos pelo cabo. Gravado na placa em 2026-12-31, com autorização; falta o usuário dizer se viu tudo certo.
- [x] Wi-Fi, senha e página servida pelo Ron: programados e aprovados pelo QA no computador, com revisão de segurança (64% do programa). Versão com a lista de redes (commit 3b5802d) gravada em 2027-01-01, com autorização.
- [x] Testes na placa e no iPhone 11, feitos pelo usuário em 2027-01-01.

## Medido na placa em 2026-12-31, ainda sem Wi-Fi
- 25 quadros por segundo em expressões, demonstração, rosto normal e cochilo.
- RAM livre: cerca de 324.700 bytes.
- Pelo cabo: valores errados são recusados; "Dormir" apaga depois de 10 segundos e acorda com comando.
- O tempo de cochilo continuou valendo depois de reiniciar. Tema e brilho dependem do que o usuário viu.
- Corrigido: ao reiniciar no meio de um envio, a tela podia demorar cerca de 2 segundos para responder (5 em 50 reinícios). Com `destravar()`, em `tela.h`, 0 em 60. Só dá para testar na placa; por isso não há teste automático.
- Causa provável, não provada: mau contato. No primeiro teste, a placa reiniciou 2 vezes com a tela apagada; o usuário contou, pelo outro chat, que mexeu nela e que os fios estão meio soltos. O código (POWERON_RESET) é o do botão EN ou de corte de energia, não o de travamento. Não se repetiu em 3 rodadas de sono.

## Medido na placa em 2026-12-31, com o Wi-Fi próprio aberto
- 25 quadros por segundo no rosto normal. Cai para perto de zero só enquanto a telinha mostra um recado, que é parado.
- RAM livre: cerca de 199.300 bytes, sem nenhum celular conectado. Falta medir com a página aberta.

## Medido na placa em 2027-01-01, com a lista de redes (commit 3b5802d)
- Ligou sem erro. 25 quadros por segundo no rosto normal; cai enquanto a telinha mostra um recado.
- RAM livre: cerca de 198.500 bytes, com mínimo visto de 193.900.
- As buscas acharam 42, 4 e 49 aparelhos de Wi-Fi: o número varia muito de uma para outra.
- O Ron refaz a busca a cada 35 segundos, o que só acontece com uma rede guardada. Ela não apareceu em nenhuma das três.

## Visto pelo usuário no iPhone 11 em 2026-12-31
- A página abre, e a telinha muda quando ele troca a expressão.
- O Ron não entrou na rede de casa. Causa ainda desconhecida. O silêncio no cabo por cerca de 5 minutos não prova nada: o Ron não escreve quando procura e não acha. O usuário disse que a opção não apareceu para ele; falta esclarecer qual.
- Falta: fluidez do 3D, tema e brilho, rede de casa, `ron.local` e internet compartilhada.

## Visto pelo usuário no iPhone 11 em 2027-01-01, com a lista de redes
- O Ron entrou na rede de casa: a página mostrou a rede e o endereço. `ron.local` também respondeu no computador.
- Dentro da rede de casa: 25 quadros por segundo e cerca de 188.800 bytes de RAM livres.
- `ron.local` abriu no iPhone, na rede de casa: "Abriu", dito pelo usuário no chat desta tarefa.
- "Deu tudo certo": resposta do usuário ao roteiro com expressão, tema, brilho, fluidez do 3D e internet compartilhada. Ele não detalhou item por item. Dito no chat do Líder do projeto.
- "Os dois funcionaram": resposta ao roteiro com (1) troca da senha, com a antiga recusada e a nova aceita em aba privada, e (2) BOOT por 10 segundos, senha nova criada pelo Wi-Fi "Ron" e volta sozinho à rede guardada, sem pedir a senha dela. Dito no mesmo chat.

## Parecer do QA
- 2026-12-31, prévia e programa das expressões (até o commit b0db08e): aprovado. Pediu para corrigir os erros 6 e 7 antes do Wi-Fi, o que foi feito. As correções serão conferidas na próxima etapa.
- 2026-12-31, Wi-Fi, senha e página (commit 4802c03): **reprovado (1ª vez)**, com os erros 9, 10 e 11. Confirmou a correção dos erros 6 e 7.
- Dos riscos que ele apontou, foram tratados: o botão BOOT funciona mesmo com o site preso, pausa entre as duas contas da senha e recusa de pedidos vindos de outros sites.
- 2026-12-31, correções (commit 5c1cf21): **reprovado (2ª vez)** só pelo erro 11: com uma queda no meio, a página travava em "Tentando". Erros 9 e 10 confirmados. Corrigido no commit b2da4eb.
- 2026-12-31, commit b2da4eb: **reprovado (3ª vez)**. O travamento sumiu, mas surgiram os erros 12 e 13. Pela regra, o trabalho parou à espera do usuário.
- 2027-01-01, lista de redes (commit 8c1fd83): **reprovado (1ª vez depois da decisão da lista)**, com o erro 14: rede escondida nunca conectava. Confirmou os erros 11, 12 e 13.
- 2027-01-01, correção (commit 219e349): **aprovado no computador**, com revisão de segurança. Apontou casos raros, corrigidos no commit a2faf8c.
- 2027-01-01, casos raros e junção da main (commit 6f3260e): **reprovado (2ª vez depois da decisão da lista)**, com o erro 15, no aviso novo da rede escondida. Junção aprovada.
- 2027-01-01, correção do erro 15 (commit 3b5802d): **aprovado no computador**. Falta o teste do usuário na placa e no iPhone.
- 2027-01-01, README, aceite e backlog (commit 0ac6062): **reprovado**. O limite de 16 minutos estava errado (corrigido), e a trava de senhas bloqueia o envio por alarme falso (erro 16; o usuário autorizou o ajuste da trava em 2027-01-01, com "Sim", neste chat). O resto do README confere com o código.
- 2027-01-01, correção dos textos e ajuste da trava (commit 9e85a21): **aprovado**, com revisão de segurança da trava.
- Sugestão do QA, sem decisão: avisar ou tirar espaço no fim do nome digitado.
- Riscos que ficam, para o usuário saber:
  - um aparelho mal-intencionado na mesma rede pode travar o site por um tempo ou bloquear novas entradas e a troca de senha por até 16 minutos de cada vez, repetindo enquanto quiser. Os olhos continuam. Antes, estava escrito "até 16 minutos", como se fosse o total.
  - o site usa `http`, sem cifra: quem estiver na mesma rede e conseguir escutar o tráfego pode descobrir as senhas ou a chave de entrada e, com isso, ganhar acesso. Achado do Líder em 2027-01-01, confirmado no código. Antes, estava escrito aqui que não se ganhava acesso.
  - quem tiver a placa em mãos consegue ler as senhas das redes guardadas nela.
  - com um celular preso no Wi-Fi "Ron", a volta à rede conhecida demora até 2 minutos.

## Decisão do usuário
- 2026-12-31: visual do site aprovado na prévia do computador (commit 87de204). Falta ver no iPhone 11.
- 2027-01-01: aceite e autorização para enviar a branch e abrir o pull request, no chat do Líder: "Aceito, pode enviar". Depois, pediu um backlog para corrigir no futuro as questões de segurança: ver `BACKLOG.md`. O achado do `http` e a correção do limite de 16 minutos vieram depois do aceite.
