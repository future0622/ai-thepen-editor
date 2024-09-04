from typing import Union

from app.middlewares.authentication import VerifyToken
from app.services.crop_service import CropService
from app.services.transparent_service import TransparentService
from app.services.upscale_service import UpscaleService
from fastapi import APIRouter, File, Form, Security, UploadFile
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


@router.post("/crop")
async def operate_crop(
    upload_file: UploadFile = File(...),
    auth0_user_id: str = Form(Security(auth.verify)),
    rect: Union[str, None] = Form(None),
):
    output_filepath = await crop_service.crop(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    return response


@router.post("/upscale")
async def operate_upscale(
    upload_file: UploadFile = File(...),
    auth0_user_id: str = Form(Security(auth.verify)),
):
    output_filepath = await upscale_service.upscale(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    return response


@router.post("/transparent")
async def operate_upscale(
    upload_file: UploadFile = File(...),
    auth0_user_id: str = Form(Security(auth.verify)),
):
    output_filepath = await transparent_service.transparentize(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    return response
