# ⚙️ Arquitetura e testes

A tela que desenha um cartão é a mesma nas duas instalações. A diferença aparece quando o Flow precisa compartilhar uma alteração. O endereço da página e o modo de entrega determinam se o cliente usa a API do GitHub, a API local ou apenas o navegador.

> **Decisão de projeto.** Uma pessoa, um espaço e poucos aparelhos permitem salvar o conjunto inteiro. Isso simplifica o backup e a detecção de versões divergentes, mas limita o tamanho e a edição simultânea.

## O caminho de uma alteração

Ao soltar um cartão, o Flow atualiza a coluna e a posição. O navegador salva o estado, cifrando primeiro o quadro protegido. A sincronização lê essa representação salva depois de uma breve pausa.

![Fluxo do navegador e das duas formas de sincronização](img/arquitetura.svg)

### Por que existem duas versões?

| Decisão | Benefício | Custo |
| --- | --- | --- |
| HTML, CSS, JavaScript e SVG sem compilação | O mesmo front-end roda localmente e no Pages | A interface e a persistência precisam lidar diretamente com os estados do navegador |
| Um arquivo no GitHub | Dispensa um servidor pessoal sempre ligado | Requer credencial, rede e controle do histórico e das cotas |
| SQLite em vez de um banco em serviço separado | Um processo Node.js pode atender um espaço pessoal | A máquina precisa estar disponível, e o operador cuida de chaves e backups |
| Comparar versões antes de gravar | Detecta edições divergentes sem escolher um vencedor arbitrário | O usuário precisa conciliar manualmente duas alterações paralelas |

## Como o carrossel funciona

O desafio era distinguir a intenção de **rolar a tela** da intenção de **mover uma tarefa**. Em [mobile.js](../assets/js/mobile.js), uma espera de 320 ms separa os gestos. Se o dedo se mover mais de 8 pixels antes desse tempo, o navegador mantém o controle da rolagem.

Com o cartão levantado, uma faixa de 48 pixels em cada borda controla o avanço. A primeira troca espera cerca de 190 ms. Se o dedo continuar ali, o carrossel avança novamente a cada 720 ms. O cartão original só muda de etapa ao soltar. Uma interrupção do toque remove a prévia sem gravar.

| Levantar o cartão | Atravessar as etapas | Soltar em Concluído |
| :---: | :---: | :---: |
| ![Prévia indicando Em andamento](img/arrasto.png) | ![Sequência gravada localmente](img/passos/gesto.webp) | ![Terceira tarefa concluída](img/passos/concluido.png) |

No desktop, os eventos de arrasto nativos continuam ativos. A alternativa sem arrastar é editar o **Status** da tarefa.

## Como o Flow escolhe entre ler e gravar

O cliente espera cerca de **1,6 segundo** depois de uma edição. Com a aba visível, consulta o destino a cada **30 segundos** quando a conexão está disponível e não há escolha pendente. Voltar à aba também pode disparar uma leitura.

| Comparação com a última cópia conhecida | Comportamento |
| --- | --- |
| Só mudou o quadro ativo | A navegação é ignorada na comparação |
| Ambas as cópias têm o mesmo conteúdo | Atualiza a referência de versão sem regravar |
| O destino manteve a versão anterior | Envia as mudanças locais com a versão que acabou de ler |
| Só o destino mudou | Recebe a alteração se o navegador puder aplicá-la |
| As duas cópias mudaram ou ainda não há referência comum | Pede que o usuário escolha qual manter |
| A versão mudou entre a leitura e a gravação | Recusa a escrita antiga e requer nova verificação |

A API do GitHub usa o SHA do arquivo. A [API local](api.md) usa um identificador aleatório que muda a cada gravação. A primeira implementação envia JSON em Base64 conforme a API do GitHub. Base64 é uma codificação reversível e não oferece sigilo.

### O que é realmente cifrado?

O navegador deriva a chave do PIN com PBKDF2-SHA-256, 600 mil iterações e um salt aleatório de 16 bytes. O bloco do quadro é cifrado por AES-GCM e vinculado ao identificador do quadro. O nome continua no registro visível. Os quadros sem PIN continuam legíveis no armazenamento do navegador.

Na versão de servidor, outra chave protege o conteúdo serializado antes da persistência no SQLite. O servidor consegue ler a camada externa. Sem o PIN, o conteúdo do quadro protegido continua cifrado dentro dela.

## Mapa do código

| Caminho | Responsabilidade |
| --- | --- |
| [index.html](../index.html) | Formulários, área de trabalho, paisagem e ilustrações |
| [app.js](../assets/js/app.js) · [ui.js](../assets/js/ui.js) | Estado, validação, edição e renderização |
| [mobile.js](../assets/js/mobile.js) · [mobile.css](../assets/css/mobile.css) | Carrossel, toque e adaptação da lista |
| [motion.js](../assets/js/motion.js) · [priority-icons.js](../assets/js/priority-icons.js) | Progresso, mascote e animações das prioridades |
| [senha.js](../assets/js/senha.js) | Proteção de quadros e sessão desbloqueada |
| [sync.js](../assets/js/sync.js) · [device.js](../assets/js/device.js) | Escolha da cópia, autenticação e acesso lembrado |
| [server.mjs](../server.mjs) | API, autenticação e persistência local |

## 📦 Ambiente de referência

A validação partiu de um clone limpo do [Flow Kanban](https://github.com/Lucasbianchleite/flow-kanban). A interface abriu diretamente pelo `index.html`. Os testes usaram **Node.js 24.24.0**, **SQLite 3.54.1** e **Microsoft Edge 159.0.4402.78** em perfis descartáveis no Windows.

Para conferir seu ambiente, execute na raiz do projeto.

```sh
git --version
node --version
node -p "process.versions.sqlite"
```

O último comando consulta a versão integrada ao Node.js. O servidor usa [`node:sqlite`](../server.mjs) e dispensa a instalação do executável `sqlite3`. A imagem `node:24-bookworm-slim` acompanha a linha principal 24, então a versão de correção do Node.js e a biblioteca SQLite podem variar entre builds.

A interface usa os recursos disponíveis no navegador, como Web Crypto, IndexedDB e eventos de toque. O código de [sincronização](../assets/js/sync.js) identifica os dados do arquivo com `flow-v1`. Esse identificador pertence ao formato do Flow. O cliente não fixa uma versão da API REST do GitHub no cabeçalho HTTP.

## 🧪 Reproduzir os testes

Na raiz do projeto, com Node.js 24 e npm, execute os comandos em uma cópia de desenvolvimento. Os testes usam perfis descartáveis. O roteiro móvel atualiza as imagens em `docs/img`.

```sh
npm install --no-save --package-lock=false playwright@1.62.1 marked@17.0.5 sharp@0.35.6
npm ls --depth=0 playwright marked sharp
```

Para reproduzir a escolha de navegador no Windows, use o PowerShell e ajuste o caminho do Edge à sua instalação.

```powershell
$env:BROWSER_PATH = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
(Get-Item -LiteralPath $env:BROWSER_PATH).VersionInfo.ProductVersion
```

Se preferir o Chromium fornecido pelo Playwright, abra um terminal sem a variável `BROWSER_PATH` e execute `npx playwright install chromium`. Depois, rode os três testes no terminal escolhido.

```sh
node tests/mobile.cjs
node tests/pages.cjs
node tests/local.cjs
```

| Roteiro | O que ele verifica |
| --- | --- |
| [mobile.cjs](../tests/mobile.cjs) | Larguras de 320, 360, 390, 430 e 720 pixels, gesto nos dois sentidos, lista, criação na etapa ativa e PIN |
| [pages.cjs](../tests/pages.cjs) | API simulada, recusa de repositório público, duas sessões, conflito de versões e quadro cifrado |
| [local.cjs](../tests/local.cjs) | Servidor real em porta temporária, autenticação, persistência, recusa de escrita antiga e reconexão |

Os gestos são emulados em Chromium. O teste do servidor executa o processo Node diretamente. O Safari de um iPhone físico, a publicação real do Pages e a implantação Docker exigem verificações separadas.

### Regenerar o material visual

```sh
node scripts/capturas.cjs
node scripts/manual.cjs
```

O [primeiro roteiro](../scripts/capturas.cjs) usa um servidor temporário e uma simulação do GitHub. Ele mostra um projeto fictício e registra o arrasto como WebP animado. O [segundo roteiro](../scripts/manual.cjs) transforma os guias em páginas navegáveis, salva a versão de leitura em `manual/` e captura as prévias do README.

O aplicativo em si não depende desses pacotes de desenvolvimento.

---

← [Sincronização e backup](sincronizacao.md)　·　[Todos os guias](README.md)　·　[API local](api.md) →
