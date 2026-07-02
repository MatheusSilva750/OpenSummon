import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import entities_collection, read_initial_personality_contract
from routers import entities, session, chat, model

app = FastAPI(title="Oráculo das Entidades API")

# Enable CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

# Include API routers
app.include_router(entities.router, prefix="/api")
app.include_router(session.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(model.router, prefix="/api")
