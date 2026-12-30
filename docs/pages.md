# Publicar com GitHub Pages

[Voltar ao projeto](../README.md)

O [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) entrega o HTML, o CSS e o JavaScript. O servidor Node.js fica inativo nessa modalidade. O GitHub Free permite publicar o site de um repositório público. Consulte os [limites de uso](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) antes de escolher a hospedagem.

## 1. Separar código e dados

| Repositório | Visibilidade | Conteúdo |
| --- | --- | --- |
| `flow-kanban` | Público para o portfólio | Aplicativo, documentação, testes e capturas fictícias |
| `kanban-dados` | Privado | Arquivo de sincronização pessoal |

No repositório do código, abra **Settings → Pages**. Selecione **Deploy from a branch**, branch `main` e pasta `/ (root)`. Salve, aguarde a publicação e abra a URL HTTPS correspondente. O aplicativo identifica o proprietário pelo host `<conta>.github.io`. Um domínio personalizado exige adaptação do cliente.

Na mesma conta, crie o repositório **privado** `kanban-dados`. Se ele for novo, crie `dados.json` na raiz da branch padrão com o conteúdo abaixo. Preserve qualquer arquivo que já contenha quadros.

```json
{"format":"flow-v1","data":null}
```

## 2. Conectar os aparelhos

1. No aparelho que tem suas tarefas, escolha **Exportar backup**. Se os dados estiverem em outro endereço, abra a versão publicada e importe a cópia. A importação substitui o conteúdo local daquele navegador.
2. Crie um [token de acesso restrito](https://github.com/settings/personal-access-tokens/new) com validade definida. Em **Only select repositories**, marque apenas `kanban-dados`. Em **Contents**, selecione **Read and write**. Consulte o [guia de tokens do GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).
3. No aplicativo, abra **Sincronizar**. Informe o token no campo próprio. No aparelho de origem, confirme **Enviar deste dispositivo** apenas depois de conferir a contagem de quadros.
4. No segundo aparelho, abra o mesmo endereço, conecte e escolha **Usar versão do GitHub**. Se ele também tiver tarefas próprias, exporte uma cópia antes da troca.
5. Crie uma tarefa de teste e confira no outro aparelho com **Verificar agora**. Feche os editores e bloqueie quadros protegidos para permitir a atualização.

## 3. Entender a conexão

A [API Contents](https://docs.github.com/en/rest/repos/contents) lê e atualiza o arquivo. Cada gravação inclui a versão recebida na leitura anterior. Se ela mudou, o Flow interrompe o envio. Faça backup e verifique outra vez antes de escolher a cópia que vai permanecer.

**Lembrar neste navegador** guarda o acesso cifrado no IndexedDB, com uma chave não exportável no mesmo perfil. Quem usar o perfil ou executar código na mesma origem poderá utilizar a conexão. Projetos do mesmo domínio `<conta>.github.io` compartilham a origem. Hospede apenas código confiável ali. Evite lembrar o acesso em aparelhos compartilhados.

**Desconectar** remove a conexão salva e mantém os quadros. Para retirar a permissão do token, revogue-o no GitHub. Nunca publique tokens, backups ou arquivos de ambiente.

## Quando algo falhar

- **Nenhum dado** indica que a cópia compartilhada ainda está vazia. Confirme o primeiro envio no aparelho correto.
- **Acesso recusado** pede uma revisão da validade, do proprietário, das permissões e da visibilidade do repositório.
- **Versões diferentes** exige uma escolha. O Flow não combina automaticamente edições divergentes.
- **Sem conexão** permite continuar na cópia local já aberta. Verifique a sincronização ao recuperar o acesso. Não limpe os dados do site para tentar corrigir o erro.
