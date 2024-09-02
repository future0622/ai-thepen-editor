import os
from typing import BinaryIO

import peneditor
from app.utils.s3_util import S3Util

fake_items_db = {"plumbus": {"name": "Plumbus"}, "gun": {"name": "Portal Gun"}}

s3_util = S3Util()


class CropService:

    def __init__(self):
        self.penclient = peneditor.Client()
        pass

    async def crop_and_upload(self, file_data, file_name: str, content_type: str, rect: str, auth0_user_id: str):

        image_filepath = os.path.join(os.path.dirname(__file__), "../temp/sample.jpg")
        output_filepath = os.path.join(os.path.dirname(__file__), "../temp/output.jpg")
        self.penclient.cropping(image_filepath, output_filepath)

        print(f"rect: {rect}")
        cropped_file_url = "https://example.com/cropped.jpg"
        return {"file_url": cropped_file_url}
