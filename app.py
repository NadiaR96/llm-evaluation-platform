import gradio as gr
from backend.main import app as fastapi_app
from gradio.routes import mount_gradio_app

with gr.Blocks(title="LLM Evaluation Platform API") as demo:
    gr.Markdown("## LLM Evaluation Platform Backend\nInteractive OpenAPI docs available at `/docs`.")
    
app = mount_gradio_app(fastapi_app, demo, path="/gradio")

if __name__ == "__main__":
    demo.launch(server_name="0.0.0.0", server_port=7860)