from app.types.vos.item_vo import ItemGetParam

fake_items_db = {"plumbus": {"name": "Plumbus"}, "gun": {"name": "Portal Gun"}}


class ItemService:

    def __init__(self):
        pass

    def get(self, auth0_user_id: str, param: ItemGetParam):
        return fake_items_db

    def find(self, auth0_user_id: str, id: str):
        return fake_items_db

    def create(self, auth0_user_id: str):
        return fake_items_db

    def update(self, auth0_user_id: str, id: str):
        return fake_items_db

    def delete(self, auth0_user_id: str, id: str):
        return fake_items_db
