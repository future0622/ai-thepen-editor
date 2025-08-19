import peneditor

from app.shared.logger import Logger

penclient = peneditor.Client()


class LoRATrainingService:
    def __init__(self):
        self._logger = Logger()

    async def execute_job(
            self,
            env_name: str,
            job_order_id: str,
            checkpoint_file_name: str,
            image_filepaths: list[str],
            caption_filepaths: list[str],
            output_name: str,
    ) -> str:
        self._logger.info(f"######## Start LoRA Training ########")
        self._logger.info(
            f"""
            env_name: {env_name},
            job_order_id: {job_order_id},
            checkpoint_file_name: {checkpoint_file_name},
            image_filepaths: {image_filepaths},
            caption_filepaths: {caption_filepaths},
            output_name: {output_name}
            """
        )

        message = penclient.lora_training(
            env_name=env_name,
            job_order_id=job_order_id,
            checkpoint_file_name=checkpoint_file_name,
            image_filepaths=image_filepaths,
            caption_filepaths=caption_filepaths,
            output_name=output_name,
        )
        self._logger.info(f"message: {message}")
        return message
