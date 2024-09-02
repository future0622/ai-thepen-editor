from typing import Union

from app.middlewares.authentication import VerifyToken
from app.services.crop_service import CropService
from fastapi import APIRouter, File, Form, Security, UploadFile
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer

auth = VerifyToken()
crop_service = CropService()

# Scheme for the Authorization header
token_auth_scheme = HTTPBearer()  # 👈 new code


router = APIRouter(
    prefix="/v1/crops",
    tags=["crops"],
    responses={404: {"description": "Not found"}},
)


@router.post("/operate")
async def operate_crop(
    upload_file: UploadFile = File(...),
    auth0_user_id: str = Form(Security(auth.verify)),
    rect: Union[str, None] = Form(None),
):
    output_filepath = await crop_service.crop(upload_file.file, upload_file.filename)
    response = FileResponse(path=output_filepath)
    return response
