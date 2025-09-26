import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class ColorGeneratingService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def color_generating(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        color_palette: list[str],
        control_net_model: str,
        control_net_strength: float,
        lora_strength: float,
        seed_value: int,
        place_in_panel: bool,
        boldness: float,
        prompts: str,
        negative_prompt_tags: list[str],
        lora_file_name: str | None = None,
        checkpoint_file_name: str | None = None,
        num: int = 1,
        default_tags: list[str] | None = None,
        cropped_area: tuple[int, int, int, int] | None = None,
        NL_mode: bool = False,
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info("######## Start Color Generating ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            color_palette: {color_palette},
            lora_file_name: {lora_file_name},
            checkpoint_file_name: {checkpoint_file_name},
            control_net_model: {control_net_model},
            control_net_strength: {control_net_strength},
            lora_strength: {lora_strength},
            seed_value: {seed_value},
            num: {num},
            place_in_panel: {place_in_panel},
            boldness: {boldness},
            prompts: {prompts},
            default_tags: {default_tags},
            negative_prompt_tags: {negative_prompt_tags},
            cropped_area: {cropped_area},
            NL_mode: {NL_mode}
            """
        )

        if default_tags is None:
            default_tags = []

        pipeline_outputs, config_filepath = penclient.color_generating_pipeline(
            image_filepath=input_filepath,
            color_palette=color_palette,
            lora_file_name=lora_file_name,
            checkpoint_file_name=checkpoint_file_name,
            control_net_model_name=control_net_model,
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            num=num,
            place_in_panel=place_in_panel,
            boldness=boldness,
            prompts=prompts,
            default_tags=default_tags,
            negative_prompt_tags=negative_prompt_tags,
            cropped_area=cropped_area,
            NL_mode=NL_mode,
            output_folder=tmp_folder_path,
        )

        generated_image_with_config = pipeline_outputs
        generated_image_with_config.append(config_filepath)
        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Color Generating, it took about {elapsed_time} ########")

        return generated_image_with_config
