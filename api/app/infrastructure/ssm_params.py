import logging
from datetime import datetime

import boto3
from pydantic import BaseModel, Field

handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(asctime)s - %(name)s - %(levelname)s - %(message)s"))
handler.setLevel(logging.INFO)
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)


class SSMParam(BaseModel):
    name: str = Field(description="System manager parameter store に格納されている変数名")
    value: str = Field(description="System manager parameter store に格納されている値")
    version: int = Field(description="Version")
    updated_at: datetime = Field(description="更新日時")


class SSMParamsOperator:

    def __init__(self, region_name: str = "ap-northeast-1") -> None:
        """
        Args:
            region_name: Region name
        """
        self.client = boto3.client("ssm", region_name=region_name)

    def read(self, names: list[str]) -> dict[str, SSMParam] | None:
        """
        Args:
            names: Key names of variables stored in system manager parameter store

        Returns:
            ssm_params: Dictionary. Key is key_name. Value is SSMParam.
        """
        try:
            response = self.client.get_parameters(Names=names)
            ssm_params = dict()
            for param in response["Parameters"]:
                name = param["Name"]
                ssm_params[name] = SSMParam(
                    name=name,
                    value=param["Value"],
                    version=param["Version"],
                    updated_at=param["LastModifiedDate"],
                )
            return ssm_params

        except Exception as e:
            logger.error(e.__repr__())

    def write(self, name: str, value: str, description: str = "") -> bool:
        """Write the variable to system manager parameter store

        Args:
            name: Key name of variable
            value: Value of variable
            description: Description of variable

        Return:
            is_success
        """
        try:
            response = self.client.put_parameter(
                Name=name,
                Value=value,
                Type="String",
                Overwrite=True,
                Description=description,
            )
            logger.info(f"Succeeded in writing to SSM params '{name}': {value} (version: {response['Version']})")
            return True

        except Exception as e:
            logger.error(e.__repr__())
            return False
