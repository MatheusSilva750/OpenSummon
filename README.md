# OpenSummon - Sylphira Chat (Oráculo Gemma)

**OpenSummon** (Sylphira Chat) é uma aplicação web interativa de chat construída com uma temática mística/arcana. Ela atua como um portal de comunicação com **Sylphira**, um oráculo inteligente alimentado localmente pelo modelo **Gemma 2B** da Google. O sistema é totalmente conteinerizado, possuindo persistência de dados em banco de dados e comunicação assíncrona com o serviço de LLM local.

Recentemente, tanto o Frontend quanto o Backend foram refatorados para uma arquitetura fortemente componentizada e modular, garantindo maior escalabilidade e facilidade de manutenção.

---

## 🗺️ Arquitetura do Sistema

A aplicação é dividida em quatro microsserviços conteinerizados, interconectados através de uma rede isolada do Docker/Podman:

```mermaid
graph TD
    User(["Usuário / Navegador"]) <--> |"Porta 3000 (HTTP)"| Frontend["Frontend: React + Vite (Modular)"]
    Frontend <--> |"Porta 8000 (API REST)"| Backend["Backend: FastAPI (Routers)"]
    Backend <--> |"Porta 27017 (Conexão Assíncrona)"| MongoDB[("MongoDB: Tomo de Cristal")]
    Backend <--> |"Porta 11434 (API Chat/Pull)"| Ollama["Ollama: Oráculo Gemma 2B"]
```

### Detalhes do Fluxo de Dados:
1. **Frontend** renderiza uma interface visual arquetípica ("Contrato de Fada", "Hierarquia Arcana" de Mago/Iniciado e logs de conversa em Markdown) separada em múltiplos componentes reutilizáveis.
2. **Backend (FastAPI)** atua como orquestrador principal através de rotas modulares, servindo de ponte entre o banco de dados MongoDB e o agente de IA (LangGraph/Ollama).
3. **MongoDB** guarda a sessão ativa permanentemente.
4. **Ollama** faz a inferência local do modelo `gemma2:2b`, respondendo com streaming de texto em formato NDJSON.

---

## 🛠️ Ferramentas e Tecnologias Utilizadas

### Frontend
- **React (v18)**: Biblioteca principal para construção da interface reativa.
- **Vite**: Ferramenta de build ultra-rápida e servidor de desenvolvimento local.
- **Material UI (MUI)**: Sistema base de componentes UI (Drawer, TextField, Paper).
- **Zustand**: Biblioteca minimalista e veloz para gerenciamento de estado global.
- **React Markdown & Remark GFM**: Interpretador para renderizar as respostas rúnicas em Markdown, incluindo imagens base64.

### Backend
- **Python 3.10** & **FastAPI**: Backend assíncrono de alto desempenho dividido em sub-rotas (`routers/`).
- **HTTPX & LangGraph**: Orquestração do agente de IA com múltiplos nós (classificação, chat, geração de imagens) em formato de streaming.
- **Motor (driver MongoDB)**: Cliente assíncrono para operações de leitura e gravação no MongoDB.

### Provedor de IA
- **Ollama**: Motor local para execução do LLM `gemma2:2b`.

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
   docker-compose up -d
   ```

3. **Verificar os Serviços:**
   - **Frontend:** Disponível em `http://localhost:3000`
   - **Backend API:** Disponível em `http://localhost:8000`
   - **Ollama API:** Disponível em `http://localhost:11434`
   - **MongoDB:** Rodando internamente na porta `27017`

4. **Baixar o Modelo de IA (Gemma 2B):**
   Na interface web da aplicação, abra o "Grimório Oculto" à esquerda e clique em **"Evocar Modelo (Gemma 2B)"** para puxar o modelo diretamente da API do Ollama.
