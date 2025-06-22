from typing import Any

import boto3
from boto3.dynamodb.conditions import Key


class DynamoDBOperator:
    """DynamoDB へのアクセスを行う"""

    def __init__(self, table_name: str, region_name: str = "ap-northeast-1") -> None:
        """
        Args:
            table_name: Table name of DynamoDB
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

    def reads(self, keys: list[dict[str, str]]) -> list[dict[str, Any]]:
        """Read item from DB with batch
        Args:
            keys: Primary keys
        """
        if len(keys) == 0:
            return []

        # batch_get_item で一度に取得できるのは 100 件までなので 100 件を超える場合は分割する
        n_split = (len(keys) - 1) // 100 + 1

        values = []
        for i in range(n_split):
            idx_start = i * 100
            idx_end = (i + 1) * 100
            responses = self.dynamodb.batch_get_item(RequestItems={self.table_name: {"Keys": keys[idx_start:idx_end]}})
            if "Responses" in responses:
                if self.table_name in responses["Responses"]:
                    values.extend(responses["Responses"][self.table_name])
        return values

    def read_all(self) -> list[dict[str, Any]]:
        """Read all items from DB"""
        items = []
        response = self.dynamodb_table.scan()
        items.extend(response.get("Items", []))

        # データが 1 MB 以上のときは繰り返し取得
        start_key = response.get("LastEvaluatedKey", None)
        while start_key:
            response = self.dynamodb_table.scan(ExclusiveStartKey=start_key)
            items.extend(response.get("Items", []))
            start_key = response.get("LastEvaluatedKey", None)

        return items

    def query(self, primary_key_name: str, primary_key_value: str) -> list[dict[str, Any]]:
        """Query item in DB

        Args:
            primary_key_name: Name of primary key
            primary_key_value: Value of primary key
        """
        items = []
        response = self.dynamodb_table.query(
            KeyConditionExpression=Key(primary_key_name).eq(primary_key_value),
            ReturnConsumedCapacity="TOTAL",
        )
        items.extend(response.get("Items", []))

        start_key = response.get("LastEvaluatedKey", None)
        if start_key is None:
            return items

        # データが 1 MB 以上のときは繰り返し取得
        while start_key:
            response = self.dynamodb_table.query(
                KeyConditionExpression=Key(primary_key_name).eq(primary_key_value),
                ReturnConsumedCapacity="TOTAL",
                ExclusiveStartKey=start_key,
            )
            items.extend(response.get("Items", []))
            start_key = response.get("LastEvaluatedKey", None)

        return items

    def create(self, item: dict[str, Any]) -> None:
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

    def delete(self, key: dict[str, str]) -> bool:
        """
        Args:
            key: Primary key

        Returns:
            is_success
        """
        try:
            self.dynamodb_table.delete_item(Key=key)
        except Exception:
            return False

        return True
