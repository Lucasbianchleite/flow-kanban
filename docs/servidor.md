# 🖥️ Servidor local com SQLite

O próprio computador pode servir a interface e guardar a cópia compartilhada. Um processo Node.js atende o navegador e grava os dados em um arquivo SQLite. A instalação usa módulos nativos e funciona sem uma conta no GitHub.

> **Duas chaves, dois papéis.** `FLOW_TOKEN` autoriza os aparelhos a ler e gravar. `FLOW_KEY` protege o conteúdo no banco e fica no servidor. Só o primeiro valor vai para o formulário do Flow.

## 1. Inicie com Node.js 24

Abra um terminal na pasta que contém `server.mjs`. Confira a versão e gere os segredos uma única vez.

```sh
node --version
node server.mjs --init
```

O comando cria um `.env` com duas sequências aleatórias independentes de 32 bytes em Base64URL. Se o arquivo já existe, a inicialização se recusa a substituí-lo. Guarde uma cópia privada e restrinja a leitura ao usuário do serviço.

Para iniciar, use o comando abaixo a cada sessão.

```sh
node --env-file=.env server.mjs
```

O terminal deve indicar **Flow na porta 3000**. Abra [http://127.0.0.1:3000](http://127.0.0.1:3000) e mantenha o processo em execução. Para parar, use `Ctrl+C` no terminal do servidor.

## 2. Verifique onde os dados estão

Abrir o endereço já permite editar o quadro no navegador. A primeira gravação dos seus quadros **no servidor** acontece quando você ativa a sincronização e confirma o envio.

| Código do servidor | Primeiro envio | Confirmação |
| :---: | :---: | :---: |
| ![Campo do código de acesso vazio](img/passos/servidor.png) | ![Três quadros prontos para enviar](img/passos/inicial.png) | ![Horário da sincronização confirmada](img/passos/sucesso.png) |

1. No menu lateral, abra **Sincronizar**. O campo deve se chamar **Código do servidor**. Se aparecer **Token do GitHub**, confira se abriu o endereço servido pelo Node.
2. Informe somente o valor de `FLOW_TOKEN` e selecione **Conectar**.
3. Exporte um backup, confira a contagem e confirme o primeiro envio no dispositivo de origem.
4. Em um segundo perfil de navegador, conecte e escolha **Usar versão do servidor**. Crie uma tarefa e use **Verificar agora** no primeiro perfil para conferir a volta.

O endereço `localhost` e o IP `127.0.0.1` criam origens diferentes para o navegador. Escolha um endereço e use-o sempre para manter a mesma cópia local.

## 🐳 Alternativa com Docker Compose

Use esta opção **no lugar** do processo Node iniciado no terminal. Se já houver um `.env`, pule a geração. Se você só tiver Docker instalado, rode o comando abaixo em PowerShell ou Bash na raiz do projeto.

```sh
docker run --rm --mount "type=bind,source=${PWD},target=/app" -w /app node:24-bookworm-slim node server.mjs --init
```

Suba o serviço e confira os logs.

```sh
docker compose up -d --build
docker compose ps
docker compose logs flow
```

O [Dockerfile](../Dockerfile) usa Node.js 24 e um usuário sem privilégios de administrador. O [Compose](../compose.yaml) publica a porta no loopback do computador e monta um volume em `/data`. Abra o mesmo endereço local e siga os passos de conexão.

Para encerrar preservando o volume, use `docker compose down`. A [opção de remoção de volumes](https://docs.docker.com/reference/cli/docker/compose/down/) pode apagar o banco. O diretório nativo e o volume Docker são independentes. Ao migrar, exporte os quadros da instalação de origem antes de mudar.

## ⚙️ Configuração

| Variável | Padrão ou origem | Uso |
| --- | --- | --- |
| `FLOW_TOKEN` | Gerado por `--init` | Permissão de leitura e escrita para o espaço inteiro |
| `FLOW_KEY` | Gerado por `--init` | Chave para abrir o conteúdo do banco |
| `FLOW_HOST` | `127.0.0.1` no processo nativo | Interface de rede de escuta |
| `PORT` | `3000` | Porta do processo HTTP |
| `FLOW_DIR` | `.data` no modo nativo e `/data` no contêiner | Pasta de `flow.sqlite` |

## 📲 Como chegar ao celular

Por padrão, apenas a própria máquina acessa o servidor. No celular, `127.0.0.1` aponta para o celular. Para conectar outro aparelho, disponibilize um endereço **HTTPS** com certificado confiável na rede privada. Use um proxy reverso para encaminhar a página, os arquivos de `/assets/` e `/api/boards` à mesma instalação.

Não exponha a porta HTTP diretamente à internet. O servidor local atende um espaço pessoal inteiro com uma credencial compartilhada. Uma instalação pública exigiria controles adicionais de identidade, acesso e monitoramento.

## 💾 Recuperação

1. Para uma migração simples, faça **Exportar backup** no aplicativo antes de parar a instalação.
2. Para preservar o banco, interrompa o serviço e copie a pasta de dados completa, incluindo os arquivos auxiliares do SQLite. Guarde a chave correspondente em outro local protegido.
3. Antes de restaurar, salve o estado atual. Restaure a pasta com o serviço parado e aponte `FLOW_DIR` para ela. Inicie com a **mesma** `FLOW_KEY`. O servidor testa a leitura na inicialização.
4. Confira os quadros em outro perfil antes de descartar qualquer cópia antiga.

Se o acesso compartilhado vazar, gere outro `FLOW_TOKEN` aleatório de 32 bytes em Base64URL, mantenha `FLOW_KEY` intacta e reinicie o serviço. No Compose, recrie o contêiner para carregar o novo ambiente. Reconecte os dispositivos. Uma nova chave de banco não recupera dados gravados com a anterior.

---

← [GitHub Pages](pages.md)　·　[Todos os guias](README.md)　·　[Sincronização e backup](sincronizacao.md) →
