import os
import shutil

import peneditor

penclient = peneditor.Client()


class FixingService:
    def __init__(self):
        pass

    async def fixing(self, file_data, file_name: str, tmp_folder_path: str, fixed_points: list[int]) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        print("input_filepath:", input_filepath)

        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        output_filepath = penclient.fixing(input_filepath, fixed_points, tmp_folder_path)
        print("output_filepath:", output_filepath)
        return input_filepath
