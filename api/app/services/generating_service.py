import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class GeneratingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def generating(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        num: int,
        control_net_model: str,
        control_net_strength: float,
        lora_model: str,
        lora_strength: float,
        prompt_tags: list[str],
        negative_prompt_tags: list[str],
        place_in_panel: bool,
        boldness: int,
        cropped_int_area: tuple[int, int, int, int] | None,
    ) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        print(prompt_tags)
        print(negative_prompt_tags)

        self._logger.info(f"start generating with input: {input_filepath}")
        start = time.time()
        output_filepaths = penclient.generating(
            image_filepath=input_filepath,
            output_folder=tmp_folder_path,
            num=num,
            control_net_model_name=control_net_model,
            lora_model_name=lora_model,
            strength=control_net_strength,
            prompt_tags=prompt_tags,
            negative_prompt_tags=negative_prompt_tags,
            cropped_area=cropped_int_area,
            place_in_panel=place_in_panel,
            boldness=boldness,
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"finished generating, it took about {elapsed_time}")
        return output_filepaths
