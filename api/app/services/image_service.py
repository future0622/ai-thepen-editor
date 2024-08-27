from typing import BinaryIO

from app.utils.s3_util import S3Util

fake_items_db = {"plumbus": {"name": "Plumbus"}, "gun": {"name": "Portal Gun"}}

s3_util = S3Util()


class ImageService:

    def __init__(self):
        pass

    async def create(self, file_data, file_name: str, content_type: str, auth0_user_id: str):
        file_url = await s3_util.upload_file_to_s3(file_data, file_name, content_type)
        return {"file_url": file_url}
