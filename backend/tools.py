import os
import httpx
import base64
from typing import Literal
from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langgraph.graph import StateGraph, END, START
from schemas import AgentState

IMAGE_GENERATOR_URL = os.getenv("IMAGE_GENERATOR_URL", "http://image-generator:8001")

async def classify_node(state: AgentState):
    llm = ChatOllama(model="gemma2:2b", base_url="http://ollama:11434")
    last_user_msg = next((m.content for m in reversed(state["messages"]) if isinstance(m, HumanMessage)), "")
    
    classifier_prompt = f"""Você é um classificador de intenção muito estrito. Analise a seguinte mensagem do usuário:
"{last_user_msg}"

O usuário está EXPLICITAMENTE pedindo para desenhar, criar ou gerar uma IMAGEM, foto ou ilustração?
Se sim, responda APENAS: "INTENCAO: IMAGEM"
Caso contrário, ou se for apenas uma conversa, saudação ou pergunta, responda APENAS: "INTENCAO: TEXTO"
Não dê explicações e não adicione mais nenhuma palavra."""
    
    response = await llm.ainvoke([HumanMessage(content=classifier_prompt)])
    intent = "image" if "INTENCAO: IMAGEM" in response.content.upper() else "chat"
    return {"intent": intent}

async def image_node(state: AgentState):
    last_user_msg = next((m.content for m in reversed(state["messages"]) if isinstance(m, HumanMessage)), "")
    system_prompt = state.get("system_prompt", "")
    
    llm = ChatOllama(model="gemma2:2b", base_url="http://ollama:11434")
    prompt_enhancer = f"""Você é um especialista em criar prompts para geradores de imagens (como Midjourney ou Stable Diffusion).
Aqui está a ficha/arquétipo do sistema que você representa:
{system_prompt}

O usuário pediu para gerar uma imagem com a seguinte descrição: "{last_user_msg}"

Com base na sua ficha e no pedido, traduza o pedido para o INGLÊS e crie um prompt detalhado e descritivo. Adicione palavras-chave para qualidade (masterpiece, highly detailed), iluminação, detalhes e o estilo visual que combine perfeitamente com sua ficha.
Sua resposta deve conter APENAS o prompt em inglês, sem aspas, sem introduções e sem explicações adicionais."""

    response = await llm.ainvoke([HumanMessage(content=prompt_enhancer)])
    enhanced_prompt = response.content.strip()

    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            res = await client.post(f"{IMAGE_GENERATOR_URL}/generate", json={"prompt": enhanced_prompt})
            if res.status_code == 200:
                b64 = base64.b64encode(res.content).decode('utf-8')
                return {"image_b64": b64}
            else:
                return {"error": f"Erro do gerador de imagem: {res.status_code}"}
        except Exception as e:
            return {"error": f"Falha na comunicação com o plano gerador: {str(e)}"}

from langchain_core.runnables import RunnableConfig

async def chat_node(state: AgentState, config: RunnableConfig):
    llm = ChatOllama(model="gemma2:2b", base_url="http://ollama:11434").with_config({"run_name": "chat_llm"})
    system_directive = """
    [DIRETRIZ MAGNÉTICA]: Se a resposta exigir sabedoria ou explicação, forneça uma resposta EXTREMAMENTE LONGA e detalhada. Não resuma. Explore todos os detalhes do seu arquétipo.
    [LIMGUAGEM]: Responda em português, sempre, a não ser que seja solicitado o contrário.
    """
    lc_messages = [SystemMessage(content=state["system_prompt"] + system_directive)] + list(state["messages"])
    response = await llm.ainvoke(lc_messages, config=config)
    return {"messages": [response]}

def route_intent(state: AgentState) -> Literal["chat_node", "image_node"]:
    if state.get("intent") == "image":
        return "image_node"
    return "chat_node"

builder = StateGraph(AgentState)
builder.add_node("classify_node", classify_node)
builder.add_node("chat_node", chat_node)
builder.add_node("image_node", image_node)
builder.add_edge(START, "classify_node")
builder.add_conditional_edges("classify_node", route_intent)
builder.add_edge("chat_node", END)
builder.add_edge("image_node", "chat_node")
graph = builder.compile()
