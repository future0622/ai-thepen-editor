import os
import shutil

import peneditor

penclient = peneditor.Client()


class TaggingService:
    def __init__(self):
        pass

    async def tagging(self, file_data, file_name: str, tmp_folder_path: str, model: str) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)
        print("model:", model)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        tags: list[str] = penclient.tagging(input_filepath, model)
        return tags
