import os

import boto3
from botocore.exceptions import NoCredentialsError

S3_BUCKET = os.environ.get("S3_CONTENT_BUCKET")
REGION = "ap-northeast-1"

s3_client = boto3.client("s3", region_name=REGION)


class S3Util:

    def __init__(self):
        pass

    async def upload_file_to_s3(self, file_data, file_name: str, content_type: str):
        """
        S3にファイルをアップロードする

        :param file_data: ファイルのデータ
        :param file_name: S3バケット内の保存パス (ファイル名含む)
        :param content_type: ファイルのContent-Type
        :return: ファイルのURL
        """
        try:
            s3_client.put_object(Bucket=S3_BUCKET, Key=file_name, Body=file_data, ContentType=content_type)
            return f"https://{S3_BUCKET}.s3.{REGION}.amazonaws.com/{file_name}"
        except NoCredentialsError:
            raise Exception("S3 credentials not available")
