import os
import shutil

import peneditor

penclient = peneditor.Client()


class GeneratingService:
    def __init__(self):
        pass

    async def generating(self, file_data, file_name: str, tmp_folder_path: str, tags: list[str], num: int) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)

        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        # output_filepaths = penclient.generating(input_filepath, tags, num, tmp_folder_path)
        # print("output_filepath:", output_filepaths)
        return input_filepath
