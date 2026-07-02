import uuid
from typing import List
from fastapi import APIRouter, HTTPException

from database import entities_collection
from schemas import EntityCreate, EntityResponse

router = APIRouter(prefix="/entities", tags=["Entities"])

@router.get("", response_model=List[EntityResponse])
async def get_entities():
    """Lista todas as entidades conhecidas (O Panteão)"""
    cursor = entities_collection.find()
    entities = await cursor.to_list(length=100)
    return [{"id": str(e["_id"]), "name": e["name"], "archetype": e["archetype"], "contract": e["contract"]} for e in entities]

@router.post("", response_model=EntityResponse)
async def create_entity(entity: EntityCreate):
    """Conjura uma nova entidade no Panteão"""
    new_id = str(uuid.uuid4())
    entity_dict = entity.model_dump()
    entity_dict["_id"] = new_id
    await entities_collection.insert_one(entity_dict)
    return {"id": new_id, **entity.model_dump()}

@router.put("/{entity_id}", response_model=EntityResponse)
async def update_entity(entity_id: str, entity: EntityCreate):
    """Reescreve as runas de uma entidade"""
    result = await entities_collection.update_one({"_id": entity_id}, {"$set": entity.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Entidade não encontrada no Vazio.")
    return {"id": entity_id, **entity.model_dump()}

@router.delete("/{entity_id}")
async def banish_entity(entity_id: str):
    """Bane a entidade para o Éter"""
    result = await entities_collection.delete_one({"_id": entity_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entidade não encontrada para banimento.")
    return {"status": "success", "message": "Entidade banida."}
