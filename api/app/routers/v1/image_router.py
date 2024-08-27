from typing import BinaryIO

from app.middlewares.authentication import VerifyToken
from app.services.image_service import ImageService
from fastapi import APIRouter, File, Form, HTTPException, Security, UploadFile
from fastapi.security import HTTPBearer
from pydantic import BaseModel

auth = VerifyToken()
image_service = ImageService()

# Scheme for the Authorization header
token_auth_scheme = HTTPBearer()  # 👈 new code


class ImageRequest(BaseModel):
    file: UploadFile = File()
    filename: str
    content_type: str


router = APIRouter(
    prefix="/v1/images",
    tags=["images"],
    responses={404: {"description": "Not found"}},
)


@router.post("/file")
async def create_image(
    file: UploadFile = File(...),
    auth0_user_id: str = Form(Security(auth.verify)),
):

    return await image_service.create(file.file, file.filename, file.content_type, auth0_user_id)
