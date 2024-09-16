import os
import shutil

import peneditor

penclient = peneditor.Client()


class GeneratingService:
    def __init__(self):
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
    ) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)
        print(lora_strength)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        output_filepaths = penclient.generating(
            input_filepath,
            tmp_folder_path,
            num,
            control_net_model,
            lora_model,
            control_net_strength,
            prompt_tags,
            negative_prompt_tags,
        )
        return output_filepaths
