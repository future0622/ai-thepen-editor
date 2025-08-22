import os
import shutil
import time

import cv2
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
        reference_file_data=None,
        reference_file_name: str = None,
        color_palette: str = None,
    ) -> list[str]:
        input_filepath = os.path.join(tmp_folder_path, file_name)
        with open(input_filepath, "wb") as f:
            shutil.copyfileobj(file_data, f)
        
        # Handle reference image if provided
        reference_image_path = None
        if reference_file_data and reference_file_name:
            reference_image_path = os.path.join(tmp_folder_path, reference_file_name)
            with open(reference_image_path, "wb") as f:
                shutil.copyfileobj(reference_file_data, f)
        
        self._logger.info(f"######## Start Color Generating ########")
        start = time.time()
        self._logger.info(
            f"""
            input_filepath: {input_filepath},
            reference_image_path: {reference_image_path},
            color_palette: {color_palette}
            """
        )
        
        try:
            # Parse color palette if provided
            parsed_palette = None
            if color_palette:
                parsed_palette = [color.strip() for color in color_palette.split(",")]
            
            # Call peneditor with reference image if available
            output_filepaths = penclient.color_generating(
                image_filepath=input_filepath,
                output_folder=tmp_folder_path,
                reference_image_path=reference_image_path,
                color_palette=parsed_palette,
            )
            
            # If the output is a list of paths, return them directly
            if isinstance(output_filepaths, list):
                return output_filepaths
            else:
                # If it's a single path, wrap it in a list
                return [output_filepaths] if output_filepaths else []
                
        except Exception as e:
            self._logger.error(f"Error in color generating: {e}")
            # Fallback to traditional method
            try:
                self._logger.info("Falling back to traditional method")
                output_filepaths = penclient.color_generating(
                    image_filepath=input_filepath,
                    output_folder=tmp_folder_path,
                    color_palette=parsed_palette,
                )
                if isinstance(output_filepaths, list):
                    return output_filepaths
                else:
                    return [output_filepaths] if output_filepaths else []
            except Exception as fallback_error:
                self._logger.error(f"Fallback method also failed: {fallback_error}")
                raise fallback_error

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Color Generating, it took about {elapsed_time} ########")
        return output_filepaths
