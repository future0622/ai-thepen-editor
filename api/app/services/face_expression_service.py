import os
import shutil
import time
from typing import BinaryIO

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class FaceExpressionService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def face_expression(
        self,
        file_data: BinaryIO,
        file_name: str,
        tmp_folder_path: str,
        rotate_pitch: float,
        rotate_yaw: float,
        rotate_roll: float,
        eyebrow: float,
        blink: float,
        wink: float,
        pupil_x: float,
        pupil_y: float,
        aaa: float,
        eee: float,
        woo: float,
        smile: float,
        src_ratio: float,
        sample_ratio: float,
        crop_factor: float,
        output_quality: float,
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)

        self._logger.info(f"######## Start Face Expression ########")
        start = time.time()

        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            rotate_pitch:{rotate_pitch},
            rotate_yaw:{rotate_yaw},
            rotate_roll:{rotate_roll},
            eyebrow:{eyebrow},
            blink:{blink},
            wink:{wink},
            pupil_x:{pupil_x},
            pupil_y:{pupil_y},
            aaa:{aaa},
            eee:{eee},
            woo:{woo},
            smile:{smile},
            src_ratio:{src_ratio},
            sample_ratio:{sample_ratio},
            crop_factor:{crop_factor},
            output_quality:{output_quality},
            """
        )
        output_filepaths = penclient.face_expression(
            image_filepath=input_filepath,
            output_folder=tmp_folder_path,
            rotate_pitch=rotate_pitch,
            rotate_yaw=rotate_yaw,
            rotate_roll=rotate_roll,
            eyebrow=eyebrow,
            blink=blink,
            wink=wink,
            pupil_x=pupil_x,
            pupil_y=pupil_y,
            aaa=aaa,
            eee=eee,
            woo=woo,
            smile=smile,
            src_ratio=src_ratio,
            sample_ratio=sample_ratio,
            crop_factor=crop_factor,
            output_quality=output_quality,
        )
        self._logger.info(
            f"""
            output_filepaths: {output_filepaths},
            """
        )
        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Fixing, it took about {elapsed_time} ########")
        if len(output_filepaths) == 0:
            return [input_filepath]
        return output_filepaths
