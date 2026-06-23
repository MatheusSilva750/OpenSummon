import os
import uuid
import httpx
import json
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

app = FastAPI(title="Oráculo das Entidades API")

# Enable CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB Connection
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongodb:27017")
client = AsyncIOMotorClient(MONGO_URI)
db = client["gemma_chat_db"]
sessions_collection = db["sessions"]
entities_collection = db["entities"]

# Pydantic Schemas
class Message(BaseModel):
    role: str
    content: str
    timestamp: Optional[str] = None

class Settings(BaseModel):
    userRole: str  # "mago" or "iniciado"

class SessionState(BaseModel):
    messages: List[Message]
    settings: Settings
    activeEntityId: Optional[str] = None

class EntityBase(BaseModel):
    name: str
    archetype: str
    contract: str

class EntityCreate(EntityBase):
    pass

class EntityResponse(EntityBase):
    id: str

# Helper to read initial personality contract
def read_initial_personality_contract() -> str:
    filepath = "/app/personality.md" if os.path.exists("/app/personality.md") else "personality.md"
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return f.read()
    except Exception:
        return "Você é uma entidade mística que auxilia o mortal."

@app.on_event("startup")
async def startup_event():
    """Seed the initial entity if none exists"""
    count = await entities_collection.count_documents({})
    if count == 0:
        initial_contract = read_initial_personality_contract()
        initial_entity = {
            "_id": str(uuid.uuid4()),
            "name": "Sylphira",
            "archetype": "Fada do Vento Estelar",
            "contract": initial_contract
        }
        await entities_collection.insert_one(initial_entity)
        print("Semente original (Sylphira) plantada no Grimório.")

# Entidades (Grimório) Endpoints
@app.get("/api/entities", response_model=List[EntityResponse])
async def get_entities():
    """Lista todas as entidades conhecidas (O Panteão)"""
    cursor = entities_collection.find()
    entities = await cursor.to_list(length=100)
    return [{"id": str(e["_id"]), "name": e["name"], "archetype": e["archetype"], "contract": e["contract"]} for e in entities]

@app.post("/api/entities", response_model=EntityResponse)
async def create_entity(entity: EntityCreate):
    """Conjura uma nova entidade no Panteão"""
    new_id = str(uuid.uuid4())
    entity_dict = entity.model_dump()
    entity_dict["_id"] = new_id
    await entities_collection.insert_one(entity_dict)
    return {"id": new_id, **entity.model_dump()}

@app.put("/api/entities/{entity_id}", response_model=EntityResponse)
async def update_entity(entity_id: str, entity: EntityCreate):
    """Reescreve as runas de uma entidade"""
    result = await entities_collection.update_one({"_id": entity_id}, {"$set": entity.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Entidade não encontrada no Vazio.")
    return {"id": entity_id, **entity.model_dump()}

@app.delete("/api/entities/{entity_id}")
async def banish_entity(entity_id: str):
    """Bane a entidade para o Éter"""
    result = await entities_collection.delete_one({"_id": entity_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entidade não encontrada para banimento.")
    return {"status": "success", "message": "Entidade banida."}

@app.get("/api/session")
async def get_session():
    """Fetches the unique active session from MongoDB"""
    try:
        session = await sessions_collection.find_one({"_id": "active_session"})
        if session:
            session.pop("_id", None)
            # Ensure activeEntityId is present, if not pick the first one
            if "activeEntityId" not in session or not session["activeEntityId"]:
                first_entity = await entities_collection.find_one()
                if first_entity:
                    session["activeEntityId"] = str(first_entity["_id"])
            return session
        else:
            first_entity = await entities_collection.find_one()
            default_entity_id = str(first_entity["_id"]) if first_entity else None
            return {
                "messages": [
                    {
                        "role": "assistant",
                        "content": "*As névoas do Triângulo se abrem...* O ritual se inicia. O que desejas saber, mortal?",
                        "timestamp": ""
                    }
                ],
                "settings": {
                    "userRole": "iniciado"
                },
                "activeEntityId": default_entity_id
            }
    except Exception as e:
        print(f"MongoDB connection error: {e}")
        return {
            "error": "Erro ao conectar ao Tomo de Cristal.",
            "messages": [{"role": "assistant", "content": "*Os espelhos estalam* O Tomo de Cristal está inacessível!"}],
            "settings": {
                "userRole": "iniciado"
            },
            "activeEntityId": None
        }

@app.post("/api/session")
async def save_session(state: SessionState):
    """Saves the entire active session (messages + settings + activeEntity) into a single MongoDB document"""
    try:
        state_dict = state.model_dump()
        await sessions_collection.update_one(
            {"_id": "active_session"},
            {"$set": state_dict},
            upsert=True
        )
        return {"status": "success", "message": "Sessão selada no Tomo de Cristal!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao selar sessão: {str(e)}")

@app.post("/api/chat")
async def chat(state: SessionState):
    """Generates a chat completion using the active entity's contract"""
    entity = await entities_collection.find_one({"_id": state.activeEntityId})
    if not entity:
        return StreamingResponse(iter(['{"error": "Nenhuma entidade invocada no Triângulo!"}\n']), media_type="application/x-ndjson")
    
    system_prompt = entity["contract"]
    
    # Inject active user role into system prompt for context
    user_role_context = f"\n\nContexto Atual: O mortal que lhe conjurou possui o grau de '{state.settings.userRole}'. Ajuste seu tom conforme sua natureza e este grau."
    full_system_prompt = system_prompt + user_role_context

    messages = state.messages
    model_name = "gemma2:2b"
    ollama_url = "http://ollama:11434"

    try:
        llm = ChatOllama(model=model_name, base_url=ollama_url)
        
        # Controlando o prompt com LangChain - Diretriz Magnética
        system_directive = """
        [DIRETRIZ MAGNÉTICA]: Se a resposta exigir sabedoria ou explicação, forneça uma resposta EXTREMAMENTE LONGA e detalhada. Não resuma. Explore todos os detalhes do seu arquétipo.
        [LIMGUAGEM]: Responda em português, sempre, a não ser que seja solicitado o contrário.
        """
        lc_messages = [SystemMessage(content=full_system_prompt + system_directive)]
        
        for msg in messages:
            if msg.role == "user":
                lc_messages.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                lc_messages.append(AIMessage(content=msg.content))

        async def stream_generator():
            try:
                async for chunk in llm.astream(lc_messages):
                    yield json.dumps({"message": {"content": chunk.content}}) + "\n"
            except Exception as e:
                yield json.dumps({"error": f"Erro na trama do LangChain: {str(e)}"}) + "\n"

        return StreamingResponse(stream_generator(), media_type="application/x-ndjson")

    except Exception as e:
        return StreamingResponse(iter([f'{{"error": "Um feitiço corrompido: {str(e)}"}}\n']), media_type="application/x-ndjson")

@app.post("/api/pull-model")
async def pull_model():
    """Streams the model pulling progress from Ollama to the frontend"""
    ollama_url = "http://ollama:11434"
    model_name = "gemma2:2b"

    async def generate():
        async with httpx.AsyncClient(timeout=None) as client:
            try:
                async with client.stream("POST", f"{ollama_url}/api/pull", json={"name": model_name}) as response:
                    async for chunk in response.aiter_text():
                        yield chunk
            except Exception as e:
                yield f'{{"status": "error", "message": "Falha na evocação do plano astral: {str(e)}"}}\n'

    return StreamingResponse(generate(), media_type="application/x-ndjson")
