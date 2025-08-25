import logging
import uuid
import shutil
import os

from fastapi import APIRouter, HTTPException
from fastapi import BackgroundTasks, File, Form, UploadFile, Security
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field
from datetime import datetime
from zoneinfo import ZoneInfo

from app.types.const import TMP_FOLDER_PREFIX
from app.infrastructure.s3 import S3Operator
from app.middlewares.authentication import VerifyToken

ENV_NAME = os.getenv("ENV_NAME", "dev")
S3_BUCKET_NAME = f"pen-editor-process-data-{ENV_NAME}"

SPECIAL_CHARS = [
    "@",
    "*",
    "'",
    '"',
    "&",
    "$",
    "=",
    ";",
    "/",
    ":",
    "+",
    ",",
    "?",
    "%",
    "<",
    ">",
    "#",
    "[",
    "]",
    "~",
    "|",
    "^",
    "{",
    "}",
    "`",
]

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

# operator
s3_operator = S3Operator(bucket_name=S3_BUCKET_NAME)

router = APIRouter(
    prefix="/v1/storage",
    tags=["storage"],
    responses={404: {"description": "Not found"}},
)


# Responses
class UploadResponseBody(BaseModel):
    s3_paths: list[str] = Field(description="アップロードした S3 への Path リスト", default_factory=list)


class MessageResponseBody(BaseModel):
    message: str = Field(description="DB 更新に関するメッセージ")


# functions
async def create_tmp_folder() -> str:
    tmp_folder_id = str(uuid.uuid4())
    tmp_folder_path = f"{TMP_FOLDER_PREFIX}_{tmp_folder_id}"
    # create tmp folder
    os.makedirs(tmp_folder_path)
    return tmp_folder_path


async def rm_tmp_folder(folder: str):
    shutil.rmtree(folder, ignore_errors=True)


@router.post(
    path="/upload/process_data",
    responses={
        200: {"model": UploadResponseBody, "description": "Successful Response"},
        500: {"model": MessageResponseBody, "description": "Internal Server Error"},
    },
)
async def upload(
    background_tasks: BackgroundTasks,
    api_key: str = Security(auth.verify),
    user_id: str = Form(description="ユーザーID"),
    upload_files: list[UploadFile] = File(description="学習データとなる画像への Path"),
    group_name: str | None = Form(description="タイムスタンプの後につける名前", default=None),
) -> UploadResponseBody:
    """
    Args:
        background_tasks: BackGroundTasks
        api_key:      Authorization
        user_id:      User ID
        upload_files: List of upload files
        group_name:   Group name (e.g. generating, cropping)
    """
    # 利用するファイルの一時保存
    tmp_folder_path = await create_tmp_folder()

    normalized_user_id = user_id
    for special_char in SPECIAL_CHARS:
        normalized_user_id = normalized_user_id.replace(special_char, "_")

    try:
        now = datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d-%H-%M-%S")
        group_name = f"_{group_name}" if group_name else ""
        s3_paths = []
        for _upload_file in upload_files:
            local_path = os.path.join(tmp_folder_path, _upload_file.filename)
            destination_path = f"{normalized_user_id}/{now}{group_name}_{_upload_file.filename}"

            # save to local
            with open(local_path, "wb") as fo:
                shutil.copyfileobj(_upload_file.file, fo)

            # upload to S3
            s3_operator.upload_file(
                input_filepath=local_path,
                upload_filename=destination_path,
            )
            s3_paths.append(f"s3://{S3_BUCKET_NAME}/{normalized_user_id}/{destination_path}")

        response = UploadResponseBody(s3_paths=s3_paths)

    except Exception as e:
        detail = MessageResponseBody(message=f"予期せぬエラーが発生しました: {e.__repr__()}").model_dump()
        raise HTTPException(status_code=500, detail=detail)

    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)

    return response
