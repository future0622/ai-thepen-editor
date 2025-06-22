import logging
from pathlib import Path
from typing import Any

import pandas as pd

from lib.dynamodb import DynamoDBOperator

ROOT_DIR = Path(__file__).parent
DATA_DIR = ROOT_DIR / "data"

handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(message)s"))
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)


class DynamoDBUploader:
    def __init__(self) -> None:
        self.db_user = DynamoDBOperator(table_name="userDB")
        self.db_model = DynamoDBOperator(table_name="modelDB")
        self.db_group = DynamoDBOperator(table_name="groupDB")

        self.df_user = pd.read_csv(DATA_DIR / "user.tsv", sep="\t")
        self.df_model = pd.read_csv(DATA_DIR / "model.tsv", sep="\t")
        self.df_group = pd.read_csv(DATA_DIR / "group.tsv", sep="\t")

    def __call__(self) -> None:
        """userDB, groupDB, modelDB の更新を実施する"""
        self.update_user_db()
        self.update_model_db()
        self.update_group_db()

    def update_user_db(self) -> None:
        """userDB の更新を実施する"""
        for row in self.df_user.to_dict(orient="records"):
            self._update_dynamodb_row(self.db_user, row, ["user_id"])

    def update_model_db(self) -> None:
        """modelDB の更新を実施する"""
        for row in self.df_model.to_dict(orient="records"):
            row = self._create_model_db_row(row)
            self._update_dynamodb_row(self.db_model, row, ["model_type", "model_id"])

    def update_group_db(self) -> None:
        """groupDB の更新を実施する"""
        # admin は全部にアクセス可能
        target_models = [
            {"model_id": _row["model_id"], "model_type": _row["model_type"]}
            for _, _row in self.df_model.iterrows()
        ]
        row = {"team_name": "admin", "target_models": target_models}
        self._update_dynamodb_row(self.db_group, row, ["team_name"])

        # 他の team も更新
        for row in self.df_group.to_dict(orient="records"):
            team_name = row["team_name"]
            target_artists = row["artist_names"].split(",")
            target_models = [
                {"model_id": _row["model_id"], "model_type": _row["model_type"]}
                for _, _row in self.df_model[self.df_model["artist"].isin(target_artists)].iterrows()
            ]
            row = {"team_name": team_name, "target_models": target_models}
            self._update_dynamodb_row(self.db_group, row, ["team_name"])

    @staticmethod
    def _create_model_db_row(row: dict[str, Any]) -> dict[str, Any]:
        """TSV の 1 行から modelDB に格納するためのデータを作成する

        Args:
            row: TSV から読み込んだ一行あたりのデータ

        Returns:
            processed_row: DynamoDB に格納する用に加工したデータ
        """
        # modelDB の 'params' に該当しない項目名
        columns_not_params = [
            "model_type",
            "model_id",
            "display_name",
            "file_name",
        ]

        # 平坦化されている TSV から階層構造となっている 'params' を作成する。
        processed_row = dict()
        for col in columns_not_params:
            processed_row[col] = row.pop(col)
        processed_row["params"] = row

        return processed_row

    @staticmethod
    def _update_dynamodb_row(dynamodb_operator: DynamoDBOperator, row: dict[str, Any],
                             primary_key_names: list[str]) -> None:
        """TSV の 1 行におけるアップデートを実施する

        Args:
            dynamodb_operator: DynamoDB を操作するためのクラス
            row:               TSV から読み込んだ一行あたりのデータ
            primary_key_names: Partition key および Sort key
        """
        primary_key = {_key: row[_key] for _key in primary_key_names}
        read_item = dynamodb_operator.read(key=primary_key)

        if read_item == row:
            # TSV の行が DynamoDB に存在するデータと全く同じ場合: 何もしない
            logger.info(f"{dynamodb_operator.table_name}: [No Change] {primary_key}")

        elif read_item is None:
            # TSV の行が DynamoDB に存在しない場合: 新規追加する
            dynamodb_operator.create(row)
            logger.info(f"{dynamodb_operator.table_name}: [Insert] {row}")
        else:
            # 存在するがデータが一致しない: 一致しない値だけを更新する
            updates = dict()
            diff = list()
            for _key, new_value in row.items():
                already_value = read_item.get(_key)
                # 値が同じ項目は無視する
                if already_value == new_value:
                    continue
                updates[_key] = new_value
                diff.append(f"{_key} ({already_value} -> {new_value})")

            dynamodb_operator.update(key=primary_key, updates=updates)
            diff_all = ", ".join(diff)
            logger.info(f"{dynamodb_operator.table_name}: [Update] {diff_all}")


def main() -> None:
    uploader = DynamoDBUploader()
    uploader()


if __name__ == "__main__":
    main()
