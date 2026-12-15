from collections.abc import Callable
import os
from typing import Any

# Force CPU execution on Hugging Face ZeroGPU Spaces so PyTorch never triggers lazy CUDA init
os.environ["CUDA_VISIBLE_DEVICES"] = ""

import gradio as gr
import uvicorn
import utils.setup_nltk  # noqa: F401
from backend.main import app as fastapi_app

try:
    import spaces  # type: ignore[import-not-found]
    gpu_decorator: Callable[[Callable[..., Any]], Callable[..., Any]] = spaces.GPU
except ImportError:
    gpu_decorator = lambda fn: fn  # noqa: E731

@gpu_decorator
def warmup_gpu() -> str:
    return "ready"

with gr.Blocks(title="LLM Evaluation Platform API") as demo:
    gr.Markdown("## LLM Evaluation Platform Backend\nInteractive OpenAPI docs available at `/docs`.")
    btn = gr.Button("Check Runtime")
    out = gr.Textbox(label="Status")
    btn.click(fn=warmup_gpu, outputs=out)

app = gr.mount_gradio_app(fastapi_app, demo, path="/gradio")

if __name__ == "__main__":
    host = os.getenv("GRADIO_SERVER_NAME", "127.0.0.1")
    port = int(os.getenv("GRADIO_SERVER_PORT", "7860"))
    uvicorn.run(app, host=host, port=port)
