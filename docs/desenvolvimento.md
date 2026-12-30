# Código e testes

[Voltar ao projeto](../README.md)

## Mapa do código

| Arquivo | Responsabilidade |
| --- | --- |
| [index.html](../index.html) | Estrutura da página, formulários, paisagem e ilustrações vetoriais |
| [app.js](../assets/js/app.js) e [ui.js](../assets/js/ui.js) | Estado, validação, edição, renderização de quadro e lista |
| [mobile.js](../assets/js/mobile.js) e [mobile.css](../assets/css/mobile.css) | Navegação por etapa, arrasto por toque e adaptação das telas estreitas |
| [motion.js](../assets/js/motion.js) e [priority-icons.js](../assets/js/priority-icons.js) | Progresso, ilustrações de prioridade e estados vazios |
| [senha.js](../assets/js/senha.js) | Proteção de quadros por PIN usando Web Crypto |
| [sync.js](../assets/js/sync.js) e [device.js](../assets/js/device.js) | Comparação de versões, conexão e armazenamento opcional do acesso |
| [server.mjs](../server.mjs) | API, autenticação, criptografia e persistência no banco |

## Do toque à gravação

O navegador assume a rolagem normal se o dedo se deslocar antes de completar 320 ms. Depois da espera, uma prévia acompanha o dedo. Ao alcançar a faixa lateral, o Flow muda de coluna e repete o avanço enquanto o dedo permanecer ali. O cartão original permanece no quadro até o usuário soltar. A interrupção do gesto remove a prévia sem gravar. No desktop, o arrasto usa os eventos nativos do navegador.

O estado inclui o quadro ativo, os quadros disponíveis, as colunas, as tarefas e as preferências. Mudar apenas de quadro não força um envio. O aplicativo espera 1,6 segundo depois de uma edição e verifica mudanças remotas a cada 30 segundos com a aba visível e disponível.

| Situação | Decisão |
| --- | --- |
| Primeira conexão com versões diferentes | Exibir contagens, oferecer backup e aguardar escolha |
| Só a cópia local mudou | Enviar com o identificador da versão anterior |
| Só a cópia compartilhada mudou | Receber quando não houver edição ou quadro protegido aberto |
| As duas mudaram | Pausar e deixar o usuário escolher |
| Alguém gravou entre leitura e envio | Recusar a escrita desatualizada |

## Portabilidade

No modo estático, a integração com o GitHub usa o SHA do arquivo para detectar mudanças. O servidor local identifica o modo no HTML que entrega ao navegador. A API local usa `GET /api/boards` para retornar `version` e `data`. O `PUT` recebe essas duas propriedades e grava somente se a versão coincidir. Uma versão antiga recebe HTTP 409. Ambos os métodos exigem autenticação Bearer.

O navegador protege os quadros com PBKDF2-SHA-256 e AES-GCM. Antes de sincronizar, o cliente lê a representação já salva, que mantém o conteúdo dos quadros protegidos cifrado. A chave de servidor adiciona uma segunda camada na persistência local.

## Executar os testes

Use Node.js 24 e o Playwright para desenvolvimento. A interface e o servidor não precisam de dependências npm para rodar. Os testes criam perfis isolados e usam dados fictícios. O teste móvel recria as capturas em `docs/img`.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/mobile.cjs
node tests/pages.cjs
node tests/local.cjs
```

Para usar outro Chromium instalado, aponte `BROWSER_PATH` para o executável. O roteiro de toque usa o protocolo de depuração do Chromium.

- [Celular](../tests/mobile.cjs) verifica larguras de 320, 360, 390, 430 e 720 pixels, travessia nos dois sentidos, criação na etapa atual, menus, lista e bloqueio.
- [Pages](../tests/pages.cjs) intercepta as requisições localmente. Simula repositório público e privado, primeiro envio, leitura em outra sessão, conflito e proteção por PIN.
- [Servidor](../tests/local.cjs) inicia um processo em porta temporária com chaves descartáveis. Exercita duas sessões, autenticação, bloqueio de arquivos internos, conteúdo cifrado, rejeição de versão antiga e reconexão.

A emulação ajuda a repetir os gestos no desenvolvimento. A validação em Safari e Chrome de aparelhos físicos continua recomendada antes de atualizar uma instalação em uso.
