# ☁️ GitHub Pages e dados privados

O GitHub Pages entrega a interface. Quando você ativa a sincronização, o navegador conversa com a API do GitHub para ler e atualizar um arquivo em um segundo repositório. Essa divisão evita manter um processo de servidor ligado só para um quadro pessoal.

> **Antes de publicar.** O código e as imagens deste projeto podem ficar públicos. Os quadros reais, backups, tokens e o arquivo `.env` ficam fora do repositório do aplicativo.

## 1. Separe a interface dos dados

| Repositório | Acesso | O que deve conter |
| --- | --- | --- |
| `flow-kanban` | Público no portfólio | Interface, código, documentação e exemplos fictícios |
| `kanban-dados` | Privado | `dados.json` na raiz da branch padrão |

Use dois repositórios da mesma conta. A versão estática identifica o proprietário pelo endereço `<conta>.github.io` e procura o nome fixo `kanban-dados`. Um domínio personalizado ou uma segunda conta para os dados exige adaptar [sync.js](../assets/js/sync.js).

## 2. Publique sua própria cópia

1. Faça uma cópia do projeto na conta que vai servir a interface. Confira os arquivos que serão publicados.
2. No repositório da interface, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, selecione `main` e `/ (root)` e salve.
4. Aguarde a publicação, abra a URL HTTPS exibida pelo GitHub e crie uma tarefa descartável. Atualize a página e confirme que ela permaneceu naquele navegador.

O Pages já entrega a interface sem compilação. O arquivo `server.mjs` não roda nesse ambiente. A [documentação de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) descreve como escolher a origem e a pasta.

## 3. Inicialize a cópia privada

Crie **kanban-dados** como **Private** na mesma conta. Se o repositório for novo, adicione `dados.json` na raiz da branch padrão com este conteúdo.

```json
{
  "format": "flow-v1",
  "data": null
}
```

O valor `null` sinaliza que nenhum dispositivo enviou um quadro. O Flow exige uma confirmação antes de gravar a primeira cópia. **Se já existir um arquivo com dados, preserve-o.**

## 4. Configure o acesso mínimo

O modo Pages é uma opção para um projeto pessoal sob seu controle. O GitHub [desaconselha transações sensíveis no Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Para dados sensíveis, prefira uma instalação controlada e avalie os requisitos de segurança antes de usar o projeto.

Se optar pela integração, use uma publicação cujo código você conhece. Nunca informe a senha da conta. Siga o [guia de tokens restritos do GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) e confira estas opções.

| Campo | Escolha |
| --- | --- |
| Tipo | Fine-grained personal access token com validade definida |
| Resource owner | Conta dona de `kanban-dados` |
| Repository access | **Only select repositories** → somente `kanban-dados` |
| Repository permissions | **Contents → Read and write** para atualizar `dados.json` |

A permissão de escrita se aplica ao conteúdo de **todo o repositório selecionado**. Mantenha nele apenas os dados do Flow. A [API Contents](https://docs.github.com/en/rest/repos/contents) explica as permissões de leitura e atualização de arquivos.

## 5. Faça o primeiro envio

| 1 · Conexão | 2 · Origem com três quadros | 3 · Segundo aparelho |
| :---: | :---: | :---: |
| ![Formulário de acesso sem credencial preenchida](img/passos/github.png) | ![Três quadros locais e nenhum no GitHub](img/passos/envio.png) | ![Escolha da cópia já recebida no outro aparelho](img/passos/escolha.png) |

1. No dispositivo com os quadros certos, use **Exportar backup**. Se veio de outro endereço, importe o arquivo na nova página antes de conectar.
2. Abra **Sincronizar** e conecte com o token restrito. Em um computador compartilhado, deixe **Lembrar neste navegador** desligado.
3. Se o destino estiver vazio, confira a contagem e confirme **Enviar deste dispositivo**.
4. No outro aparelho, abra a mesma URL, faça a conexão e escolha **Usar versão do GitHub** após salvar eventuais tarefas locais.
5. Crie uma tarefa de teste. No outro aparelho, feche os editores e use **Verificar agora**. Confira o título e a coluna da tarefa.

As capturas acima foram feitas localmente com a interface real e uma simulação da API. A reprodução está em [capturas.cjs](../scripts/capturas.cjs).

## Privacidade e custo de manutenção

- **Histórico.** O GitHub mantém versões anteriores de `dados.json`. Nomes e tarefas sem PIN podem ser lidos por quem tem acesso ao repositório. Ativar o PIN hoje não altera commits anteriores.
- **Mesma origem.** Aplicativos diferentes em `https://<conta>.github.io/` compartilham a origem mesmo em caminhos distintos. Scripts nessa origem podem acessar o armazenamento do navegador. Veja a [política de mesma origem](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy).
- **Revogação.** **Desconectar** remove o acesso salvo no perfil atual. Para invalidá-lo em outros aparelhos, revogue o token no GitHub.
- **Escala.** O Flow envia o arquivo inteiro e impõe um limite de 1 MB. Cada gravação atualiza o histórico. A economia de hospedagem vem com limites de API, dependência de rede e manutenção dos tokens.

Se aparecer **Versões diferentes**, consulte [como preservar as duas cópias](sincronizacao.md) antes de confirmar.

---

← [Primeiro quadro](uso.md)　·　[Todos os guias](README.md)　·　[Servidor local](servidor.md) →
