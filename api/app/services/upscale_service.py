import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class UpscaleService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def upscale(self, file_data, file_name: str, tmp_folder_path: str, scale: int) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(tmp_folder_path, f"{name}_upscale{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info(f"start upscaling with input: {input_filepath}")
        start = time.time()
        print(scale)
        output_filepath = penclient.upscaling(
            image_filepath=input_filepath, output_filepath=output_filepath, scale=scale
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"finished upscaling, it took about {elapsed_time}")
        return output_filepath
