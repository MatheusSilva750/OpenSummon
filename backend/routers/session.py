from fastapi import APIRouter, HTTPException

from database import entities_collection, sessions_collection
from schemas import SessionState

router = APIRouter(prefix="/session", tags=["Session"])

@router.get("")
async def get_session():
    """Fetches the unique active session from MongoDB"""
    try:
        session = await sessions_collection.find_one({"_id": "active_session"})
        if session:
            session.pop("_id", None)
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

@router.post("")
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
