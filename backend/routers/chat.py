import json
import re
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from langchain_core.messages import HumanMessage, AIMessage

from database import entities_collection
from schemas import SessionState
from tools import graph

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("")
async def chat(state: SessionState):
    """Generates a chat completion using the active entity's contract via LangGraph"""
    entity = await entities_collection.find_one({"_id": state.activeEntityId})
    if not entity:
        return StreamingResponse(iter(['{"error": "Nenhuma entidade invocada no Triângulo!"}\n']), media_type="application/x-ndjson")
    
    system_prompt = entity["contract"]
    user_role_context = f"\n\nContexto Atual: O mortal que lhe conjurou possui o grau de '{state.settings.userRole}'. Ajuste seu tom conforme sua natureza e este grau."
    full_system_prompt = system_prompt + user_role_context

    lc_messages = []
    for msg in state.messages:
        # Remove markdown images with base64 data to prevent LLM context overflow
        cleaned_content = re.sub(r'!\[.*?\]\(data:image/.*?\)', '[Imagem gerada e enviada ao usuário]', msg.content)
        if msg.role == "user":
            lc_messages.append(HumanMessage(content=cleaned_content))
        elif msg.role == "assistant":
            lc_messages.append(AIMessage(content=cleaned_content))

    initial_state = {
        "messages": lc_messages,
        "system_prompt": full_system_prompt,
        "intent": "",
        "image_b64": "",
        "error": ""
    }

    async def real_stream_generator():
        try:
            async for event in graph.astream_events(initial_state, version="v2"):
                kind = event["event"]
                
                if kind == "on_chain_end" and event["name"] == "classify_node":
                    output = event["data"].get("output", {})
                    if output and output.get("intent") == "image":
                        yield json.dumps({"message": {"content": "*A névoa se condensa no espelho rúnico... conjurando sua visão...*\n\n"}}) + "\n"
                        
                elif kind == "on_chain_end" and event["name"] == "image_node":
                    output = event["data"].get("output", {})
                    if output:
                        if output.get("error"):
                            yield json.dumps({"error": output["error"]}) + "\n"
                        elif output.get("image_b64"):
                            last_user_msg = next((m.content for m in reversed(lc_messages) if isinstance(m, HumanMessage)), "Imagem")
                            markdown_img = f"![{last_user_msg}](data:image/png;base64,{output['image_b64']})\n\n"
                            yield json.dumps({"message": {"content": markdown_img}}) + "\n"

                elif kind == "on_chat_model_stream":
                    if event.get("name") == "chat_llm":
                        chunk = event["data"]["chunk"]
                        if hasattr(chunk, "content") and chunk.content:
                            yield json.dumps({"message": {"content": chunk.content}}) + "\n"
        except Exception as e:
            yield json.dumps({"error": f"Erro: {str(e)}"}) + "\n"

    return StreamingResponse(real_stream_generator(), media_type="application/x-ndjson")
