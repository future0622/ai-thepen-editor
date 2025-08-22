import os
import shutil
import time
from typing import BinaryIO

import cv2
import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time
from app.shared.utils.user_team_util import UserTeamUtil

penclient = peneditor.Client()


class FaceInpaintService:
    def __init__(self):
        self._logger = Logger()
        self._user_team_util = UserTeamUtil()

    async def face_inpaint(
        self,
        file_data: BinaryIO,
        file_name: str,
        tmp_folder_path: str,
        num: int,
        points: list[int],
        control_net_model: str,
        control_net_strength: float,
        lora_strength: float,
        seed_value: int,
        prompts: str,
        negative_prompt_tags: list[str],
        boldness: float,
        place_in_panel: bool,
        cropped_int_area: tuple[int, int, int, int] | None,
        ref_image_file_data: BinaryIO | None = None,
        ref_image_filename: str | None = None,
        checkpoint_file_name: str | None = None,
        lora_file_name: str | None = None,
        lora_model: str | None = None,  # 移行後に消す
        default_tags_list: list[str] | None = None,
        NL_mode: bool = False,
        userId: str = "",  # User ID for team identification
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        ref_image_filepath = None
        if ref_image_file_data is not None and ref_image_filename is not None:
            ref_image_filepath = os.path.join(tmp_folder_path, "ref-" + ref_image_filename)
            with open(ref_image_filepath, "wb") as f:
                shutil.copyfileobj(ref_image_file_data, f)

        # Get user team information
        team_name = self._user_team_util.get_user_team(userId)
        isAdmin = self._user_team_util.is_admin(userId)

        self._logger.info(f"######## Start Face Inpaint ########")
        start = time.time()

        self._logger.info(
            f"""
            userId: {userId},
            team_name: {team_name},
            isAdmin: {isAdmin},
            input_filepath: {input_filepath},
            num: {num}, 
            control_net_model: {control_net_model}, 
            control_net_strength: {control_net_strength}, 
            lora_model: {lora_model}, 
            lora_strength: {lora_strength}, 
            seed_value: {seed_value},
            prompts: {prompts}, 
            negative_prompt_tags: {negative_prompt_tags}, 
            boldness: {boldness},
            fixed_points: {points[:2]} ... {points[-2:]}
            ref_image_file: {ref_image_filepath}
            place_in_panel: {place_in_panel}, 
            cropped_int_area: {cropped_int_area},
            default_tags_list: {default_tags_list},
            NL_mode: {NL_mode},
            """
        )
        output_filepaths, filled_filepath, config_filepath = penclient.face_inpainting(
            image_filepath=input_filepath,
            fixed_points=points,
            control_net_model_name=control_net_model,
            lora_strength=lora_strength,
            control_net_strength=control_net_strength,
            num=num,
            seed_value=seed_value,
            boldness=boldness,
            place_in_panel=place_in_panel,
            output_folder=tmp_folder_path,
            ref_image_filepath=ref_image_filepath,
            prompts=prompts,
            default_tags=default_tags_list,
            negative_prompt_tags=negative_prompt_tags,
            cropped_area=cropped_int_area,
            checkpoint_file_name=checkpoint_file_name,
            lora_file_name=lora_file_name,
            lora_model_name=lora_model,  # 移行後に消す
            NL_mode=NL_mode,
        )
        self._logger.info(
            f"""
            output_filepaths: {output_filepaths},
            filled_filepath: {filled_filepath},
            config_filepath: {config_filepath}, 
            """
        )
        generated_image_with_config = output_filepaths
        if isAdmin:
            generated_image_with_config.append(config_filepath)
            generated_image_with_config.append(filled_filepath)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Face Inpaint, it took about {elapsed_time} ########")
        return generated_image_with_config
