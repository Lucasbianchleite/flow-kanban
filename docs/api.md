# 🧩 API do servidor local

O recurso `/api/boards` representa todos os quadros do espaço. O cliente lê uma versão, edita uma cópia local e inclui a versão que recebeu ao gravar. Assim o servidor consegue detectar se outro aparelho chegou primeiro.

> **Cuidado com o PUT.** A operação substitui o espaço inteiro. Teste a escrita apenas em uma instalação descartável. Para inspecionar uma instalação em uso, prefira a leitura abaixo.

## Contrato HTTP

| Método | Entrada | Resposta de sucesso |
| --- | --- | --- |
| `GET` | Cabeçalho de autorização | `200` com `version` e `data` |
| `PUT` | Versão anterior e estado completo em JSON | `200` com a nova `version` |

Os dois métodos exigem `Authorization: Bearer <FLOW_TOKEN>`. O PUT espera exatamente `Content-Type: application/json`. O serviço não oferece endpoints por usuário, quadro ou cartão.

## Leitura sem imprimir as tarefas

Com o [servidor em execução](servidor.md), abra outro terminal na pasta do projeto. O exemplo usa Node.js 24 para ler `.env` e imprimir apenas o status e a quantidade de quadros. Ajuste a porta se necessário.

```sh
node --env-file=.env --input-type=module -e "
const url = 'http://127.0.0.1:3000/api/boards'
const headers = { Authorization: 'Bearer ' + process.env.FLOW_TOKEN }
const response = await fetch(url, { headers })
if (response.ok === false) throw Error('HTTP ' + response.status)
const { data } = await response.json()
console.log('HTTP', response.status, 'Quadros', data?.boards.length ?? 0)
"
```

Uma instalação recém-inicializada responde com uma versão e `data` igual a `null`. Um resultado **HTTP 200 Quadros 0** confirma o acesso ao serviço. Os quadros de exemplo que aparecem no navegador ainda não foram enviados.

## Como o servidor evita sobrescritas

Considere o mesmo espaço aberto em dois aparelhos. Os nomes `v1` e `v2` abaixo simplificam os identificadores aleatórios reais.

| Passo | Computador | Celular | Banco |
| --- | --- | --- | --- |
| 1 | Lê `v1` | Lê `v1` | `v1` |
| 2 | Envia nova tarefa com `v1` | Continua com a cópia anterior | `v2` |
| 3 | Recebe confirmação | Tenta enviar a edição com `v1` | Mantém `v2` e responde `409` |
| 4 | Mantém a cópia salva | Relê e compara as versões | `v2` |

A comparação e a gravação ocorrem na mesma instrução SQL de [server.mjs](../server.mjs).

```sql
UPDATE workspace
SET version = ?, payload = ?
WHERE id = 1 AND version = ?
```

Quando nenhuma linha corresponde à versão esperada, o cliente precisa reler o estado. Repetir a escrita com uma versão mais nova sem comparar os dados pode perder as alterações do outro aparelho.

## O que vai para o banco

O processo usa [node:sqlite](https://nodejs.org/api/sqlite.html). A tabela `workspace` contém uma única linha. A coluna `version` guarda o identificador e `payload` guarda o vetor de inicialização, a etiqueta de autenticação e os bytes cifrados com AES-256-GCM.

A versão participa da autenticação do conteúdo. O servidor gera um novo vetor de inicialização de 12 bytes por escrita. Os quadros com PIN continuam protegidos pelo navegador dentro desse conjunto. O servidor consegue ler as tarefas dos quadros sem PIN.

## Diagnóstico por resposta

| Código | Interpretação | Próxima ação |
| --- | --- | --- |
| `400` | JSON inválido | Verifique a serialização do corpo |
| `401` | Acesso ausente ou inválido | Confira o código do servidor e a instalação |
| `404` | Caminho não servido | Confira a rota e o proxy |
| `405` | Método sem suporte | Use GET ou PUT |
| `409` | Versão anterior desatualizada | Releia e compare as cópias |
| `413` | Dados acima de 1.000.000 de bytes ou corpo acima de 1.010.000 bytes | Exporte um backup e revise o tamanho |
| `415` | Tipo de conteúdo diferente do esperado | Envie `application/json` |
| `422` | Estrutura básica do estado incompatível | Revise a versão e a lista de quadros |
| `500` | Falha interna | Preserve os arquivos e confira a disponibilidade do banco e da chave |

A validação do servidor cobre a estrutura básica. O cliente confere regras adicionais antes de aplicar a cópia. Para exercitar o ciclo completo com um banco temporário, rode [o teste de integração](../tests/local.cjs) seguindo o [guia de testes](desenvolvimento.md).

---

← [Arquitetura e testes](desenvolvimento.md)　·　[Todos os guias](README.md)
