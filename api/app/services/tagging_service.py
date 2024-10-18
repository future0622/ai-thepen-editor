import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class TaggingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def tagging(self, file_data, file_name: str, tmp_folder_path: str, model: str) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info(f"######## Start Tagging ########")
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            model: {model}
            """
        )
        start = time.time()
        tags: list[str] = penclient.tagging(input_filepath, model)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Tagging, it took about {elapsed_time} ########")

        return tags
