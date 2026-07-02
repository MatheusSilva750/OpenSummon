# Documentação da Arquitetura do Backend

Este backend foi desenvolvido utilizando o framework **FastAPI** e refatorado para seguir a arquitetura modular baseada em **Handlers e Tools** (Manipuladores e Ferramentas). Esse padrão melhora a legibilidade, facilita a manutenção, permite escalar o código e separa claramente a camada de roteamento da API da camada de regras de negócio (especialmente a integração com a IA via LangGraph).

## Estrutura de Arquivos

A divisão modular da arquitetura no diretório `backend` está organizada da seguinte maneira:

```
backend/
├── main.py        # Ponto de entrada e configuração do servidor FastAPI
├── database.py    # Conexão e inicialização com o banco de dados (MongoDB)
├── schemas.py     # Definição dos modelos de dados e validações (Pydantic)
├── handlers.py    # Controladores/Manipuladores (Rotas da API REST)
└── tools.py       # Regras de negócio de Inteligência Artificial e LangGraph
```

---

## Descrição Detalhada dos Componentes

### 1. `main.py` (Ponto de Entrada)
Este é o arquivo inicializador da aplicação web.
- **Responsabilidades:**
  - Instanciar a aplicação FastAPI (`app = FastAPI(...)`).
  - Configurar middlewares, como o `CORSMiddleware`, para permitir acessos de diferentes origens (frontend).
  - Incluir os agrupamentos de rotas (o `router` exportado por `handlers.py`).
  - Gerenciar eventos do ciclo de vida da aplicação, como o `startup_event` que pré-popula o banco de dados com a entidade padrão caso ele esteja vazio.

### 2. `database.py` (Camada de Dados)
Isola toda a lógica e os parâmetros de conexão com o banco de dados.
- **Responsabilidades:**
  - Iniciar a conexão assíncrona usando `AsyncIOMotorClient` para o MongoDB.
  - Exportar os ponteiros diretos para as coleções utilizadas (`entities_collection` e `sessions_collection`).
  - Fornecer funções auxiliares de inicialização de dados (`read_initial_personality_contract`).

### 3. `schemas.py` (Camada de Contratos e Validação)
Onde todos os tipos e formatos dos dados que circulam na API e nos nós do LangGraph estão definidos, prevenindo erros em tempo de execução.
- **Responsabilidades:**
  - Classes do `pydantic.BaseModel` que estipulam como requisições e respostas REST devem se parecer (ex: `Message`, `SessionState`, `EntityCreate`).
  - Tipos baseados no `TypedDict` para estruturar e tipar fortemente os estados internos da Inteligência Artificial (ex: `AgentState`).

### 4. `handlers.py` (Camada de Roteamento)
Onde as requisições HTTP do cliente "desaguam". Em uma arquitetura limpa, isso atua como o **Controlador**.
- **Responsabilidades:**
  - Definir e expor as rotas e métodos (`GET`, `POST`, `PUT`, `DELETE`).
  - Lidar diretamente com as requisições e respostas sem conter regras de negócio complexas.
  - Chamar operações diretas no banco de dados para CRUD simples (como entidades e sessão).
  - Encaminhar requisições densas de processamento cognitivo para o arquivo `tools.py` e formatar o retorno (como no uso do *StreamingResponse*).

### 5. `tools.py` (Camada de Serviços / Inteligência Artificial)
Contém o "cérebro" e a lógica externa. É onde a complexidade das integrações reside.
- **Responsabilidades:**
  - Definir os *Nodes* do LangGraph (`classify_node`, `chat_node`, `image_node`).
  - Lidar com o modelo de IA (via `langchain_ollama` e LLMs locais).
  - Gerenciar comunicações complexas por HTTP com serviços externos (como um gerador de imagens por API).
  - Compilar e exportar o grafo (`graph = builder.compile()`) para ser invocado pelo endpoint.

---

## Vantagens desta Arquitetura

1. **Testabilidade:** Módulos menores e focados permitem testar as rotas (`handlers.py`) independentemente dos algoritmos de IA (`tools.py`).
2. **Escalabilidade:** Se novos endpoints forem criados ou se novas ferramentas de LangChain precisarem ser acopladas, cada um tem seu arquivo claro, evitando que o `main.py` se torne um gargalo de desenvolvimento.
3. **Prevenção de Dependência Circular:** Ao forçar os manipuladores a importar ferramentas, ferramentas a importarem schemas, e o entrypoint importar os manipuladores, forma-se um fluxo lógico uniderecional no uso e dependências do código.
