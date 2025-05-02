import os
import shutil
import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class PoseExtractService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def pose_extract(
        self,
        file_data,
        file_name: str,
        tmp_folder_path: str,
        return_fbx: bool = True,
        return_glb: bool = True,
        model_name: str = "ControlBody_v2_sd_v2=0.0.fbx",
        append_job_id: bool = True,
    ) -> str | tuple[str, str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info(f"######## Start Pose Extract ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            return_fbx: {return_fbx},
            return_glb: {return_glb},
            model_name: {model_name},
            append_job_id: {append_job_id}
            """
        )

        output_filepaths = penclient.pose_extract(
            image_filepath=input_filepath,
            output_folder=tmp_folder_path,
            return_fbx=return_fbx,
            return_glb=return_glb,
            model_name=model_name,
            append_job_id=append_job_id,
        )

        self._logger.info(
            f"""
            output_filepaths: {output_filepaths}
            """
        )

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Pose Extract, it took about {elapsed_time} ########")
        return output_filepaths
