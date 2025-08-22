from typing import Any

from pydantic import BaseModel, Field

from app.types.custom_enum import JobType, JobStatus


class ModelDBSchema(BaseModel):
    model_config = {"protected_namespaces": ()}

    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_id: str = Field(description="モデルのID", examples=["newmadoka"])
    display_name: str = Field(description="フロント画面で表示するモデル名", examples=["新円LoRA"])
    file_name: str = Field(description="S3 に格納されているモデル名", examples=["newmadoka_v3.1.safetensors"])
    params: dict[str, Any] | None = Field(description="モデルのパラメータ")


class JobOrderDBSchema(BaseModel):
    job_order_id: str = Field(description="ジョブごとにユニークに設定される ID")
    job_type: JobType | None = Field(description="ジョブの種類", default=None)
    status: JobStatus | None = Field(description="ジョブの状態", default=None)
    message: str | None = Field(description="ジョブに対するメッセージ (失敗理由なども含む)", default=None)
    execute_user_id: str | None = Field(description="ジョブを発火したユーザーID", default=None)
    created_at: str | None = Field(description="job_order_id が登録された日時", default=None)
    updated_at: str | None = Field(description="値が更新された日時", default=None)
    details: dict[str, Any] | None = Field(description="詳細情報", default=None)


class JobOrder(BaseModel):
    job_order_id: str = Field(description="ジョブごとにユニークに設定される ID")
    job_type: JobType | None = Field(description="ジョブの種類", default=None)


class UserJobOrderDBSchema(BaseModel):
    user_id: str = Field(description="ユーザーを表す識別子 (メールアドレス)")
    jobs: list[JobOrder] = Field(description="ジョブ一覧", default_factory=list)
