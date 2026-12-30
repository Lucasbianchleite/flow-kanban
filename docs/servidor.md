# Executar o Flow em um servidor próprio

[Voltar ao projeto](../README.md)

A aplicação serve a interface e a API na mesma origem. O servidor usa módulos nativos do Node.js, incluindo [node:sqlite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html). O SQLite foi escolhido porque há um único espaço de trabalho e uma operação de gravação por vez. Isso dispensa a instalação de outro serviço de banco de dados.

## Opção A · Node.js 24

Na pasta que contém `server.mjs`, execute uma vez para gerar duas chaves aleatórias independentes.

```sh
node server.mjs --init
```

O comando recusa sobrescrever um `.env` existente. Para iniciar, execute o comando abaixo e mantenha o processo aberto.

```sh
node --env-file=.env server.mjs
```

Abra [o Flow local](http://127.0.0.1:3000) e escolha **Sincronizar**. Copie somente o valor de `FLOW_TOKEN` do arquivo `.env` para o formulário. Confirme o primeiro envio no dispositivo de origem. Use sempre o mesmo endereço no navegador, pois `localhost` e `127.0.0.1` mantêm cópias locais distintas.

## Opção B · Docker Compose

Se já criou o `.env`, pule a geração. Se tiver somente Docker, gere o arquivo na pasta do projeto a partir de um terminal PowerShell ou Bash.

```sh
docker run --rm --mount "type=bind,source=${PWD},target=/app" -w /app node:24-bookworm-slim node server.mjs --init
```

```sh
docker compose up -d --build
docker compose logs flow
```

O serviço fica em [127.0.0.1 na porta 3000](http://127.0.0.1:3000). O Compose monta o volume `flow-data` em `/data`. Para parar e preservar o volume, use `docker compose down`. A opção `-v` remove volumes e pode apagar os quadros.

O banco nativo e o volume Docker são independentes. Para migrar entre as duas instalações, exporte um backup antes da mudança. Use uma única instalação por vez na mesma porta.

## Configuração

| Variável | Função |
| --- | --- |
| `FLOW_TOKEN` | Autoriza leitura e gravação de todo o espaço. Configure nos seus aparelhos. |
| `FLOW_KEY` | Cifra o conteúdo antes da escrita no SQLite. Mantenha somente no servidor e em uma cópia segura. |
| `FLOW_HOST` | Por padrão, `127.0.0.1`. No contêiner, o processo escuta em todas as interfaces internas e o Compose publica a porta apenas no loopback do computador. |
| `PORT` | Porta HTTP do processo. O padrão é `3000`. |
| `FLOW_DIR` | Diretório do banco. O padrão nativo é `.data` na pasta do projeto. |

As duas chaves geradas têm 32 bytes cada em Base64URL. Restrinja a leitura do `.env` ao usuário que executa a aplicação. O servidor não disponibiliza esse arquivo pela web. Nunca publique a pasta de trabalho inteira em um servidor estático.

## Acessar no celular

A configuração inicial permite acesso apenas na própria máquina. Para conectar outro aparelho, coloque um proxy reverso HTTPS com certificado confiável na frente da porta local. Restrinja o acesso à sua rede privada e encaminhe a interface e `/api/boards` para a mesma origem. Não exponha a porta HTTP diretamente à internet.

Abra a URL HTTPS no celular, informe o mesmo código em **Sincronizar** e selecione **Usar versão do servidor** depois de conferir a contagem. A versão compartilhada substitui os dados locais desse navegador. O endereço de loopback no celular aponta para o próprio celular.

## Segurança e recuperação

- A aplicação cifra o conteúdo serializado com AES-256-GCM. Cada gravação recebe um novo vetor de inicialização e vincula a versão ao conteúdo autenticado. Metadados do arquivo SQLite e o identificador da versão continuam visíveis.
- O processo do servidor consegue ler o conteúdo de quadros sem PIN. Quadros com PIN chegam protegidos pelo navegador. O código de acesso ao servidor e o PIN individual têm finalidades diferentes.
- Para recuperar o serviço, pare as gravações, preserve o arquivo `flow.sqlite` com os arquivos auxiliares do SQLite e guarde a chave correspondente em local separado. Restaure na pasta apontada por `FLOW_DIR` com a chave original. O servidor verifica a leitura do banco ao iniciar.
- Se perder `FLOW_KEY`, gerar outra chave não recupera o banco. Guarde também exportações do aplicativo em um local protegido. Para substituir um acesso comprometido, altere apenas `FLOW_TOKEN` por outro valor aleatório de 32 bytes em Base64URL, reinicie o serviço e reconecte os aparelhos.
- A implementação destina-se a uso pessoal. Uma implantação pública exigiria revisão adicional, gestão de usuários, controles de abuso e monitoramento.
