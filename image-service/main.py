import io
import torch
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from diffusers import AutoPipelineForText2Image

app = FastAPI(title="Gemma Image Generator Service")

MODEL_ID = "stabilityai/sd-turbo"
pipe = None

print("Loading Stable Diffusion Turbo model on CPU...")
try:
    pipe = AutoPipelineForText2Image.from_pretrained(MODEL_ID, torch_dtype=torch.float32)
    pipe.to("cpu")
    pipe.enable_attention_slicing()
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")

class GenerateRequest(BaseModel):
    prompt: str

@app.post("/generate")
async def generate_image(request: GenerateRequest):
    global pipe
    if pipe is None:
        raise HTTPException(status_code=500, detail="Image generation model is not loaded.")
    
    try:
        print(f"Generating image for prompt: {request.prompt}")
        # Run inference using 1 step and 0.0 guidance scale (optimized for sd-turbo)
        result = pipe(
            prompt=request.prompt,
            num_inference_steps=1,
            guidance_scale=0.0
        )
        image = result.images[0]
        
        # Save image to a bytes buffer
        img_io = io.BytesIO()
        image.save(img_io, format="PNG")
        img_io.seek(0)
        
        return StreamingResponse(img_io, media_type="image/png")
    
    except Exception as e:
        print(f"Inference error: {e}")
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "ok" if pipe is not None else "failed", "model": MODEL_ID}
