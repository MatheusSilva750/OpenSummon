import os
from motor.motor_asyncio import AsyncIOMotorClient

# MongoDB Connection
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongodb:27017")
client = AsyncIOMotorClient(MONGO_URI)
db = client["gemma_chat_db"]
sessions_collection = db["sessions"]
entities_collection = db["entities"]

def read_initial_personality_contract() -> str:
    filepath = "/app/personality.md" if os.path.exists("/app/personality.md") else "personality.md"
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            return f.read()
    except Exception:
        return "Você é uma entidade mística que auxilia o mortal."
