import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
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
        model: str,
        num: int,
        points: list[int],
        prompt: str,
        NL_mode: bool,
        ref_images_data: list = None,
        ref_images_filenames: list[str] = None,
    ) -> str:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        # 参照画像の保存
        ref_image_filepaths = []
        if ref_images_data and ref_images_filenames:
            for ref_data, ref_filename in zip(ref_images_data, ref_images_filenames):
                ref_filepath = os.path.join(tmp_folder_path, ref_filename)
                with open(ref_filepath, "wb") as f:
                    shutil.copyfileobj(ref_data, f)
                ref_image_filepaths.append(ref_filepath)

        self._logger.info("######## Start Fixing ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            model: {model},
            num: {num},
            prompt_tags: {prompt},
            NL_mode: {NL_mode},
            fixed_points: {points[:2]} ... {points[-2:]},
            ref_images: {len(ref_image_filepaths)} images
            """
        )
        output_filepaths = penclient.fixing(
            input_filepath,
            fixed_points=points,
            output_folder=tmp_folder_path,
            model=model,
            num=num,
            prompt_tags=prompt,
            NL_mode=NL_mode,
            ref_image_filepaths=ref_image_filepaths if ref_image_filepaths else None,
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Fixing, it took about {elapsed_time} ########")
        return output_filepaths
