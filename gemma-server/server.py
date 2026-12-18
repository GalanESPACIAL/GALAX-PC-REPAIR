"""Servidor local compatible con OpenAI para Gemma 4 E4B-it.

La Edge Function `ai-chat` de Supabase espera una URL HTTP que devuelva
`choices[0].message.content`, así que este servidor expone exactamente eso.

Uso:
  python server.py --model "D:\\My_AI\\Modelos_AI\\gemma-4-E4B-it" --port 8001

Requisitos:
  - transformers 5.5+ (soporte Gemma 4), torch, fastapi, uvicorn, accelerate
  - RAM/VRAM suficiente para el modelo (15,25 GB en bf16 + overhead)

Nota honesta: en una PC con 16 GB de RAM y sin GPU CUDA puede no cargar o
ser extremadamente lento. En ese caso usa una máquina más potente o un
proveedor de inferencia externo y apunta GEMMA_API_URL allí.
"""
import argparse
import time
import uuid

import torch
import uvicorn
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Gemma local (OpenAI-compatible)")

MODEL = None
PROCESSOR = None
MODEL_PATH = ""
MAX_NEW_TOKENS = 512


class ChatRequest(BaseModel):
    model: str | None = None
    messages: list[dict] = []
    temperature: float | None = None
    max_tokens: int | None = None


def load(path: str):
    global MODEL, PROCESSOR, MODEL_PATH
    from transformers import AutoProcessor

    dtype = torch.bfloat16 if torch.cuda.is_available() else torch.bfloat16
    kwargs = {"torch_dtype": dtype, "trust_remote_code": True}
    if torch.cuda.is_available():
        kwargs["device_map"] = "auto"

    # Gemma 4 es multimodal; probamos la clase multimodal y caemos a texto.
    try:
        from transformers import AutoModelForImageTextToText

        MODEL = AutoModelForImageTextToText.from_pretrained(path, **kwargs)
    except Exception:
        from transformers import AutoModelForCausalLM

        MODEL = AutoModelForCausalLM.from_pretrained(path, **kwargs)
    if not torch.cuda.is_available():
        MODEL = MODEL.to("cpu")
    MODEL.eval()
    PROCESSOR = AutoProcessor.from_pretrained(path, trust_remote_code=True)
    MODEL_PATH = path


@app.get("/health")
def health():
    return {"ok": MODEL is not None, "model": MODEL_PATH, "cuda": torch.cuda.is_available()}


@app.post("/v1/chat/completions")
def chat(req: ChatRequest):
    if MODEL is None:
        return {"error": "model_not_loaded"}
    messages = req.messages or [{"role": "user", "content": "Hola"}]
    prompt = PROCESSOR.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    inputs = PROCESSOR(text=prompt, return_tensors="pt").to(MODEL.device)
    limit = int(req.max_tokens or MAX_NEW_TOKENS)
    with torch.no_grad():
        out = MODEL.generate(
            **inputs,
            max_new_tokens=limit,
            do_sample=(req.temperature or 0) > 0,
            temperature=max(0.01, float(req.temperature or 0.2)),
            pad_token_id=PROCESSOR.tokenizer.pad_token_id,
        )
    new_tokens = out[0][inputs["input_ids"].shape[-1]:]
    reply = PROCESSOR.tokenizer.decode(new_tokens, skip_special_tokens=True).strip()
    return {
        "id": "chatcmpl-" + uuid.uuid4().hex[:12],
        "object": "chat.completion",
        "created": int(time.time()),
        "model": req.model or MODEL_PATH,
        "choices": [{"index": 0, "message": {"role": "assistant", "content": reply}, "finish_reason": "stop"}],
        "usage": {"prompt_tokens": int(inputs["input_ids"].shape[-1]), "completion_tokens": int(new_tokens.shape[-1]), "total_tokens": int(inputs["input_ids"].shape[-1] + new_tokens.shape[-1])},
    }


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default=r"D:\My_AI\Modelos_AI\gemma-4-E4B-it")
    ap.add_argument("--port", type=int, default=8001)
    ap.add_argument("--max-new-tokens", type=int, default=512)
    args = ap.parse_args()
    MAX_NEW_TOKENS = args.max_new_tokens
    load(args.model)
    uvicorn.run(app, host="0.0.0.0", port=args.port)
