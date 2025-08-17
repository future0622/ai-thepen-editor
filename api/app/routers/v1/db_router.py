import logging
from typing import Any
from collections import defaultdict

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.infrastructure.dynamodb import DynamoDBOperator
from app.types.db_schemas import ModelDBSchema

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

user_db = DynamoDBOperator(table_name="userDB", region_name="ap-northeast-1")
group_db = DynamoDBOperator(table_name="groupDB", region_name="ap-northeast-1")
model_db = DynamoDBOperator(table_name="modelDB", region_name="ap-northeast-1")


class MLModelParamsPerType(BaseModel):
    model_config = {"protected_namespaces": ()}

    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_params: list[ModelDBSchema] = Field(description="タイプに合致するモデルパラメータのリスト")


# Requests
class UpdateRequestBody(BaseModel):
    """/v1/db/update/... の endpoint に対する Request"""
    keys: dict[str, Any] = Field(description="更新する DB の key")
    values: dict[str, Any] = Field(description="更新する DB の value")


# Responses
class FetchAvailableModelsResponseBodySuccessful(BaseModel):
    """/v1/db/fetch_available_models/... の endpoint に対する Response (HTTP Status Code = 200)"""
    available_models: list[MLModelParamsPerType] = Field(default_factory=list)


class FetchAvailableModelsResponseBodyFail(BaseModel):
    """/v1/db/fetch_available_models/... の endpoint に対する Response (HTTP Status Code = 500)"""
    error_message: str = Field(description="エラーメッセージ")
    error_cause: str = Field(description="エラーの原因")


class GetUserTeamResponseBody(BaseModel):
    """/v1/db/fetch_user_team/... の endpoint に対する Response"""
    team_name: str = Field(description="チーム名")


class UpdateResponseBody(BaseModel):
    """/v1/db/update/... の endpoint に対する Response"""
    message: str = Field(description="DB 更新に関するメッセージ")


@router.get(
    path="/fetch_available_models/{user_id}",
    responses={
        200: {"model": FetchAvailableModelsResponseBodySuccessful, "description": "Successful Response"},
        500: {"model": FetchAvailableModelsResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def fetch_available_models(user_id: str) -> FetchAvailableModelsResponseBodySuccessful:
    logger.info(user_id)

    response = FetchAvailableModelsResponseBodySuccessful()

    # (1) extract team_name from user_id
    try:
        user_group = user_db.read(key={"user_id": user_id})
        if user_group:
            team_name = user_group.get("team_name", "other")
        else:
            team_name = "other"
            logger.error(f"Cannot extract team_name: user_id={user_id}")
    except Exception as e:
        team_name = "other"
        logger.error(repr(e))

    try:
        if team_name == "admin":
            # skip: (2) extract target_models from team_name

            # (3) extract model_params from list of model_ids
            model_params = model_db.read_all()

        else:
            # (2) extract target_models from team_name
            group_models = group_db.read(key={"team_name": team_name})

            if not group_models:
                logger.error(f"Not found: team_name={team_name}")
                return response

            target_models = group_models.get("target_models")
            if not target_models:
                logger.error(f"Cannot extract target_models: team_name={team_name}")
                return response

            # (3) extract model_params from list of model_ids
            model_params = model_db.reads(keys=target_models)

    except Exception as e:
        logger.error(repr(e))
        detail = FetchAvailableModelsResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)

    # extract model parameters
    model_params_per_type = defaultdict(list)

    for model_param in model_params:
        if model_type := model_param.get("model_type"):
            model_params_per_type[model_type].append(ModelDBSchema(**model_param))

    response.available_models = [
        MLModelParamsPerType(model_type=model_type, model_params=model_params)
        for model_type, model_params in model_params_per_type.items()
    ]

    return response


@router.get(
    path="/fetch_user_team/{email}",
    responses={
        200: {"model": GetUserTeamResponseBody, "description": "Successful Response"},
        500: {"model": FetchAvailableModelsResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def get_user_team(email: str) -> GetUserTeamResponseBody:
    try:
        user_data = user_db.read(key={"user_id": email})
        if user_data and "team_name" in user_data:
            return GetUserTeamResponseBody(team_name=user_data["team_name"])
        else:
            return GetUserTeamResponseBody(team_name="other")
    except Exception as e:
        logger.error(repr(e))
        detail = FetchAvailableModelsResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)
