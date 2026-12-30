# 📘 Manual do Flow Kanban

Aprenda a montar um quadro, escolher onde guardar suas tarefas e conferir se a sincronização funcionou. Para começar do zero, abra o primeiro guia. Se você já tem tarefas em dois aparelhos, vá direto ao [guia de sincronização e backup](sincronizacao.md).

| [01 · Primeiro quadro](uso.md) | [02 · GitHub Pages](pages.md) |
|:---|:---|
| [![Prévia do guia Primeiro quadro](img/guias/uso.png)](uso.md) | [![Prévia do guia GitHub Pages](img/guias/pages.png)](pages.md) |

| [03 · Servidor local](servidor.md) | [04 · Sincronização e backup](sincronizacao.md) |
|:---|:---|
| [![Prévia do guia Servidor local](img/guias/servidor.png)](servidor.md) | [![Prévia do guia Sincronização e backup](img/guias/sincronizacao.png)](sincronizacao.md) |

| [05 · Arquitetura e testes](desenvolvimento.md) | [06 · API local](api.md) |
|:---|:---|
| [![Prévia do guia Arquitetura e testes](img/guias/desenvolvimento.png)](desenvolvimento.md) | [![Prévia do guia API local](img/guias/api.png)](api.md) |

## Roteiros de leitura

| Objetivo | Ordem sugerida |
| --- | --- |
| Quero testar em um navegador | [Primeiro quadro](uso.md) |
| Quero continuar no celular sem manter um PC ligado | [GitHub Pages](pages.md) → [Sincronização](sincronizacao.md) |
| Quero guardar os dados no meu computador | [Servidor local](servidor.md) → [Sincronização](sincronizacao.md) |
| Quero entender a implementação | [Arquitetura](desenvolvimento.md) → [API](api.md) |

## 🖼️ Sobre as imagens

As telas mostram dados fictícios do **Estúdio Aurora**. Os prints do aplicativo e dos guias foram feitos em um navegador local. O gesto foi gravado com emulação de toque. O teste do Pages intercepta as requisições e o teste do servidor usa uma base SQLite temporária.

A foto de capa e a cena do dinossauro são ilustrações geradas com IA a partir da interface. Elas não servem como referência para os campos do aplicativo. As instruções usam as capturas reais.

Para gerar este manual para leitura offline, siga a [seção de testes e capturas](desenvolvimento.md). Abra `manual/index.html` e mantenha os demais arquivos da pasta juntos.

[← Voltar ao repositório](../README.md)
