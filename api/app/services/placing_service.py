import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class PlacingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def place(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        cropped_int_area: tuple[int, int, int, int],
        original_size: tuple[int, int] | None = None,
    ) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        name, ext = os.path.splitext(file_name)
        output_filepath = os.path.join(tmp_folder_path, f"{name}_placing{ext}")
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        self._logger.info(f"######## Start Placing ########")
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            cropped_int_area: {cropped_int_area}
            original_size: {original_size}
            """
        )
        start = time.time()
        penclient.placing(input_filepath, cropped_int_area, output_filepath, original_size)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Placing, it took about {elapsed_time} ########")
        return output_filepath
