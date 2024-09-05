import shutil
from typing import Union

from app.middlewares.authentication import VerifyToken
from app.services.crop_service import CropService
from app.services.transparent_service import TransparentService
from app.services.upscale_service import UpscaleService
from app.types.const import TMP_FOLDER
from fastapi import APIRouter, BackgroundTasks, File, Form, Security, UploadFile
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer

auth = VerifyToken()
crop_service = CropService()
upscale_service = UpscaleService()
transparent_service = TransparentService()

# Scheme for the Authorization header
token_auth_scheme = HTTPBearer()  # 👈 new code


router = APIRouter(
    prefix="/v1/operate",
    tags=["operate"],
    responses={404: {"description": "Not found"}},
)


async def rm_tmp_folder():
    shutil.rmtree(TMP_FOLDER, ignore_errors=True)


@router.post("/crop")
async def operate_crop(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Form(Security(auth.verify)),
    upload_file: UploadFile = File(...),
    rect: Union[str, None] = Form(None),
):
    output_filepath = await crop_service.crop(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    background_tasks.add_task(rm_tmp_folder)
    return response


@router.post("/upscale")
async def operate_upscale(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Form(Security(auth.verify)),
    upload_file: UploadFile = File(...),
):
    output_filepath = await upscale_service.upscale(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    background_tasks.add_task(rm_tmp_folder)
    return response


@router.post("/transparent")
async def operate_upscale(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Form(Security(auth.verify)),
    upload_file: UploadFile = File(...),
):
    output_filepath = await transparent_service.transparentize(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    background_tasks.add_task(rm_tmp_folder)
    return response
