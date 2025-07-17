import logging
from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.infrastructure.ssm_params import SSMParamsOperator

TARGET_NAMES = ["/POPUP/MESSAGE", "/POPUP/ENABLE_DISPLAY", "/POPUP/LOCK_TIME_BEGIN", "/POPUP/LOCK_TIME_END"]

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setLevel(logging.INFO)
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
handler.setFormatter(formatter)
logger.addHandler(handler)

router = APIRouter(
    prefix="/v1/popup",
    tags=["popup"],
    responses={404: {"description": "Not found"}},
)

ssm_operator = SSMParamsOperator(region_name="ap-northeast-1")


class PopupStatusResponseBodySuccessful(BaseModel):
    message: str = Field(description="ポップアップで表示するメッセージ")
    enable_display: bool = Field(description="ポップアップ表示の有無 (True なら表示)")
    enable_lock: bool = Field(description="画面ロックの有無 (True ならロック)")
    update_datetime: str = Field(description="メッセージ変更時刻")


class PopupStatusResponseBodyFail(BaseModel):
    error_message: str = Field(description="エラーメッセージ")
    error_cause: str = Field(description="エラーの原因")


@router.get(
    path="/status",
    responses={
        200: {"model": PopupStatusResponseBodySuccessful, "description": "Successful Response"},
        500: {"model": PopupStatusResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def status() -> PopupStatusResponseBodySuccessful:
    try:
        ssm_params = ssm_operator.read(TARGET_NAMES)

        # message
        message = ssm_params["/POPUP/MESSAGE"].value

        # enable_display
        if int(ssm_params["/POPUP/ENABLE_DISPLAY"].value.strip()) == 0:
            enable_display = False
        else:
            enable_display = True

        # enable_lock
        lock_time_begin_str = ssm_params["/POPUP/LOCK_TIME_BEGIN"].value.strip()
        lock_time_begin = datetime.strptime(lock_time_begin_str, "%Y-%m-%d %H:%M:%S").astimezone(ZoneInfo("Asia/Tokyo"))
        lock_time_end_str = ssm_params["/POPUP/LOCK_TIME_END"].value.strip()
        lock_time_end = datetime.strptime(lock_time_end_str, "%Y-%m-%d %H:%M:%S").astimezone(ZoneInfo("Asia/Tokyo"))
        now = datetime.now(ZoneInfo("Asia/Tokyo"))
        if lock_time_begin <= now <= lock_time_end:
            enable_lock = True
        else:
            enable_lock = False

        # update_datetime
        update_datetime = ssm_params["/POPUP/MESSAGE"].updated_at.strftime("%Y-%m-%d %H:%M:%S")

        return PopupStatusResponseBodySuccessful(
            message=message,
            enable_display=enable_display,
            enable_lock=enable_lock,
            update_datetime=update_datetime,
        )

    except Exception as e:
        logger.error(repr(e))
        detail = PopupStatusResponseBodyFail(
            error_message=str(e),
            error_cause=e.__class__.__name__,
        ).model_dump()
        raise HTTPException(status_code=500, detail=detail)
