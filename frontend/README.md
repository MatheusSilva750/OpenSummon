# Documentação da Arquitetura do Frontend

O frontend desta aplicação foi desenvolvido em **React** (v18) orquestrado pelo **Vite**. Ele foi desenhado para ser uma interface responsiva, com a temática "Dark Glassmorphism", combinando magias de animação de partículas com um ambiente Ocultista imersivo.

Recentemente o código foi refatorado e quebrado em múltiplos sub-componentes especializados, extirpando a antiga estrutura monolítica.

## Estrutura de Arquivos e Componentes

A pasta principal de código em `src/` agora segue a seguinte arquitetura modular:

```text
frontend/src/
├── main.jsx             # Ponto de inicialização do React DOM e provedores globais
├── index.css            # Estilização estrita e animações vanilla (partículas, glassmorphism)
├── store.js             # Gerenciamento de Estado Global utilizando Zustand
├── App.jsx              # Scaffold / Container Layout (apenas orquestra as áreas da tela)
└── components/          # Elementos da Interface divididos por responsabilidade visual
    ├── LeftDrawer.jsx   # Menu lateral (configurações do usuário, evocação de LLM)
    ├── RightDrawer.jsx  # Panteão de Entidades (listagem, criação e banimento do Grimório)
    ├── ChatArea.jsx     # Orquestração da rolagem da janela de chat e indicadores de load
    ├── ChatInput.jsx    # Componente puro contendo o formulário de prompt inferior
    └── MessageBubble.jsx # Renderizador hiper-estilizado que integra o ReactMarkdown
```

---

## Descrição das Tecnologias & Estratégias

### Estado com Zustand (`store.js`)
Ao invés de sobrecarregar a raiz com `useState` e dezenas de `Contexts`, a aplicação utiliza o **Zustand** para consolidar todo o ciclo de vida dos dados e o consumo das APIs (`/api/chat`, `/api/entities`, etc). 
Ele mantém em cache local e injeta nos componentes diretamente as mensagens de streaming, estado da requisição e informações do painel lateral.

### Componentização (`components/`)
A lógica visual baseada no framework **Material UI (MUI)** foi segmentada.
- Componentes não dependem uns dos outros intrinsecamente.
- `App.jsx` atua como o esqueleto do site (Grid e Box model).
- Ao dividir as lógicas (ex: edição de entidades restrita ao `RightDrawer.jsx`), a performance é sutilmente beneficiada e a manutenibilidade é elevada.

### Interpretador Markdown (`MessageBubble.jsx`)
O chat não exibe textos brutos. O `react-markdown` com o plugin `remark-gfm` foi embutido para permitir que o LLM retorne listas tabeladas, negritos fortes, blocos de código hilightados e, em especial, renderizar **Imagens em Base64** injetadas através da sintaxe de Imagem do Markdown.

### UI / UX (Misticismo de Interface)
O design foca na experiência do usuário arcanista:
1. **Fundo animado**: Utiliza `divs` injetadas sob z-index negativo que sobem (sparks) dinamicamente via CSS puro.
2. **Glassmorphism**: Aplicação de `backdrop-filter: blur(12px)` nos painéis MUI (Papers) para dar sensação etérea de "vidro fumê".
3. **Cores e Micro-Interações**: Uso de uma paleta de cores primárias Roxa (#8b5cf6) e Dourada (#ffd700), acompanhado de efeitos hover de elevação e glows para manter a interface "viva".
