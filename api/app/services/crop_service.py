import os
import shutil
import time
from typing import Union

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class CropService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def crop(
        self, file_data, file_name: str, tmp_folder_path: str, crop_area: tuple[float] | None = None
    ) -> Union[str, str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(tmp_folder_path, f"{name}_cropped{ext}")
        output_filepath_image_with_bounds = os.path.join(tmp_folder_path, f"{name}_image_with_bounds{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        self._logger.info(f"######## Start Cropping ########")
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            cropped_int_area: {
                crop_area
                if crop_area is not None else "None"
                } 
            """
        )
        start = time.time()
        penclient.cropping(input_filepath, crop_area, output_filepath, output_filepath_image_with_bounds)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished cropping, it took about {elapsed_time} ########")

        return output_filepath
