import logging
import os
import shutil
import uuid
from datetime import datetime
from typing import Annotated
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import APIRouter, HTTPException
from fastapi import (BackgroundTasks, File, Form, UploadFile, Security)
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field

from app.infrastructure.dynamodb import DynamoDBOperator
from app.middlewares.authentication import VerifyToken
from app.services.lora_training_service import LoRATrainingService
from app.types.const import TMP_FOLDER_PREFIX
from app.types.custom_enum import JobStatus, JobType
from app.types.db_schemas import JobOrderDBSchema, UserJobOrderDBSchema, JobOrder

ENV_NAME = os.getenv("ENV_NAME", "dev")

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
user_job_order_db = DynamoDBOperator(table_name="userJobOrderDB", region_name="ap-northeast-1")
job_order_db = DynamoDBOperator(table_name="jobOrderDB", region_name="ap-northeast-1")

# instances
lora_training_service = LoRATrainingService()

router = APIRouter(
    prefix="/v1/job",
    tags=["job"],
    responses={404: {"description": "Not found"}},
)


# response schemas
class MessageResponse(BaseModel):
    message: str = Field(description="メッセージ")


class JobStatusResponse(BaseModel):
    jobs: list[JobOrderDBSchema] = Field(description="job order のリスト", default_factory=list)


# functions
async def create_tmp_folder() -> str:
    tmp_folder_id = str(uuid.uuid4())
    tmp_folder_path = f"{TMP_FOLDER_PREFIX}_{tmp_folder_id}"
    # create tmp folder
    os.makedirs(tmp_folder_path)
    return tmp_folder_path


async def rm_tmp_folder(folder: str):
    shutil.rmtree(folder, ignore_errors=True)


async def register_new_job(job_type: JobType, user_id: str, details: dict[str, Any] | None = None) -> str:
    """Register new job to DB

    Args:
        job_type: Job type
        user_id: User ID (mail address)
        details: Details saved to DB

    Returns:
        job_order_id
    """
    # ジョブの発行
    job_order_id = uuid.uuid4().hex
    new_job_order = JobOrder(job_order_id=job_order_id, job_type=job_type)

    # access to UserJobOrderDB
    raw_user_jobs = user_job_order_db.read({"user_id": user_id})
    if raw_user_jobs:
        user_jobs = UserJobOrderDBSchema(**raw_user_jobs)
    else:
        user_jobs = UserJobOrderDBSchema(user_id=user_id)
    user_jobs.jobs.append(new_job_order)
    user_job_order_db.create(user_jobs.model_dump())

    # access to jobOrderDB
    now = datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d %H:%M:%S")
    new_job = JobOrderDBSchema(
        job_order_id=job_order_id,
        job_type=job_type,
        status=JobStatus.START,
        execute_user_id=user_id,
        created_at=now,
        updated_at=now,
        details=details,
    )
    job_order_db.create(new_job.model_dump())

    return job_order_id


@router.post(
    path="/execute/lora_training",
    responses={
        200: {"model": MessageResponse, "description": "Successful Response"},
        500: {"model": MessageResponse, "description": "Internal Server Error"},
    },
)
async def execute_lora_training(
        background_tasks: BackgroundTasks,
        auth0_user_id: str = Security(auth.verify),
        user_id: Annotated[str, Form(description="ユーザーID")] = Form(...),
        checkpoint_file_name: Annotated[str, Form(description="ベースモデルの名前")] = Form(...),
        output_name: Annotated[str, Form(description="出力ファイル名")] = Form(...),
        image_files: Annotated[list[UploadFile], File(description="学習データとなる画像への Path")] = File(...),
        caption_files: Annotated[list[UploadFile], File(description="学習データとなるテキストへの Path")] = File(...),
) -> MessageResponse:
    """
    Args:
        background_tasks: BackGroundTasks
        auth0_user_id: 認証に利用
        user_id: ユーザー ID (メールアドレス)
        checkpoint_file_name: ベースモデルの名前
        output_name: 出力ファイル名
        image_files: 学習データとなる画像への Path
        caption_files: 学習データとなるテキストへの Path
    """
    # 利用するファイルの一時保存
    tmp_folder_path = await create_tmp_folder()

    if not image_files or not caption_files:
        detail = MessageResponse(message="画像とテキストファイル両方を指定してください").model_dump()
        raise HTTPException(status_code=500, detail=detail)

    if len(image_files) != len(caption_files):
        detail = MessageResponse(message="画像とテキストファイルの数が一致しません").model_dump()
        raise HTTPException(status_code=500, detail=detail)

    image_filepaths = []
    for _image_file in image_files:
        _file_path = os.path.join(tmp_folder_path, _image_file.filename)
        with open(_file_path, "wb") as fo:
            shutil.copyfileobj(_image_file.file, fo)
        image_filepaths.append(_file_path)

    caption_filepaths = []
    for _caption_file in caption_files:
        _file_path = os.path.join(tmp_folder_path, _caption_file.filename)
        with open(_file_path, "wb") as fo:
            shutil.copyfileobj(_caption_file.file, fo)
        caption_filepaths.append(_file_path)

    try:
        job_order_id = await register_new_job(
            job_type=JobType.LORA_TRAINING,
            user_id=user_id,
            details={"output_name": output_name},
        )

        message = await lora_training_service.execute_job(
            env_name=ENV_NAME,
            job_order_id=job_order_id,
            checkpoint_file_name=checkpoint_file_name,
            image_filepaths=image_filepaths,
            caption_filepaths=caption_filepaths,
            output_name=output_name,
        )
        response = MessageResponse(message=message)
        return response

    except Exception as e:
        detail = MessageResponse(message=f"予期せぬエラーが発生しました: {e.__repr__()}").model_dump()
        raise HTTPException(status_code=500, detail=detail)

    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.get(
    path="/status/{user_id}",
    responses={
        200: {"model": JobStatusResponse, "description": "Successful Response"},
        500: {"model": MessageResponse, "description": "Internal Server Error"},
    },
)
async def job_status(user_id: str) -> JobStatusResponse:
    """
    Args:
        user_id: ユーザー ID (メールアドレス)
    """
    try:
        now = datetime.now(ZoneInfo("Asia/Tokyo"))

        # extract user jobs
        raw_user_jobs = user_job_order_db.read({"user_id": user_id})
        if not raw_user_jobs:
            detail = MessageResponse(message=f"user_id が見つかりません: {user_id}").model_dump()
            raise HTTPException(status_code=500, detail=detail)

        user_jobs = UserJobOrderDBSchema(**raw_user_jobs)

        # extract job orders
        job_orders = []
        for job in user_jobs.jobs:
            raw_job_order = job_order_db.read({"job_order_id": job.job_order_id})
            job_order = JobOrderDBSchema(**raw_job_order)

            # 作成時刻がないものは skip
            if not job_order.created_at:
                continue

            # 72 時間超えなら skip
            created_at = datetime.strptime(job_order.created_at, "%Y-%m-%d %H:%M:%S").astimezone(ZoneInfo("Asia/Tokyo"))
            if (now - created_at).seconds > 259200:
                continue

            job_orders.append(job_order)

        response = JobStatusResponse(jobs=job_orders)

        return response

    except Exception as e:
        detail = MessageResponse(message=e.__repr__()).model_dump()
        raise HTTPException(status_code=500, detail=detail)
