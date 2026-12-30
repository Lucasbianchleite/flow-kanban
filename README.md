![Flow Kanban ao lado de um lago entre montanhas](docs/img/banner.svg)

# Flow Kanban

[Começo rápido](#começo-rápido) · [Celular](#no-celular) · [Arquitetura](#arquitetura) · [Galeria](#galeria) · [Documentação](#documentação) · [Limitações](#limitações)

O Flow nasceu de uma necessidade pessoal. Eu queria planejar a semana no computador, marcar entregas pelo celular e evitar o custo de manter um servidor ligado só para guardar uma lista de tarefas.

A primeira versão usa o **GitHub Pages** para entregar a interface e um **repositório privado separado** para sincronizar os quadros. Para quem prefere controlar onde os dados ficam, a segunda versão inclui um servidor **Node.js com SQLite**. As duas compartilham a mesma interface e funcionam com a sincronização desligada.

![Quadro Estúdio Aurora com sete tarefas, quatro etapas e progresso do projeto](docs/img/quadro.png)

## Começo rápido

**Para experimentar**, abra [index.html](index.html) no navegador a partir de uma cópia local do projeto. Crie um quadro e adicione uma tarefa. Para testar a persistência e a sincronização em uma origem estável, use uma das opções abaixo.

| | GitHub Pages | Servidor local |
| --- | --- | --- |
| Onde a interface roda | Navegador | Navegador |
| Onde fica a cópia compartilhada | Arquivo versionado em repositório privado | Registro cifrado no SQLite |
| Acesso | Token restrito ao repositório de dados | Código compartilhado pelos seus aparelhos |
| O que manter ligado | Nenhum servidor próprio | Computador ou servidor que executa o Flow |
| Como começar | [Configurar o Pages](docs/pages.md) | [Executar com Node ou Docker](docs/servidor.md) |

Com **Node.js 24**, na pasta do projeto, rode o primeiro comando apenas na instalação inicial. Ele cria o arquivo privado `.env`.

```sh
node server.mjs --init
node --env-file=.env server.mjs
```

Abra [localhost na porta 3000](http://localhost:3000). No menu lateral, entre em **Sincronizar** e informe o valor de `FLOW_TOKEN` gerado no arquivo. Guarde `FLOW_KEY` separado do backup do banco. Essa chave fica somente no servidor.

## No celular

A tela mostra uma coluna inteira por vez. Deslize para trocar de etapa ou toque no nome da coluna. Para mover um cartão, **segure por um instante e leve até a borda**. Mantenha o dedo ali para atravessar várias colunas. A prévia mostra o destino antes de soltar. Também dá para editar o campo **Status** sem arrastar.

| Quadro | Arrasto entre etapas | Coluna vazia |
| :---: | :---: | :---: |
| ![Quadro no celular](docs/img/celular.png) | ![Cartão sobre a próxima coluna](docs/img/arrasto.png) | ![Dinossauro varrendo teias](docs/img/vazio.png) |

O botão **Nova tarefa** usa a etapa visível. O menu de três pontos dá acesso à edição, à animação da prioridade e à lixeira. Floco de neve, sopa e chama indicam prioridades baixa, média e alta. O menu lateral permite desligar o movimento em todo o app.

## Arquitetura

```mermaid
flowchart TD
    UI["Interface · HTML, CSS e JavaScript"] --> PIN["Proteção opcional por quadro"]
    PIN --> Local["Cópia do navegador"]
    Local <--> Sync["Sincronização opcional"]
    Sync <-->|"Modo Pages"| GH["API Contents do GitHub"]
    GH <--> Arquivo["Repositório privado · dados.json"]
    Sync <-->|"Modo servidor"| API["Node.js · /api/boards"]
    API <--> DB["SQLite · conteúdo cifrado"]
```

Cada alteração é salva primeiro no navegador. Quando a sincronização está ligada, o Flow compara a versão local com a última versão compartilhada. Se os dois lados mudaram, ele oferece um backup e pede que você escolha qual cópia conservar. Essa escolha vale para **todos os quadros**.

### Como foi desenvolvido

1. **Organização pessoal.** O modelo de dados reúne quadros, colunas, tarefas e checklists. Quadro e lista mostram os mesmos dados. A lixeira conserva a coluna de origem para permitir a restauração.
2. **Interface.** A paisagem, o balão, o dinossauro e as prioridades usam SVG e CSS. O JavaScript acompanha o progresso, o tema e a preferência de movimento. No celular, um toque curto abre o cartão e um toque longo inicia a movimentação.
3. **Sincronização econômica.** Para o volume de um único usuário, guardar um arquivo pequeno pela API do GitHub resolveu a troca entre aparelhos sem manter uma aplicação de servidor em execução.
4. **Servidor próprio.** O servidor entrega a mesma página com o modo local ativado. O cliente passa a consultar a API na própria origem. Uma atualização condicional no SQLite impede que um aparelho grave sobre uma versão mais recente.

## Galeria

Capturas locais da aplicação em execução com um projeto fictício. As telas móveis foram registradas em navegador com toque emulado.

| Tema escuro | Lista no celular | Menu lateral |
| :---: | :---: | :---: |
| ![Cartões no modo escuro](docs/img/noite.png) | ![Lista sem rolagem lateral](docs/img/lista-celular.png) | ![Navegação e preferências](docs/img/menu.png) |

| Edição | Ações rápidas | Acesso por quadro |
| :---: | :---: | :---: |
| ![Editar tarefa](docs/img/editar.png) | ![Menu de três pontos](docs/img/opcoes.png) | ![Quadro com PIN](docs/img/protegido.png) |

<details>
<summary>Ver o quadro e a lista no computador em tema escuro</summary>

![Quadro no computador](docs/img/escuro.png)

![Lista no computador](docs/img/lista.png)
</details>

## Documentação

- [GitHub Pages e repositório privado](docs/pages.md) explica a configuração, o primeiro envio e a troca de aparelho.
- [Servidor local e Docker Compose](docs/servidor.md) cobre instalação, chaves, acesso pelo celular e recuperação do banco.
- [Código, sincronização e testes](docs/desenvolvimento.md) apresenta a estrutura dos arquivos, os conflitos e como reproduzir os testes.

## Limitações

- **Uso pessoal.** Um acesso representa o espaço inteiro. Não há contas individuais nem edição simultânea em tempo real.
- **Tamanho.** O modo Pages limita o arquivo a 1 MB e o servidor limita os dados a 1 MB. A sincronização envia o conjunto inteiro.
- **Privacidade.** O PIN cifra o conteúdo do quadro no navegador. O nome fica visível. Dados sem PIN podem ser lidos no navegador e no histórico do repositório privado. Uma senha criada hoje não protege cópias antigas. Não há recuperação do PIN.
- **Disponibilidade.** A versão Pages depende da API do GitHub para sincronizar. O servidor local depende da máquina ligada e acessível. O armazenamento do navegador pode ser apagado. Exporte backups regularmente.
- **Custos.** A versão Pages foi pensada para uso pessoal dentro das condições do plano do GitHub. O servidor exige recursos próprios, energia e manutenção. O projeto não provisiona serviços pagos.
