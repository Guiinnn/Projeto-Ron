# Backlog

Ideias para estudar no futuro. Nada daqui está decidido nem programado: cada item vira uma tarefa própria quando o usuário quiser.

## Segurança do site

Pedido pelo usuário em 2027-01-01, para deixar o Ron mais seguro mesmo liberando para outras pessoas.

### 1. Ron perdido ou roubado
- **Hoje:** quem tem a placa em mãos consegue ler as senhas de Wi-Fi guardadas nela.
- **Ideia:** cifrar a memória da placa.
- **Cuidado:** pode envolver uma mudança permanente no chip. Pesquisar antes e, de preferência, testar em outra placa, só com autorização.
- **Pronto quando:** uma cópia da memória da placa não mostrar nenhuma senha.

### 2. Aparelho mal-intencionado na mesma rede
- **Hoje:** ele pode travar o site por um tempo ou bloquear novas entradas e a troca de senha por até 16 minutos de cada vez, repetindo enquanto quiser. Quem já entrou continua usando quando o site não está travado, e os olhos continuam funcionando.
- **Ideia:** contar os erros de senha por aparelho e limitar quanto tempo cada conexão ocupa o site.
- **Pronto quando:** um aparelho errando a senha ou segurando conexões não impedir outro de entrar e usar.

### 3. Uso por outras pessoas
- **Hoje:** há uma senha só, e o site foi feito para um usuário.
- **Ideia:** pedir a revisão de um programador experiente, decidir se cada pessoa terá seu acesso e como tirar o acesso de alguém.
- **Pronto quando:** a revisão estiver feita e os problemas graves, corrigidos.

### 4. Conexão sem proteção
Achado do Líder, não pedido pelo usuário.
- **Hoje:** o site usa `http`, sem cifra. A senha do site vai aberta ao entrar e ao trocá-la (ao ser criada também, mas pelo Wi-Fi `Ron`, que tem senha própria), a senha do Wi-Fi vai aberta no cadastro de rede, e a chave de entrada vai em cada comando. Quem já estiver na mesma rede e conseguir escutar o tráfego pode descobri-las e ganhar acesso.
- **Ideia:** usar conexão segura ou uma entrada que não mande a senha aberta. Medir antes a memória livre da placa.
- **Pronto quando:** escutar a rede não revelar nenhuma senha nem a chave.
