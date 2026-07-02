import json
import httpx
from fastapi import APIRouter, BackgroundTasks

router = APIRouter(prefix="/pull-model", tags=["Model Pull"])

# Estado global do pull do modelo gemma
pull_state = {
    "status": "idle",       # idle, pulling, completed, error
    "completed": 0,
    "total": 0,
    "message": ""
}

async def background_pull_model():
    global pull_state
    ollama_url = "http://ollama:11434"
    model_name = "gemma2:2b"
    
    pull_state["status"] = "pulling"
    pull_state["completed"] = 0
    pull_state["total"] = 100
    pull_state["message"] = "Iniciando evocação..."

    async with httpx.AsyncClient(timeout=None) as client:
        try:
            buffer = ""
            async with client.stream("POST", f"{ollama_url}/api/pull", json={"name": model_name}) as response:
                if response.status_code != 200:
                    pull_state["status"] = "error"
                    pull_state["message"] = f"Erro do Ollama: HTTP {response.status_code}"
                    return

                async for chunk in response.aiter_text():
                    buffer += chunk
                    while "\n" in buffer:
                        line, buffer = buffer.split("\n", 1)
                        if not line.strip():
                            continue
                        try:
                            data = json.loads(line)
                            status = data.get("status", "")
                            completed = data.get("completed", 0)
                            total = data.get("total", 0)
                            
                            # Se for sucesso, o Ollama terminou
                            if status == "success":
                                pull_state["status"] = "completed"
                                pull_state["completed"] = 100
                                pull_state["total"] = 100
                                pull_state["message"] = "Manifestação Concluída!"
                                return
                            
                            pull_state["status"] = "pulling"
                            pull_state["completed"] = completed
                            pull_state["total"] = total
                            pull_state["message"] = status
                        except Exception:
                            pass
            
            # Se o loop terminar sem retornar mas sem erro, garante conclusão
            pull_state["status"] = "completed"
            pull_state["completed"] = 100
            pull_state["total"] = 100
            pull_state["message"] = "Manifestação Concluída!"
            
        except Exception as e:
            pull_state["status"] = "error"
            pull_state["message"] = f"Falha na evocação do plano astral: {str(e)}"

@router.post("")
async def pull_model(background_tasks: BackgroundTasks):
    """Triggers the model pulling progress from Ollama in the background"""
    global pull_state
    if pull_state["status"] == "pulling":
        return {"status": "pulling", "message": "Evocação já está em andamento no plano astral."}
    
    background_tasks.add_task(background_pull_model)
    return {"status": "initiated", "message": "Portal aberto. Evocação iniciada em segundo plano."}

@router.get("/status")
async def get_pull_model_status():
    """Returns the current status of the model pulling process"""
    global pull_state
    return pull_state
