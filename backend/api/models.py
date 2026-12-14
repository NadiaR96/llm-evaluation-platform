import os
from fastapi import APIRouter, HTTPException
from backend.models.registry import ModelConfig, list_models, register_model, delete_model

router = APIRouter()


def _check_demo_mode() -> None:
    if os.getenv("DEMO_MODE", "false").lower() == "true":
        raise HTTPException(
            status_code=403,
            detail="Model registration and deletion are disabled in the public demo.",
        )


@router.get("", response_model=list[ModelConfig])
def get_registered_models():
    return list_models()


@router.post(
    "",
    response_model=ModelConfig,
    responses={403: {"description": "Model registration disabled in public demo mode"}},
)
def add_model(config: ModelConfig):
    _check_demo_mode()
    return register_model(config)


@router.delete(
    "/{alias:path}",
    responses={
        400: {"description": "Attempted to delete a protected built-in default model"},
        403: {"description": "Model deletion disabled in public demo mode"},
        404: {"description": "Model alias not found"},
    },
)
def remove_model(alias: str):
    _check_demo_mode()
    try:
        removed = delete_model(alias)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not removed:
        raise HTTPException(status_code=404, detail=f"Model '{alias}' not found.")
    return {"status": "deleted", "alias": alias}
