import json
from pathlib import Path
from pydantic import BaseModel, Field

REGISTRY_PATH = Path("data/models_registry.json")

class ModelConfig(BaseModel):
    alias: str
    model_id: str
    cost_per_1k_tokens: float = Field(default=0.01, ge=0.0)

DEFAULT_MODELS: dict[str, ModelConfig] = {
    "small": ModelConfig(
        alias="small",
        model_id="HuggingFaceTB/SmolLM2-135M-Instruct",
        cost_per_1k_tokens=0.002,
    ),
    "default": ModelConfig(
        alias="default",
        model_id="HuggingFaceTB/SmolLM2-360M-Instruct",
        cost_per_1k_tokens=0.005,
    ),
    "quality": ModelConfig(
        alias="quality",
        model_id="Qwen/Qwen2.5-0.5B-Instruct",
        cost_per_1k_tokens=0.010,
    ),
}

def _load_registry() -> dict[str, ModelConfig]:
    registry = dict(DEFAULT_MODELS)
    if REGISTRY_PATH.exists():
        raw = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        for alias, cfg in raw.items():
            registry[alias] = ModelConfig(**cfg)
    return registry

def list_models() -> list[ModelConfig]:
    return list(_load_registry().values())

def get_model_config(name: str) -> ModelConfig:
    registry = _load_registry()
    if name in registry:
        return registry[name]
    # Allow passing a raw Hugging Face model ID directly even if not pre-registered
    return ModelConfig(alias=name, model_id=name, cost_per_1k_tokens=0.01)

def get_model(name: str) -> str:
    return get_model_config(name).model_id

def register_model(config: ModelConfig) -> ModelConfig:
    REGISTRY_PATH.parent.mkdir(parents=True, exist_ok=True)
    registry = _load_registry()
    registry[config.alias] = config
    REGISTRY_PATH.write_text(
        json.dumps({k: v.model_dump() for k, v in registry.items()}, indent=2),
        encoding="utf-8",
    )
    return config

def delete_model(alias: str) -> bool:
    if alias in DEFAULT_MODELS:
        raise ValueError(f"Built-in default model '{alias}' cannot be deleted.")
    if not REGISTRY_PATH.exists():
        return False

    raw = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    if alias not in raw:
        return False

    del raw[alias]
    REGISTRY_PATH.write_text(json.dumps(raw, indent=2), encoding="utf-8")
    return True