# 🔄 Sincronização e backup

Você tem **três quadros no computador** e acabou de abrir o Flow no celular, onde aparece apenas um quadro inicial. A primeira decisão é descobrir em qual aparelho está a versão que você quer manter.

> **Uma escolha vale para todos os quadros.** Se houver tarefas exclusivas em dois aparelhos, exporte um backup de cada lado. A sincronização substitui o espaço inteiro e não mescla cartões.

## Qual botão devo usar?

| Situação | Ação |
| --- | --- |
| A cópia compartilhada está vazia e o PC tem os projetos | No PC, escolha **Enviar deste dispositivo** |
| A cópia compartilhada está correta e o celular é novo | No celular, escolha **Usar versão do GitHub** ou **Usar versão do servidor** |
| O dispositivo atual contém tudo que deve permanecer | Após conferir os backups, escolha **Usar versão deste dispositivo** |
| Cada aparelho tem mudanças importantes | Pare, salve as duas cópias e reconcilie as edições antes de substituir qualquer uma |

## Exemplo completo em dois aparelhos

| 1 · A primeira cópia | 2 · O celular novo | 3 · O resultado |
| :---: | :---: | :---: |
| ![O aparelho de origem tem três quadros e o GitHub está vazio](img/passos/envio.png) | ![O segundo aparelho oferece a versão com três quadros](img/passos/escolha.png) | ![Menu com Estúdio Aurora, Ideias e Viagens](img/menu.png) |

1. Na origem, confira a lista de projetos e use **Exportar backup**. No exemplo, são **Estúdio Aurora**, **Ideias** e **Viagens**.
2. Em **Sincronizar**, conecte ao [GitHub](pages.md) ou ao [servidor](servidor.md). Confirme o primeiro envio e espere aparecer o horário da sincronização.
3. No celular, abra o mesmo endereço e conecte ao mesmo destino. Se o quadro inicial tiver uma tarefa sua, salve-a antes de substituí-lo.
4. Receba os três quadros e confirme os nomes. Crie uma tarefa chamada **Teste do celular**. No PC, feche os editores, bloqueie o quadro protegido aberto e toque em **Verificar agora**.

O botão **Lembrar neste navegador** é configurado por perfil. Ele poupa a digitação da credencial ao voltar. O PIN dos quadros continua sendo solicitado separadamente.

## Se os dois aparelhos editaram ao mesmo tempo

Imagine que o computador ganhou a tarefa **Aprovar capa** enquanto o celular, sem conexão, recebeu **Confirmar entrega**. O número de quadros pode continuar igual nas duas telas. Uma contagem igual não significa que o conteúdo seja idêntico.

1. Evite novas edições. Em cada aparelho, exporte a respectiva cópia e identifique os arquivos pelo aparelho e pela data.
2. Confira as diferenças. Para examinar um backup sem alterar sua sessão principal, importe-o em um perfil separado, sem sincronização, em uma cópia confiável do aplicativo.
3. Escolha a versão mais completa como base. Recrie nela as tarefas que só existem na outra cópia. Se necessário, trabalhe em uma cópia desconectada e exporte o resultado.
4. Depois de conferir o resultado, publique a base escolhida. Nos outros aparelhos, receba a versão compartilhada. Guarde os arquivos de origem até verificar os dois lados.

## 🔐 O que cada proteção cobre

| Item | O que protege | O que continua acessível |
| --- | --- | --- |
| PIN de um quadro | Colunas, tarefas e demais dados internos daquele projeto | Nome do quadro e demais quadros sem proteção |
| Token de acesso | Leitura e gravação no destino autorizado | Quem possui o token pode usar a permissão concedida |
| `FLOW_KEY` | Conteúdo persistido no SQLite | O servidor em execução lê os quadros sem PIN |
| Backup exportado | Cópia para restauração, preservando os quadros já protegidos | Os quadros sem PIN permanecem legíveis no arquivo |

A credencial lembrada fica cifrada no IndexedDB com uma chave não exportável mantida no mesmo perfil. Scripts da mesma origem ou uma pessoa usando esse perfil podem utilizar o acesso. **Desconectar** remove a conexão salva, mas mantém os dados daquele navegador.

## 🛟 Diagnóstico rápido

| Sintoma | O que conferir |
| --- | --- |
| “Nenhum dado” | Confirme se está no destino certo e qual dispositivo contém os quadros antes de fazer o primeiro envio. |
| “Versões diferentes” | Compare as duas cópias antes de escolher. O aviso também aparece na primeira conexão de um aparelho novo. |
| “Sem resposta” | Preserve a cópia local. Teste a conexão, confirme o endereço e use **Verificar agora** quando o serviço voltar. |
| Acesso recusado | No GitHub, confira a validade, o repositório privado e **Contents**. No servidor, confira o código de acesso. |
| A edição do outro aparelho não chegou | Feche os diálogos de edição, termine o arrasto, bloqueie o quadro protegido e volte à aba. |
| O quadro não aparece na visão geral | Os quadros com PIN ficam fora dessa lista. Entre por **Meus quadros**. |
| Arquivo acima de 1 MB | Exporte um backup. Revise a lixeira e arquive projetos antigos fora da cópia ativa antes de reduzir o volume. |
| O PIN foi esquecido | Não há recuperação pelo app. Procure uma cópia anterior à proteção e importe-a em um perfil isolado. |

**Sincronizar e exportar têm funções diferentes.** Uma exclusão também pode chegar ao outro dispositivo. Mantenha um backup separado antes de importar dados, trocar de endereço ou esvaziar a lixeira.

---

← [Servidor local](servidor.md)　·　[Todos os guias](README.md)　·　[Arquitetura e testes](desenvolvimento.md) →
