import time

import peneditor
from app.shared.logger import Logger
from app.shared.utils.time_util import get_elapsed_time

penclient = peneditor.Client()


class ImageSearcherService:
    def __init__(self):
        self._logger = Logger()
        pass

    async def search_image(self, image_id: str, output_filepath: str) -> list[str]:
        self._logger.info(f"######## Start Image Search ########")
        self._logger.info(
            f"""
            image_id: {image_id},
            output_filepath: {output_filepath}
            """
        )
        
        start = time.time()
        searched_image_paths: list[str] = penclient.image_searcher(image_id, output_filepath)

        elapsed_time = get_elapsed_time(start)
        self._logger.info(f"######## Finished Image Search, it took about {elapsed_time} ########")
        return searched_image_paths
