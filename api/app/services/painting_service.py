import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class PaintingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def painting(
        self,
        lineart_file_data,
        lineart_file_name: str,
        color_file_data,
        color_file_name: str,
        tmp_folder_path: str,
        num: int,
        control_net_model: str,
        control_net_strength: float,
        lora_strength: float,
        seed_value: int,
        prompts: str,
        negative_prompt_tags: list[str],
        place_in_panel: bool,
        boldness: float,
        cropped_int_area: tuple[int, int, int, int] | None,
        checkpoint_file_name: str | None = None,
        lora_file_name: str | None = None,
        lora_model: str | None = None,  # 移行後に消す
        default_tags_list: list[str] | None = None,
        NL_mode: bool = False,
    ) -> list[str]:
        lineart_filepath = os.path.join(tmp_folder_path, lineart_file_name)
        with open(lineart_filepath, "wb") as f:
            shutil.copyfileobj(lineart_file_data, f)

        color_filepath = os.path.join(tmp_folder_path, color_file_name)
        with open(color_filepath, "wb") as f:
            shutil.copyfileobj(color_file_data, f)

        self._logger.info("######## Start Painting ########")
        start = time.time()
        self._logger.info(
            f"""
            lineart_filepath: {lineart_filepath},
            color_filepath: {color_filepath},
            num: {num},
            control_net_model: {control_net_model},
            control_net_strength: {control_net_strength},
            lora_model: {lora_model},
            lora_strength: {lora_strength},
            seed_value: {seed_value},
            prompts: {prompts},
            negative_prompt_tags: {negative_prompt_tags},
            place_in_panel: {place_in_panel},
            boldness: {boldness},
            cropped_int_area: {cropped_int_area}
            checkpoint_file_name: {checkpoint_file_name},
            lora_file_name: {lora_file_name},
            default_tags_list: {default_tags_list},
            NL_mode: {NL_mode}
            """
        )

        output_filepaths, config_filepath = penclient.painting(
            lineart_filepath=lineart_filepath,
            color_filepath=color_filepath,
            control_net_model_name=control_net_model,
            lora_strength=lora_strength,
            control_net_strength=control_net_strength,
            num=num,
            place_in_panel=place_in_panel,
            boldness=boldness,
            seed_value=seed_value,
            output_folder=tmp_folder_path,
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
            config_filepath: {config_filepath},
            """
        )

        generated_image_with_config = output_filepaths
        generated_image_with_config.append(config_filepath)
        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Painting, it took about {elapsed_time} ########")
        return generated_image_with_config
