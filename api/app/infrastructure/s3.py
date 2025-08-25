from typing import Any

import boto3


class S3Operator:
    def __init__(self, bucket_name: str, region_name: str = "ap-northeast-1") -> None:
        self.client = boto3.client("s3")
        self.bucket_name = bucket_name
        self.region_name = region_name

    def upload_file(self, input_filepath: str, upload_filename: str, options: dict[str, Any] | None = None) -> None:
        """
        Args:
            input_filepath: Path to input object
            upload_filename: Name of the object to be stored in the s3 bucket
            options: See https://boto3.amazonaws.com/v1/documentation/api/latest/reference/customizations/s3.html#boto3.s3.transfer.TransferConfig
        """
        self.client.upload_file(input_filepath, self.bucket_name, upload_filename, options)
