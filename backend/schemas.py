from pydantic import BaseModel
from typing import List, Optional, Sequence, TypedDict
# pyrefly: ignore [missing-import]
from langchain_core.messages import BaseMessage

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

# LangGraph Setup
class AgentState(TypedDict):
    messages: Sequence[BaseMessage]
    intent: str
    system_prompt: str
    image_b64: str
    error: str
