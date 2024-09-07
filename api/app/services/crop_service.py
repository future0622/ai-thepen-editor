import os
import shutil
from typing import Union

import peneditor

penclient = peneditor.Client()


class CropService:
    def __init__(self):
        pass

    async def crop(self, file_data, file_name: str, tmp_folder_path: str) -> Union[str, str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(tmp_folder_path, f"{name}_cropped{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        penclient.cropping(input_filepath, output_filepath)

        return output_filepath
