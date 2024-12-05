import os
import shutil
import time
from typing import BinaryIO

import cv2
import peneditor
from app.shared.logger import Logger
from app.shared.utils.points_util import get_thickened_int_points
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class FaceInpaintService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def face_inpaint(
        self,
        file_data: BinaryIO,
        file_name: str,
        tmp_folder_path: str,
        num: int,
        fix_points_with_line_width: list[dict[str, list[int] | int]],
        control_net_model: str,
        control_net_strength: float,
        lora_model: str,
        lora_strength: float,
        seed_value: int,
        prompt_tags: list[str],
        negative_prompt_tags: list[str],
        boldness: int,
        ref_image_file_data: BinaryIO | None = None,
        ref_image_filename: str | None = None,
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        ref_image_filepath = None
        if ref_image_file_data is not None and ref_image_filename is not None:
            ref_image_filepath = os.path.join(tmp_folder_path, "ref-" + ref_image_filename)
            with open(ref_image_filepath, "wb") as f:
                shutil.copyfileobj(ref_image_file_data, f)

        self._logger.info(f"######## Start Face Inpaint ########")
        start = time.time()
        points = []
        image = cv2.imread(input_filepath)
        for fix_points in fix_points_with_line_width:
            fixed_points = fix_points["points"]
            line_width = fix_points["lineWidth"]
            thick_points = get_thickened_int_points(fixed_points, line_width, image)
            points.extend(thick_points)

        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            num: {num}, 
            control_net_model: {control_net_model}, 
            control_net_strength: {control_net_strength}, 
            lora_model: {lora_model}, 
            lora_strength: {lora_strength}, 
            seed_value: {seed_value},
            prompt_tags: {prompt_tags}, 
            negative_prompt_tags: {negative_prompt_tags}, 
            boldness: {boldness},
            fixed_points: {points[:2]} ... {points[-2:]}
            ref_image_file: {ref_image_filepath}
            """
        )
        output_filepaths, filled_filepaths, config_filepath = penclient.face_inpainting(
            image_filepath=input_filepath,
            fixed_points=points,
            output_folder=tmp_folder_path,
            num=num,
            control_net_model_name=control_net_model,
            control_net_strength=control_net_strength,
            lora_model_name=lora_model,
            lora_strength=lora_strength,
            prompt_tags=prompt_tags,
            negative_prompt_tags=negative_prompt_tags,
            seed_value=seed_value,
            boldness=boldness,
            ref_image_filepath=ref_image_filepath,
        )
        self._logger.info(
            f"""
            output_filepaths: {output_filepaths},
            filled_filepaths: {filled_filepaths},
            config_filepath: {config_filepath}, 
            """
        )
        generated_image_with_config = output_filepaths
        generated_image_with_config.append(config_filepath)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Face Inpaint, it took about {elapsed_time} ########")
        return generated_image_with_config
