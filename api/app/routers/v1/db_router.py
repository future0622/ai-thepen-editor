import logging
from typing import Any
from collections import defaultdict

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.infrastructure.dynamodb import DynamoDBOperator

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setLevel(logging.INFO)
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
handler.setFormatter(formatter)
logger.addHandler(handler)

router = APIRouter(
    prefix="/v1/db",
    tags=["db"],
    responses={404: {"description": "Not found"}},
)

user_db = DynamoDBOperator(table_name="userDB")
group_db = DynamoDBOperator(table_name="groupDB")
model_db = DynamoDBOperator(table_name="modelDB")


class DBRouterRequestBody(BaseModel):
    user_id: str = Field(description="ユーザーを表す識別子 (個人のメールアドレス等)", examples=["example@thepen.co.jp"])


class MLModelParams(BaseModel):
    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_id: str = Field(description="モデルのID", examples=["newmadoka"])
    display_name: str = Field(description="フロント画面で表示するモデル名", examples=["新円LoRA"])
    file_name: str = Field(description="S3 に格納されているモデル名", examples=["newmadoka_v3.1.safetensors"])
    params: dict[str, Any] | None = Field(description="モデルのパラメータ")


class MLModelParamsPerType(BaseModel):
    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_params: list[MLModelParams] = Field(description="タイプに合致するモデルパラメータのリスト")


class DBRouterResponseBodySuccessful(BaseModel):
    available_models: list[MLModelParamsPerType] = Field(default_factory=list)


class DBRouterResponseBodyFail(BaseModel):
    error_message: str = Field(description="エラーメッセージ")
    error_cause: str = Field(description="エラーの原因")


@router.get(
    path="/fetch_available_models/{user_id}",
    responses={
        200: {"model": DBRouterResponseBodySuccessful, "description": "Successful Response"},
        500: {"model": DBRouterResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def fetch_available_models(user_id: str) -> DBRouterResponseBodySuccessful:
    logger.info(user_id)

    response = DBRouterResponseBodySuccessful()

    # (1) extract team_name from user_id
    try:
        user_group = user_db.read(key={"user_id": user_id})
        if user_group and "team_name" in user_group:
            team_name = user_group["team_name"]
        else:
            team_name = "other"
            logger.error("cannot extract team_name from user_id")
    except Exception as e:
        team_name = "other"
        logger.error(repr(e))

    # (2) extract target_models from team_name
    try:
        group_models = group_db.read(key={"team_name": team_name})
        if group_models and "target_models" in group_models:
            target_models = group_models["target_models"]
        else:
            logger.error("cannot extract model_ids from team_name")
            return response
    except Exception as e:
        logger.error(repr(e))
        detail = DBRouterResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)

    # (3) extract model_params from list of model_ids
    try:
        model_params = model_db.reads(keys=target_models)
    except Exception as e:
        logger.error(repr(e))
        detail = DBRouterResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)

    # extract model parameters
    model_params_per_type = defaultdict(list)
    for model_param in model_params:
        model_params_per_type[model_param["model_type"]].append(MLModelParams(**model_param))

    response.available_models = [
        MLModelParamsPerType(model_type=model_type, model_params=model_params)
        for model_type, model_params in model_params_per_type.items()
    ]

    return response
