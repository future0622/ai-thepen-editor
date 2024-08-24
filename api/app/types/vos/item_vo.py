from pydantic import BaseModel


class ItemVO(BaseModel):
    item_id: str
    name: str


class ItemGetParam(BaseModel):
    offset: int
    limit: int
