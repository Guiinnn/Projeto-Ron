# Plano do Ron

**Situação: em vigor desde 2026-12-31.** O usuário mandou seguir com os olhos na placa e deixar a escolha da IA para a V.0.3. As decisões estão em `DECISOES.md`.

## O que é
Um robozinho amigo, com olhos animados, que vai conversar usando IA. Começa como chaveiro e, no futuro, terá corpo com rodinhas.

## Versões

### V.0.1 - Olhos
- 6 expressões animadas na tela, com os 2 temas gravados na placa.
- Cada tema é um pacote separado, com as mesmas expressões e os mesmos movimentos.
- A tela do usuário é azul, com uma faixa amarela no topo, em geral de 16 linhas. A cor é da própria tela e não muda por programa. Visto na placa em 2026-12-31.
- Sem Wi-Fi: confirma que o design funciona na tela real.

### V.0.2 - Site
- Página dentro do Ron, aberta no navegador do celular, sem instalar aplicativo.
- Tema, expressão, brilho, "Dormir", "Demonstração" e tempos de cochilo.
- Wi-Fi em vários lugares, com acesso por senha. Detalhes em `tarefas/007-site.md`.

### V.0.3 - Conversa por texto
- Campo de conversa no mesmo site; a IA responde e escolhe a expressão do Ron.
- Serve para testar a IA sem microfone.

### Depois
- Microfone e alto-falante.
- Bateria e formato de chaveiro.
- Corpo com rodinhas.
- TinyML dentro do Ron, para reagir ao ambiente de forma "viva".

## Cuidados
- Senha do Wi-Fi e chave da IA nunca ficam no código nem no GitHub, que é público.
- A chave da IA nunca aparece na página do celular.
- O site e a IA passam por revisão de segurança do QA.
- Melhorias de segurança para o futuro: ver `BACKLOG.md`.

## Em aberto
- Qual IA usar, a decidir na V.0.3. O usuário quer uma gratuita: ver `pesquisas/2026-12-31-ia-gratuita.md`.
- Quando entram a bateria e o formato de chaveiro.
