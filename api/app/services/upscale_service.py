import os
import shutil

import peneditor
from app.types.const import TMP_FOLDER

penclient = peneditor.Client()


class UpscaleService:
    def __init__(self):
        pass

    async def upscale(self, file_data, file_name: str) -> str:
        if not os.path.exists(TMP_FOLDER):
            os.makedirs(TMP_FOLDER)

        input_filepath = os.path.join(TMP_FOLDER, file_name)
        print("input_filepath:", input_filepath)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(TMP_FOLDER, f"{name}_upscale{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        # penclient.upscaling(input_filepath, output_filepath)
        # return output_filepath

        # directly return input_filepath to avoid error caused by currently doing nothing in upscaling
        return input_filepath
