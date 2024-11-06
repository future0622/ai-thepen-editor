import os
import shutil
import time

import numpy as np
import peneditor
from app.shared.logger import Logger
from app.shared.utils.points_util import get_thickened_int_points
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class FixingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def fixing(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        line_width: int,
        num: int,
        fixed_points: list[int],
        control_net_model: str,
        control_net_strength: float,
        prompt_tags: list[str],
        negative_prompt_tags: list[str],
    ) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        self._logger.info(f"######## Start Fixing ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            line_width=line_width,
            num: {num}, 
            control_net_model: {control_net_model}, 
            control_net_strength: {control_net_strength}, 
            prompt_tags: {prompt_tags}, 
            negative_prompt_tags: {negative_prompt_tags}, 
            fixed_points: {fixed_points[:2]} ... {fixed_points[-2:]}
            """
        )
        output_filepaths = penclient.fixing(
            input_filepath,
            fixed_points,
            output_folder=tmp_folder_path,
            line_width=line_width,
            num=num,
            control_net_model_name=control_net_model,
            strength=control_net_strength,
            prompt_tags=prompt_tags,
            negative_prompt_tags=negative_prompt_tags,
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Fixing, it took about {elapsed_time} ########")
        return output_filepaths
