import os
import shutil

import peneditor

penclient = peneditor.Client()


class UpscaleService:
    def __init__(self):
        pass

    async def upscale(self, file_data, file_name: str, tmp_folder_path: str, scale: int) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(tmp_folder_path, f"{name}_upscale{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        print("scale:", scale)
        # penclient.upscaling(input_filepath, output_filepath)
        # return output_filepath

        # directly return input_filepath to avoid error caused by currently doing nothing in upscaling
        return input_filepath
