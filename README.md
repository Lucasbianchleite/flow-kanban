<h1 align="center"><img src="docs/img/flow.svg" width="34" alt=""> Flow Kanban</h1>

<p align="center">
  <a href="docs/uso.md">📱 Primeiro quadro</a>　·　
  <a href="docs/README.md">📚 Manual ilustrado</a>　·　
  <a href="docs/desenvolvimento.md">🏗️ Arquitetura e testes</a>　·　
  <a href="docs/api.md">🧩 API local</a>
</p>

## 📄 Visão geral

<img align="right" src="docs/img/dinossauro.svg" width="112" alt="Dinossauro do Flow varrendo teias">

O **Flow Kanban** é uma aplicação web para organizar projetos, prazos e tarefas no computador e no celular. A interface salva os quadros no navegador e oferece duas formas de sincronização. A primeira usa a API do GitHub com um repositório privado. A segunda usa um servidor próprio com Node.js e SQLite.

## 🚀 Clonar e executar

Com o **Git** instalado, abra o terminal na pasta em que deseja guardar o projeto e execute os comandos abaixo.

```sh
git clone https://github.com/Lucasbianchleite/flow-kanban.git
cd flow-kanban
```

Abra `index.html` em um navegador atualizado. O quadro de exemplo tem quatro colunas e funciona sem instalar dependências. Se preferir, [baixe o ZIP](https://github.com/Lucasbianchleite/flow-kanban/archive/refs/heads/main.zip) e extraia a pasta inteira.

Para continuar em outro aparelho, siga o [guia do GitHub Pages](docs/pages.md) ou o [guia do servidor local](docs/servidor.md). O clone traz o código e os exemplos. As tarefas pessoais ficam fora do repositório.

## 📦 Tecnologias e versões

O servidor foi testado com **Node.js 24.24.0** e **SQLite 3.54.1**. A interface usa os recursos do próprio navegador, sem framework ou etapa de compilação.

| Componente | Versão ou padrão | Função no Flow |
| --- | --- | --- |
| 🌐 HTML e CSS | HTML5, Grid e Flexbox | Estrutura das telas e adaptação do quadro à largura disponível |
| 📱 JavaScript | APIs nativas do DOM e eventos de toque | Edição de cartões, filtros e avanço do carrossel durante o arrasto |
| 🎨 SVG e CSS | SVG animado com `@keyframes` | Paisagem, ícones de prioridade e mascote das colunas vazias |
| 💾 Web Storage e IndexedDB | APIs do navegador | O `localStorage` mantém os quadros. O IndexedDB guarda a conexão opcional |
| 🔐 Web Crypto API | PBKDF2-SHA-256 e AES-256-GCM | Deriva a chave a partir do PIN e cifra o conteúdo do quadro |
| ☁️ GitHub Pages e API REST | Contents API · formato interno `flow-v1` | O Pages entrega a interface. A API atualiza `dados.json` no repositório privado |
| 🟢 Node.js | **24.24.0** | Serve a interface e atende `GET` e `PUT` em `/api/boards` |
| 🗄️ SQLite | **3.54.1** via `node:sqlite` | Armazena os dados cifrados e verifica a versão antes de gravar |
| 🐳 Docker e Compose | Imagem `node:24-bookworm-slim` | Execução opcional em contêiner com volume persistente |

O [Dockerfile](Dockerfile) fixa a linha 24 do Node.js e o [Compose](compose.yaml) configura a porta local 3000. O contêiner ainda não foi executado nos testes. As versões do Docker Engine e do Compose ficam a cargo do ambiente de instalação.

### 🧪 Ferramentas de desenvolvimento

| Ferramenta | Versão utilizada | Finalidade |
| --- | --- | --- |
| Git para Windows | `2.56.0.windows.4` | Clonagem e versionamento |
| Microsoft Edge | `159.0.4402.78` | Navegador usado para validar a interface e emular o toque |
| Playwright | `1.62.1` | Testes de interação, sincronização e capturas de tela |
| Marked | `17.0.5` | Conversão dos guias Markdown em um manual HTML offline |
| Sharp | `0.35.6` | Montagem da demonstração animada do carrossel em WebP |

Veja [como conferir as versões e reproduzir os testes](docs/desenvolvimento.md).

## 🦖 O Flow em uso

![Cena ilustrativa do Flow Kanban aberto no notebook e no celular ao lado do mascote](docs/img/capa.webp)

Criei o Flow para planejar a semana no computador e acompanhar minhas metas pelo celular sem manter um servidor ligado só para isso. No exemplo abaixo, o **Estúdio Aurora** tem sete tarefas em quatro etapas. A barra no topo acompanha as entregas do projeto, e cada cartão pode ter seu próprio checklist.

Para reproduzir o exemplo, selecione **Novo quadro**, adicione uma tarefa com prioridade e prazo e mova o cartão para **Concluído**. Se preferir ver as entregas de uma vez, alterne para **Lista**.

![Tela real do Estúdio Aurora com sete tarefas, quatro colunas e duas entregas concluídas](docs/img/quadro.png)

## 📲 De “A fazer” a “Concluído” com um gesto

No celular, o problema era atravessar quatro colunas sem espaço para mostrar todas de uma vez. O Flow exibe uma por vez e transforma a borda da tela em um controle de avanço. **Segure o cartão, leve-o até a borda e solte na etapa desejada.**

| 1 · Segure o cartão | 2 · Mantenha na borda | 3 · Solte no destino |
| :---: | :---: | :---: |
| ![Revisar a página inicial na coluna A fazer](docs/img/celular.png) | ![Gravação do carrossel passando por três etapas sem soltar o cartão](docs/img/passos/gesto.webp) | ![Cartão concluído e progresso atualizado para 43%](docs/img/passos/concluido.png) |

No exemplo, **Revisar a página inicial** vira a terceira entrega de um total de sete. O quadro avança de **29% para 43%**. Já a barra verde continua mostrando **1 de 3** itens do checklist. Cada indicador responde a uma pergunta diferente.

- **❄️ 🍲 🔥 ⚡ Prioridades.** Floco de neve, sopa, chama e raio distinguem baixa, média, alta e urgente. Pause as animações pelo cartão ou para todo o app.
- **🔎 Busca e filtros.** Procure pelo título, descrição, etiqueta ou responsável. Combine prioridade com prazo para planejar a semana.
- **🔐 Senha por projeto.** O PIN protege o conteúdo de um quadro. O nome continua visível e não há recuperação da senha.
- **🗑️ Lixeira.** Use os três pontos do cartão para movê-lo à lixeira. Você pode restaurá-lo antes da exclusão definitiva.

<details>
<summary><strong>🌙 Ver tema escuro, lista, edição e proteção por senha</strong></summary>

| Tema escuro | Lista no celular | Coluna vazia |
| :---: | :---: | :---: |
| ![Modo escuro no celular](docs/img/noite.png) | ![Lista de tarefas no celular](docs/img/lista-celular.png) | ![Dinossauro varrendo teias](docs/img/vazio.png) |

| Editar tarefa | Menu de três pontos | Quadro bloqueado |
| :---: | :---: | :---: |
| ![Edição da tarefa](docs/img/editar.png) | ![Opções e controle de movimento](docs/img/opcoes.png) | ![Acesso por PIN](docs/img/protegido.png) |

![Tema escuro no computador](docs/img/escuro.png)

![Visão em lista no computador](docs/img/lista.png)

</details>

## 🏗️ Onde ficam as tarefas?

O Flow salva o trabalho no navegador primeiro. A sincronização é opcional. Para continuar em outro dispositivo, os dois precisam se conectar **ao mesmo destino**.

![Navegador com cópia local, comparação de versões e destinos alternativos no GitHub ou no SQLite](docs/img/arquitetura.svg)

| Decisão | ☁️ GitHub Pages | 🖥️ Servidor próprio |
| --- | --- | --- |
| Melhor para | Uso pessoal sem manter o PC ligado | Controlar a máquina, o banco e os backups |
| Interface | Arquivos estáticos publicados no Pages | A mesma interface servida pelo Node.js |
| Cópia compartilhada | `dados.json` no repositório privado `kanban-dados` | Conteúdo cifrado em `flow.sqlite` |
| Autorização | Token restrito ao repositório de dados | Código de acesso do servidor |
| Controle de versão | SHA do arquivo no GitHub | Identificador conferido na gravação SQL |
| O que manter | Permissões, validade do token e limites da API | Máquina disponível, chaves, HTTPS e backups |
| Passo a passo | [Configurar o Pages](docs/pages.md) | [Rodar com Node.js ou Docker](docs/servidor.md) |

### 💡 Por que usar o GitHub para sincronizar?

Para um quadro pequeno, um arquivo versionado resolveu a troca entre o PC e o celular sem contratar uma máquina dedicada. O **Pages entrega a interface**. A **API do GitHub** lê e atualiza os dados no repositório privado separado.

A economia tem limites. Cada envio grava o conjunto inteiro e gera histórico, inclusive de informações que estavam sem PIN naquele momento. Há limites da API e [condições de uso do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Para um ambiente que precisa ficar sob seu controle, a outra implementação usa SQLite e dispensa um serviço de banco separado.

### 🛠️ Como iniciar o servidor local

Com **Node.js 24**, abra o terminal na pasta do projeto. Na primeira instalação, gere `.env` com o comando abaixo.

```sh
node server.mjs --init
```

Para iniciar o serviço, execute o segundo comando e mantenha o processo aberto.

```sh
node --env-file=.env server.mjs
```

Abra [o Flow no computador](http://127.0.0.1:3000). Em **Sincronizar**, informe apenas `FLOW_TOKEN` do arquivo gerado. Guarde `FLOW_KEY` em local protegido. O acesso pelo celular exige um [endereço HTTPS acessível na rede](docs/servidor.md).

## 🔄 A primeira sincronização

> **Confira qual aparelho contém seus projetos antes de escolher.** A confirmação vale para o espaço inteiro. Exporte um backup nos dois dispositivos se cada um tiver tarefas próprias.

| O que aparece | O que fazer |
| --- | --- |
| Tenho 3 quadros no PC e nenhum no destino | No PC, escolha **Enviar deste dispositivo**. |
| O celular tem só o quadro inicial e o destino já tem os 3 projetos | No celular, escolha **Usar versão do GitHub** ou **Usar versão do servidor**. |
| Editei nos dois aparelhos e apareceram versões diferentes | Guarde as duas cópias e siga o [guia de conflitos](docs/sincronizacao.md). |

Com a aba aberta e disponível, o Flow espera cerca de 1,6 segundo depois de editar e verifica o destino a cada 30 segundos. Você também pode usar **Verificar agora**. O projeto atende um espaço pessoal de até **1 MB** por envio, com escolha manual quando as versões divergem.

## 📚 Explore a documentação

Cada imagem abre o guia correspondente. O [índice do manual](docs/README.md) organiza os capítulos por objetivo.

| [01 · Primeiro quadro](docs/uso.md) | [02 · GitHub Pages](docs/pages.md) |
|:---|:---|
| [![Prévia do guia Primeiro quadro](docs/img/guias/uso.png)](docs/uso.md) | [![Prévia do guia GitHub Pages](docs/img/guias/pages.png)](docs/pages.md) |

| [03 · Servidor local](docs/servidor.md) | [04 · Sincronização e backup](docs/sincronizacao.md) |
|:---|:---|
| [![Prévia do guia Servidor local](docs/img/guias/servidor.png)](docs/servidor.md) | [![Prévia do guia Sincronização e backup](docs/img/guias/sincronizacao.png)](docs/sincronizacao.md) |

| [05 · Arquitetura e testes](docs/desenvolvimento.md) | [06 · API local](docs/api.md) |
|:---|:---|
| [![Prévia do guia Arquitetura e testes](docs/img/guias/desenvolvimento.png)](docs/desenvolvimento.md) | [![Prévia do guia API local](docs/img/guias/api.png)](docs/api.md) |

## 🧪 Como conferir o projeto

Os [testes reproduzíveis](docs/desenvolvimento.md) usam dados fictícios e perfis descartáveis. O que cada teste cobre fica explícito no código.

| Teste | Cenário verificado |
| --- | --- |
| [Interface móvel](tests/mobile.cjs) | Cinco larguras entre 320 e 720 pixels, arrasto nos dois sentidos, menus, lista e PIN |
| [Integração com o GitHub](tests/pages.cjs) | API simulada, duas sessões, recusa de repositório público e conflito de versões |
| [Servidor local](tests/local.cjs) | Node.js e SQLite reais em ambiente temporário, autenticação, conteúdo cifrado e proteção contra escrita desatualizada |

A emulação de toque foi feita em Chromium. Os testes automatizados não cobrem um iPhone físico, a publicação do Pages em uma conta real nem o contêiner Docker.

---

![Cena ilustrativa do dinossauro do Flow com uma vassoura em miniatura](docs/img/mascote.webp)

<p align="center"><strong>🦖 Quando a coluna fica vazia, o dinossauro cuida das teias.</strong></p>

<sub>As telas e a gravação foram capturadas localmente com o projeto fictício Estúdio Aurora. As cenas fotográficas do notebook e do mascote foram geradas com IA a partir da interface.</sub>
