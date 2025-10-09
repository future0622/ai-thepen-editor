import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class ChangeBackgroundAngleService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def change_background_angle(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        angle_types: list[str],
        num: int,
        prompt: str = "",
        NL_mode: bool = False,
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info(f"######## Start Change Background Angle ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            angle_types: {angle_types},
            num: {num},
            prompt: {prompt},
            NL_mode: {NL_mode}
            """
        )

        output_filepaths, config_filepath = penclient.change_background_angle(
            image_filepath=input_filepath,
            angle_types=angle_types,
            num=num,
            prompt=prompt,
            NL_mode=NL_mode,
            output_folder=tmp_folder_path,
        )
        
        self._logger.info(
            f"""
            output_filepaths: {output_filepaths},
            config_filepath: {config_filepath}, 
            """
        )
        generated_image_with_config = output_filepaths
        if config_filepath:
            generated_image_with_config.append(str(config_filepath))
        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Change Background Angle, it took about {elapsed_time} ########")
        return generated_image_with_config
