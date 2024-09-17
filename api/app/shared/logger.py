import logging
import os
from logging import Logger as Log


class Logger:
    logger: Log

    def __init__(self) -> None:
        logging.basicConfig(
            level=logging.INFO,
        )
        self.logger = logging.getLogger()

    def fatal(self, message: object, *args: object, **kwargs: dict) -> None:
        self.logger.fatal(message, *args, **kwargs)  # type: ignore

    def error(self, message: object, *args: object, **kwargs: dict) -> None:
        self.logger.error(message, *args, **kwargs)  # type: ignore

    def warn(self, message: object, *args: object, **kwargs: dict) -> None:
        self.logger.warn(message, *args, **kwargs)  # type: ignore

    def info(self, message: object, *args: object, **kwargs: dict) -> None:
        self.logger.info(message, *args, **kwargs)  # type: ignore

    def debug(self, message: object, *args: object, **kwargs: dict) -> None:
        self.logger.debug(message, *args, **kwargs)  # type: ignore
