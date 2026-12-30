<h1 align="center"><img src="docs/img/flow.svg" width="34" alt=""> Flow Kanban</h1>

<p align="center"><strong>Planeje no computador, mova cartões no celular e escolha onde guardar seus dados.</strong></p>

<p align="center">
  <a href="https://github.com/Lucasbianchleite/flow-kanban/archive/refs/heads/main.zip">📦 Baixar o projeto</a>　·　
  <a href="docs/uso.md">📱 Primeiro quadro</a>　·　
  <a href="docs/README.md">📚 Manual com imagens</a>　·　
  <a href="docs/desenvolvimento.md">🧪 Testes</a>
</p>

![Cena ilustrativa do Flow Kanban aberto no notebook e no celular ao lado do mascote](docs/img/capa.webp)

Criei o **Flow** para acompanhar minhas metas em dois aparelhos. Queria organizar a semana no PC, concluir tarefas pelo celular e evitar a despesa de manter um servidor ligado para um quadro pessoal.

A solução começou com **HTML, CSS e JavaScript**. O navegador guarda as alterações e, se você quiser sincronizar, pode usar um arquivo privado no GitHub ou um servidor próprio com **Node.js e SQLite**. Os dois modos compartilham a interface.

## 🚀 Experimente o Flow

1. [Baixe o ZIP](https://github.com/Lucasbianchleite/flow-kanban/archive/refs/heads/main.zip), extraia a pasta inteira e abra `index.html` no navegador.
2. Em **Novo quadro**, crie um projeto. Adicione uma tarefa com prioridade, prazo e checklist.
3. Mova o cartão para **Concluído** e observe a porcentagem mudar. Use **Lista** para conferir as entregas de uma vez.

**Só quer conhecer o aplicativo?** Esses três passos funcionam sem cadastro ou instalação de pacotes. Para manter suas tarefas, use sempre o mesmo endereço e perfil de navegador. Exporte um backup antes de trocar de aparelho ou de instalação.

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

<sub>As telas e a gravação foram capturadas localmente com o projeto fictício Estúdio Aurora. As cenas fotográficas de abertura e encerramento foram geradas com IA a partir da interface.</sub>
