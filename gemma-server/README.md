# Servidor local de Gemma 4 para Airi

Este servidor expone el modelo `gemma-4-E4B-it` con el formato que espera la
Edge Function `ai-chat` de Supabase (`choices[0].message.content`).

## Requisitos reales
- Modelo: 15,25 GB en bf16 + overhead de inferencia → idealmente GPU con ≥ 20 GB
  de VRAM o CPU con ≥ 32 GB de RAM.
- `transformers` 5.5+ (soporte Gemma 4), `torch`, `fastapi`, `uvicorn`.

En la PC actual (16 GB de RAM, AMD A8-6600K, GT 730) el modelo **no cabe** de
forma fiable; puede fallar por memoria o ser extremadamente lento.

## Cómo levantarlo (en una máquina capaz)
```powershell
python -m pip install -r requirements.txt
python server.py --model "D:\My_AI\Modelos_AI\gemma-4-E4B-it" --port 8001
```
Comprueba: http://localhost:8001/health

## Conectarlo a Airi
1. Expón el puerto con un túnel público (la Edge Function corre en la nube):
   ```powershell
   cloudflared tunnel --url http://localhost:8001
   ```
   Te dará una URL tipo `https://algo.trycloudflare.com`.
2. En Supabase → Project Settings → Edge Functions → Secrets configura:
   - `GEMMA_API_URL` = `https://algo.trycloudflare.com/v1/chat/completions`
   - `GEMMA_API_KEY` = una clave que tú inventes (el servidor local no la exige)
   - `GEMMA_MODEL` = `gemma-4-E4B-it`
3. Prueba en la web: Airi usará `ai-chat` automáticamente.

## Alternativa recomendada en este PC
Usar un proveedor externo compatible con OpenAI (OpenRouter, DeepInfra, Together,
Fireworks…) con un modelo Gemma. Solo hay que poner en los secretos:
- `GEMMA_API_URL` = endpoint del proveedor
- `GEMMA_API_KEY` = tu clave
- `GEMMA_MODEL` = nombre del modelo Gemma

La web y la APK no necesitan cambios.
