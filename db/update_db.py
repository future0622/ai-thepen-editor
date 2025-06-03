from pathlib import Path
from typing import Any
import boto3
import pandas as pd
import logging

ROOT_DIR = Path(__file__).parent
DATA_DIR = ROOT_DIR / "data"

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(message)s"))
logger.addHandler(handler)


class DynamoDBOperator:
    """DynamoDB へのアクセスを行う"""

    def __init__(self, table_name: str, region_name: str = "ap-northeast-1") -> None:
        """
        Args:
            table_name: Table name of DynamoDB
            region_name: Region name
        """
        self.table_name = table_name
        self.dynamodb = boto3.resource("dynamodb", region_name=region_name)
        self.dynamodb_table = self.dynamodb.Table(table_name)

    def read(self, key: dict[str, str]) -> dict[str, Any] | None:
        """Read item from DB
        Args:
            key: Primary key
        """
        content = self.dynamodb_table.get_item(Key=key)
        if "Item" in content:
            return content["Item"]

        return None

    def create(self, item: dict[str, str]) -> None:
        """Create item to DB
        Args:
            item: Item containing primary key
        """
        self.dynamodb_table.put_item(Item=item)

    def update(self, key: dict[str, str], updates: dict[str, Any]) -> None:
        """Update item in DB
        Args:
            key:     Primary key
            updates: Dictionary of keys and values to be updated
        """
        if len(updates) == 0:
            return None

        update_expression = ""
        attribute_names = {}
        attribute_values = {}

        for idx, (_key, _value) in enumerate(updates.items(), 1):
            if idx == 1:
                update_expression += f"SET #key_name{idx} = :val{idx}"
            else:
                update_expression += f", #key_name{idx} = :val{idx}"

            attribute_names[f"#key_name{idx}"] = _key
            attribute_values[f":val{idx}"] = _value

        self.dynamodb_table.update_item(
            Key=key,
            UpdateExpression=update_expression,
            ExpressionAttributeNames=attribute_names,
            ExpressionAttributeValues=attribute_values,
        )


def update_dynamodb_row(dynamodb_operator: DynamoDBOperator, row: dict[str, Any], key_names: list[str]) -> None:
    db_key = {_key: row[_key] for _key in key_names}
    read_item = dynamodb_operator.read(key=db_key)
    if read_item == row:
        logger.info(f"{dynamodb_operator.table_name}: [No Change] {db_key}")
    elif read_item is None:
        dynamodb_operator.create(row)
        logger.info(f"{dynamodb_operator.table_name}: [Insert] {row}")
    else:
        updates = dict()
        diff = list()
        for _key, new_value in row.items():
            already_value = read_item.get(_key)
            if already_value == new_value:
                continue
            updates[_key] = new_value
            diff.append(f"{_key} ({already_value} -> {new_value})")
        dynamodb_operator.update(key=db_key, updates=updates)
        diff_all = ", ".join(diff)
        logger.info(f"{dynamodb_operator.table_name}: [Update] {diff_all}")


def update_model_access_db_items() -> None:
    """userDB, groupDB, modelDB の更新を実施する"""
    user_db = DynamoDBOperator(table_name="userDB")
    model_db = DynamoDBOperator(table_name="modelDB")
    group_db = DynamoDBOperator(table_name="groupDB")

    df_user = pd.read_csv(DATA_DIR / "user.tsv", sep="\t")
    df_model = pd.read_csv(DATA_DIR / "model.tsv", sep="\t")
    df_group = pd.read_csv(DATA_DIR / "group.tsv", sep="\t")

    # userDB の更新
    for row in df_user.to_dict(orient="records"):
        update_dynamodb_row(user_db, row, ["user_id"])

    # modelDB の更新
    params_cols = ["artist", "title", "checkpoint_file_name"]
    for row in df_model.to_dict(orient="records"):
        params = dict()
        for params_col in params_cols:
            if params_col in row:
                params[params_col] = row.pop(params_col)
        row["params"] = params
        update_dynamodb_row(model_db, row, ["model_type", "model_id"])

    # groupDB の更新
    # admin は全部にアクセス可能
    target_models = [
        {"model_id": _row["model_id"], "model_type": _row["model_type"]}
        for _, _row in df_model.iterrows()
    ]
    row = {"team_name": "admin", "target_models": target_models}
    update_dynamodb_row(group_db, row, ["team_name"])

    # 他の team も更新
    for row in df_group.to_dict(orient="records"):
        team_name = row["team_name"]
        target_artists = row["artist_names"].split(",")
        target_models = [
            {"model_id": _row["model_id"], "model_type": _row["model_type"]}
            for _, _row in df_model[df_model["artist"].isin(target_artists)].iterrows()
        ]
        row = {"team_name": team_name, "target_models": target_models}
        update_dynamodb_row(group_db, row, ["team_name"])


def main() -> None:
    update_model_access_db_items()


if __name__ == "__main__":
    main()
