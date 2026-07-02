# Documentação da Arquitetura do Backend

Este backend foi desenvolvido utilizando o framework **FastAPI** e segue uma arquitetura modular baseada em **Routers** (Roteadores) e **Tools** (Grafos de Inteligência Artificial). Esse padrão melhora a legibilidade, facilita a manutenção, permite escalar o código de maneira organizada e separa claramente os diferentes domínios de negócio.

## Estrutura de Arquivos

A divisão modular da arquitetura no diretório `backend` está organizada da seguinte maneira:

```text
backend/
├── main.py            # Ponto de entrada e configuração do servidor FastAPI
├── database.py        # Conexão e inicialização assíncrona com o MongoDB
├── schemas.py         # Definição dos modelos de dados (Pydantic) e estados do agente (TypedDict)
├── tools.py           # Regras de Inteligência Artificial e fluxo do LangGraph
└── routers/           # Diretório que separa as rotas (handlers) por domínio
    ├── chat.py        # Rota de interação do chat e streaming do LangGraph
    ├── entities.py    # Rotas de CRUD do Panteão (Entidades do Grimório)
    ├── model.py       # Rotas de background task e polling para puxar o modelo localmente
    └── session.py     # Rota para salvar/carregar o estado atual da sessão
```

---

## Descrição Detalhada dos Componentes

### 1. `main.py` (Ponto de Entrada)
Este é o arquivo inicializador da aplicação web.
- Instancia a aplicação FastAPI.
- Configura middlewares como `CORSMiddleware`.
- Inclui modularmente todos os agrupamentos de rotas (routers) da aplicação usando `app.include_router()`.
- Gerencia eventos do ciclo de vida, como `startup_event` que pré-popula o banco de dados.

### 2. `routers/` (Camada de Roteamento)
Onde as requisições HTTP do cliente "desaguam". Atua como os **Controladores** da arquitetura:
- **`entities.py`**: Rotas RESTful clássicas (`GET`, `POST`, `PUT`, `DELETE`) focadas exclusivamente no CRUD do banco de dados (MongoDB).
- **`session.py`**: Lida com a persistência de estado do usuário (grau iniciático, chat ativo).
- **`chat.py`**: Encaminha requisições de mensagens para o grafo de IA (`tools.py`) realizando streaming assíncrono (NDJSON) da resposta do LLM, além de higienizar o histórico (como remover chunks de base64).
- **`model.py`**: Gerencia chamadas lentas com `BackgroundTasks` para permitir ao Ollama baixar modelos pesados sem travar a interface da API, providenciando um endpoint de pooling de progresso.

### 3. `tools.py` (Camada de IA - LangGraph)
Contém o "cérebro" da IA da aplicação.
- Cria a rede neural da conversa através da biblioteca `langgraph`.
- Define nós independentes (ex: `classify_node` para intenção estrita, `image_node` para geração remota, e `chat_node` para responder com a personalidade escolhida).
- Assegura o propagamento correto das chaves de estado de stream (RunnableConfig) durante a inferência com LLMs (`ChatOllama`).

### 4. `schemas.py` & `database.py`
Fornecem a infraestrutura rígida para garantir que o backend não estoure ou trave: validações estritas pelo Pydantic para os JSONs recebidos do front, e conectores I/O isolados com Motor para o banco de dados NoSQL.

---

## Vantagens desta Arquitetura Modulada

1. **Separação de Domínios:** Se uma funcionalidade precisar de modificação (como a lógica de chat), o desenvolvedor só precisa acessar `routers/chat.py` e `tools.py`, sem poluir o CRUD de entidades.
2. **Escalabilidade Colaborativa:** Diferentes programadores podem trabalhar em `routers` distintos ao mesmo tempo sem causar conflitos severos de *merge* no git.
3. **Facilidade de Leitura:** O `main.py` atua apenas como integrador central (um arquivo magro e direto ao ponto).
