import shutil
import time
from pathlib import Path
from typing import BinaryIO

import peneditor

from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class ShadingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def shading(
        self,
        file_data: BinaryIO,
        file_name: str,
        tmp_folder_path: str,
    ) -> list[str]:
        """
        Args:
            file_data:       Input binary data
            file_name:       Input file basename
            tmp_folder_path: Path to temporary directory
        """
        # save input file
        input_filepath = Path(tmp_folder_path) / file_name
        with input_filepath.open(mode="wb") as fo:
            shutil.copyfileobj(file_data, fo)

        start = time.time()
        self._logger.info(f"######## Start Shading ########")
        self._logger.info(f"input_filepath: {input_filepath}")

        # execute
        output_filepath, config_filepath = penclient.shading(
            image_filepath=str(input_filepath),
            output_folder=tmp_folder_path,
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"\noutput_filepath: {output_filepath}\nconfig_filepath: {config_filepath}")
        self._logger.info(f"######## Finished Shading, it took about {elapsed_time} ########")

        return [output_filepath, config_filepath]
