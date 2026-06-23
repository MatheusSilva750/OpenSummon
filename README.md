# OpenSummon - Sylphira Chat (Oráculo Gemma)

**OpenSummon** (Sylphira Chat) é uma aplicação web interativa de chat construída com uma temática mística/arcana. Ela atua como um portal de comunicação com **Sylphira**, um oráculo inteligente alimentado localmente pelo modelo **Gemma 2B** da Google. O sistema é totalmente conteinerizado, possuindo persistência de dados em banco de dados e comunicação assíncrona com o serviço de LLM local.

---

## 🗺️ Arquitetura do Sistema

A aplicação é dividida em quatro microsserviços conteinerizados, interconectados através de uma rede isolada do Docker/Podman:

```mermaid
graph TD
    User(["Usuário / Navegador"]) <--> |"Porta 3000 (HTTP)"| Frontend["Frontend: React + Vite"]
    Frontend <--> |"Porta 8000 (API REST)"| Backend["Backend: FastAPI"]
    Backend <--> |"Porta 27017 (Conexão Assíncrona)"| MongoDB[("MongoDB: Tomo de Cristal")]
    Backend <--> |"Porta 11434 (API Chat/Pull)"| Ollama["Ollama: Oráculo Gemma 2B"]
```

### Detalhes do Fluxo de Dados:
1. **Frontend** renderiza uma interface visual arquetípica ("Contrato de Fada", "Hierarquia Arcana" de Mago/Iniciado e logs de conversa em Markdown).
2. **Backend (FastAPI)** atua como orquestrador principal, servindo de ponte entre o banco de dados MongoDB (para gravação e recuperação do estado da conversa) e o Ollama.
3. **MongoDB** guarda a sessão ativa permanentemente.
4. **Ollama** faz a inferência local do modelo `gemma2:2b`, respondendo com streaming de texto em formato NDJSON.

---

## 🛠️ Ferramentas e Tecnologias Utilizadas

### Frontend
- **React (v18)**: Biblioteca principal para construção da interface reativa.
- **Vite**: Ferramenta de build ultra-rápida e servidor de desenvolvimento local.
- **CSS3 Puro (Vanilla CSS)**: Estilização customizada premium com ambientação escura arcanista, efeitos de vidro (glassmorphism), animação de partículas brilhantes flutuantes e adaptabilidade responsiva.
- **Zustand**: Biblioteca minimalista e veloz para gerenciamento de estado global.
- **React Markdown & Remark GFM**: Interpretador para renderizar as respostas rúnicas em Markdown, incluindo blocos de código formatados, tabelas e ênfase estilizada.
- **Lucide React**: Conjunto de ícones vetoriais modernos.

### Backend
- **Python 3.10**: Linguagem base do servidor backend.
- **FastAPI**: Framework web de alta performance para a criação de rotas assíncronas simples e eficientes.
- **Uvicorn**: Servidor web ASGI de alto desempenho para Python.
- **HTTPX**: Cliente HTTP assíncrono para streaming de requisições de chat e pull de modelos ao Ollama sem bloquear o event loop.
- **Motor (driver MongoDB)**: Cliente assíncrono para operações de leitura e gravação no MongoDB.
- **Pydantic**: Biblioteca para validação de dados e tipagem estrita de schemas de requisição.

### Banco de Dados
- **MongoDB 6.0**: Banco de dados NoSQL baseado em documentos, usado para salvar de maneira flexível o estado completo da sessão ativa (histórico de mensagens e configurações de preferência do usuário).

### Provedor de IA
- **Ollama**: Motor local para execução eficiente de Modelos de Linguagem de Grande Porte (LLMs). Utiliza o modelo `gemma2:2b` de forma embarcada e offline.

### Infraestrutura e Orquestração
- **Docker Compose / Podman**: Orquestradores de containers que sobem toda a infraestrutura com um único comando.
- **Rede Customizada (`gemma_network`)**: Rede do tipo bridge que viabiliza a comunicação direta e segura entre containers via DNS interno (ex: `mongodb:27017` e `ollama:11434`).

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
Certifique-se de possuir o **Docker** ou o **Podman** instalado e ativo no seu sistema (se estiver no Windows usando Podman, certifique-se de que a VM do WSL esteja iniciada).

### Passo a Passo

1. **Clonar o Repositório:**
   ```bash
   git clone https://github.com/MatheusSilva750/OpenSummon.git
   cd OpenSummon
   ```

2. **Subir os Containers:**
   Execute o comando de orquestração para construir as imagens e iniciar os serviços:
   ```bash
   # Utilizando Podman Compose:
   podman compose up -d

   # Ou utilizando Docker Compose tradicional:
   docker-compose up -d
   ```

3. **Verificar os Serviços:**
   - **Frontend:** Disponível em `http://localhost:3000`
   - **Backend API:** Disponível em `http://localhost:8000`
   - **Ollama API:** Disponível em `http://localhost:11434`
   - **MongoDB:** Rodando internamente na porta `27017`

4. **Baixar o Modelo de IA (Gemma 2B):**
   Na própria interface web da aplicação, clique no botão **"Conjurar Gemma 2B"** para puxar o modelo diretamente da API do Ollama e iniciar o oráculo.
