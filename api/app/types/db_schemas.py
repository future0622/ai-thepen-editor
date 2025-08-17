from typing import Any

from pydantic import BaseModel, Field


class ModelDBSchema(BaseModel):
    model_config = {"protected_namespaces": ()}

    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_id: str = Field(description="モデルのID", examples=["newmadoka"])
    display_name: str = Field(description="フロント画面で表示するモデル名", examples=["新円LoRA"])
    file_name: str = Field(description="S3 に格納されているモデル名", examples=["newmadoka_v3.1.safetensors"])
    params: dict[str, Any] | None = Field(description="モデルのパラメータ")
