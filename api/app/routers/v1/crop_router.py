from typing import BinaryIO

from app.middlewares.authentication import VerifyToken
from app.services.crop_service import CropService
from fastapi import APIRouter, File, Form, HTTPException, Security, UploadFile
from fastapi.security import HTTPBearer
from pydantic import BaseModel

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
    file: UploadFile = File(...),
    rect: str = Form(...),
    auth0_user_id: str = Form(Security(auth.verify)),
):

    return await crop_service.crop_and_upload(file.file, file.filename, file.content_type, rect, auth0_user_id)
