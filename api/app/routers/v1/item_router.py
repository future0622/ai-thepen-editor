from fastapi import APIRouter, HTTPException
from fastapi import Security
from fastapi.security import HTTPBearer
from app.middlewares.authentication import VerifyToken
from app.services.item_service import ItemService
from app.types.vos.item_vo import ItemGetParam

auth = VerifyToken()
item_service = ItemService()

# Scheme for the Authorization header
token_auth_scheme = HTTPBearer()  # 👈 new code

from app.types.vos.item_vo import ItemVO


router = APIRouter(
    redirect_slashes=False,
    prefix="/v1/items",
    tags=["items"],
    responses={404: {"description": "Not found"}},
)


@router.get("/")
async def get_items(offset: int, limit: int, auth0_user_id: str = Security(auth.verify)):
    param = ItemGetParam(offset=offset, limit=limit)
    return item_service.get(auth0_user_id, param)


@router.get("/{id}")
async def find_item(id: str, auth0_user_id: str = Security(auth.verify)):
    return item_service.find(auth0_user_id)


@router.post("/")
async def create_item(item: ItemVO, auth0_user_id: str = Security(auth.verify)):
    return item_service.create(auth0_user_id)


@router.put("/{id}")
async def update_item(id: str, auth0_user_id: str = Security(auth.verify)):
    return item_service.update(auth0_user_id, id)


@router.delete("/{id}")
async def delete_item(id: str, auth0_user_id: str = Security(auth.verify)):
    return item_service.delete(auth0_user_id, id)
