from fastapi import APIRouter
from backend.models.registry import ModelConfig, list_models, register_model, delete_model
from fastapi import HTTPException

router = APIRouter()

@router.get("", response_model=list[ModelConfig])
def get_registered_models():
    return list_models()

@router.post("", response_model=ModelConfig)
def add_model(config: ModelConfig):
    return register_model(config)
@router.delete("/{alias:path}")
def remove_model(alias: str):
    try:
        removed = delete_model(alias)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    if not removed:
        raise HTTPException(status_code=404, detail=f"Model '{alias}' not found.")
    return {"status": "deleted", "alias": alias}