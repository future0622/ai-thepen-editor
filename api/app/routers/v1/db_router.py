import logging
import uuid
from collections import defaultdict
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import APIRouter, HTTPException, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field

from app.infrastructure.dynamodb import DynamoDBOperator
from app.middlewares.authentication import VerifyToken
from app.types.custom_enum import JobStatus
from app.types.db_schemas import ModelDBSchema, JobOrderDBSchema

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setLevel(logging.INFO)
formatter = logging.Formatter("%(asctime)s - %(name)s - %(levelname)s - %(message)s")
handler.setFormatter(formatter)
logger.addHandler(handler)

# Authorization
auth = VerifyToken()
token_auth_scheme = HTTPBearer()

# DB
user_db = DynamoDBOperator(table_name="userDB", region_name="ap-northeast-1")
group_db = DynamoDBOperator(table_name="groupDB", region_name="ap-northeast-1")
model_db = DynamoDBOperator(table_name="modelDB", region_name="ap-northeast-1")
job_order_db = DynamoDBOperator(table_name="jobOrderDB", region_name="ap-northeast-1")
tag_db = DynamoDBOperator(table_name="tagDB", region_name="ap-northeast-1")
logging_db = DynamoDBOperator(table_name="loggingDB", region_name="ap-northeast-1")

router = APIRouter(
    prefix="/v1/db",
    tags=["db"],
    responses={404: {"description": "Not found"}},
)


class MLModelParamsPerType(BaseModel):
    model_config = {"protected_namespaces": ()}

    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_params: list[ModelDBSchema] = Field(description="タイプに合致するモデルパラメータのリスト")


# Requests
class UpdateRequestBody(BaseModel):
    """/v1/db/update/... の endpoint に対する Request"""

    keys: dict[str, Any] = Field(description="更新する DB の key")
    values: dict[str, Any] = Field(description="更新する DB の value")


class FetchTagRequestBody(BaseModel):
    """/v1/db/fetch_tag の endpoint に対する Request"""

    tags: list[str] = Field(description="英語のタグリスト", default_factory=list)
    character: str | None = Field(description="対象のキャラクター名(モデル名)", default=None)


class LoggingRequestBody(BaseModel):
    """/v1/db/logging の endpoint に対する Request"""
    api_name: str | None = Field(description="操作した API の名称", default=None)
    custom_log: str | None = Field(description="JSON 形式のカスタムログ", default=None)


# Responses
class ResponseBodyFail(BaseModel):
    """エラー時の Response"""

    error_message: str = Field(description="エラーメッセージ")
    error_cause: str = Field(description="エラーの原因")


class FetchAvailableModelsResponseBodySuccessful(BaseModel):
    """/v1/db/fetch_available_models/... の endpoint に対する Response (HTTP Status Code = 200)"""

    available_models: list[MLModelParamsPerType] = Field(default_factory=list)


class GetUserTeamResponseBody(BaseModel):
    """/v1/db/fetch_user_team/... の endpoint に対する Response"""

    team_name: str = Field(description="チーム名")


class UpdateResponseBody(BaseModel):
    """/v1/db/update/... の endpoint に対する Response"""

    message: str = Field(description="DB 更新に関するメッセージ")


class FetchTagResponseBody(BaseModel):
    """/v1/db/fetch_tag の endpoint に対する Response"""

    tags: list[str] = Field(description="表示するタグリスト。入力と同じ順番で返す", default_factory=list)


class LoggingResponseBody(BaseModel):
    """/v1/db/logging の endpoint に対する Response"""

    message: str = Field(description="ロギングの処理結果")


# DB Schema
class LoggingDBSchema(BaseModel):
    logging_id: str = Field(
        description="ログ識別用のランダムでユニークな ID",
        default_factory=uuid.uuid4().hex
    )
    datetime: str = Field(
        description="発火時刻 (yyyy-mm-dd HH:MM:SS)",
        default_factory=datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d %H:%M:%S"),
    )
    user_id: str | None = Field(
        description="操作したユーザーID (通常は個人のメールアドレスが用いられる)",
        default=None,
    )
    api_name: str | None = Field(
        description="操作した API の名称",
        default=None,
    )
    custom_log: str | None = Field(
        description="JSON 形式のカスタムログ",
        default=None,
    )


@router.get(
    path="/fetch_available_models/{user_id}",
    responses={
        200: {
            "model": FetchAvailableModelsResponseBodySuccessful,
            "description": "Successful Response",
        },
        500: {"model": ResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def fetch_available_models(
    user_id: str,
) -> FetchAvailableModelsResponseBodySuccessful:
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
        detail = ResponseBodyFail(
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
        500: {"model": ResponseBodyFail, "description": "Internal Server Error"},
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
        detail = ResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)


@router.post(
    path="/update/{db_name}",
    responses={
        200: {"model": UpdateResponseBody, "description": "Successful Response"},
        400: {"model": UpdateResponseBody, "description": "Bad Request"},
        500: {"model": UpdateResponseBody, "description": "Internal Server Error"},
    },
)
async def update_db(
    db_name: str,
    request_body: UpdateRequestBody,
    api_key: str = Security(auth.verifyAPI),
) -> UpdateResponseBody:
    """
    Args:
        db_name:      Target database name specified as a request parameter
        request_body: POST request body
        api_key:      Authorization
    """
    if db_name == "jobOrderDB":
        # validation
        job_order_id = request_body.keys.get("job_order_id")
        if not job_order_id:
            detail = UpdateResponseBody(message="job_order_id が指定されていません").model_dump()
            raise HTTPException(status_code=400, detail=detail)

        status = request_body.values.get("status")
        if not status:
            detail = UpdateResponseBody(message="status が指定されていません").model_dump()
            raise HTTPException(status_code=400, detail=detail)
        try:
            status = JobStatus(status)
        except ValueError:
            detail = UpdateResponseBody(message=f"status が不正です: {status}").model_dump()
            raise HTTPException(status_code=400, detail=detail)

        # read values
        current_values = job_order_db.read({"job_order_id": job_order_id})
        if not current_values:
            detail = UpdateResponseBody(message="指定の job_order_id が登録されていません").model_dump()
            raise HTTPException(status_code=500, detail=detail)

        # update
        db_schema = JobOrderDBSchema(**current_values)
        db_schema.status = status
        db_schema.updated_at = datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d %H:%M:%S")
        if not db_schema.details:
            db_schema.details = {}
        details = request_body.values.get("details", {})
        if details is not None and isinstance(details, dict):
            db_schema.details["output_path"] = details.get("output_path")
        job_order_db.create(db_schema.model_dump())

        response = UpdateResponseBody(message="DB の更新に成功しました")
    else:
        detail = UpdateResponseBody(message=f"指定の DB が存在しません: {db_name}").model_dump()
        raise HTTPException(status_code=500, detail=detail)

    return response


@router.post(
    path="/fetch_tag",
    responses={
        200: {"model": FetchTagResponseBody, "description": "Successful Response"},
        400: {"model": ResponseBodyFail, "description": "Bad Request"},
        500: {"model": ResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def fetch_tag(
    request_body: FetchTagRequestBody,
    auth0_user_id: str = Security(auth.verify),
) -> FetchTagResponseBody:
    """
    Args:
        request_body: POST request body
        auth0_user_id: 認証に利用
    """

    try:
        if not request_body.tags:
            return FetchTagResponseBody()

        character = request_body.character or "*"

        tags = []
        for tag in request_body.tags:
            # 指定キャラクタで取得
            item = tag_db.read({"tag_name_en": tag, "character": character})
            if item:
                tags.append(item.get("tag_name_ja"))
                continue
            # キャラ指定なしで取得
            item = tag_db.read({"tag_name_en": tag, "character": "*"})
            if item:
                tags.append(item.get("tag_name_ja"))
                continue
            # タグが見つからない場合はそのままタグを入れる
            tags.append(tag)

        response = FetchTagResponseBody(tags=tags)

    except Exception as e:
        logger.error(repr(e))
        detail = ResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)

    return response


@router.post(
    path="/logging",
    responses={
        200: {"model": LoggingResponseBody, "description": "Successful Response"},
        400: {"model": ResponseBodyFail, "description": "Bad Request"},
        500: {"model": ResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def logging_to_db(
        request_body: LoggingRequestBody,
        auth0_user_id: str = Security(auth.verify),
) -> LoggingResponseBody:
    """
    Args:
        request_body: POST request body
        auth0_user_id: 認証に利用
    """

    try:
        logging_schema = LoggingDBSchema(
            user_id=auth0_user_id,
            api_name=request_body.api_name,
            custom_log=request_body.custom_log,
        )
        logging_db.create(logging_schema.model_dump())
        response = LoggingResponseBody(message="ロギングに成功しました")

    except Exception as e:
        logger.error(repr(e))
        detail = ResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)

    return response
