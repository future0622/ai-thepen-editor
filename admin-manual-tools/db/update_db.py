import argparse
import logging
from pathlib import Path
from typing import Any

import pandas as pd
from termcolor import colored

from lib.dynamodb import DynamoDBOperator

ROOT_DIR = Path(__file__).parent
DATA_DIR = ROOT_DIR / "data"

handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(message)s"))
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)


def colored_log(text: str, color: str = "red") -> None:
    colored_text = colored(text, color, attrs=["bold"])
    logger.info(colored_text)


class DynamoDBUploader:
    def __init__(self, dry_run: bool = False) -> None:
        self.dry_run = dry_run

        self.db_user = DynamoDBOperator(table_name="userDB")
        self.db_model = DynamoDBOperator(table_name="modelDB")
        self.db_group = DynamoDBOperator(table_name="groupDB")
        self.db_tag = DynamoDBOperator(table_name="tagDB")
        self.db_func = DynamoDBOperator(table_name="funcDB")

        self.df_user = pd.read_csv(DATA_DIR / "user.tsv", sep="\t")
        self.df_model = pd.read_csv(DATA_DIR / "model.tsv", sep="\t")
        self.df_group = pd.read_csv(DATA_DIR / "group.tsv", sep="\t")
        self.df_tag = pd.read_csv(DATA_DIR / "tag.tsv", sep="\t")
        self.df_func = pd.read_csv(DATA_DIR / "func.tsv", sep="\t")

    def __call__(self) -> None:
        """userDB, groupDB, modelDB, tagDB, funcDB の更新を実施する"""
        self.update_user_db()
        self.update_model_db()
        self.update_group_db()
        self.update_tag_db()
        self.update_func_db()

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
        for row in self.df_group.to_dict(orient="records"):
            target_artists = row.pop("artist_names").split(",")
            target_models = [
                {"model_id": _row["model_id"], "model_type": _row["model_type"]}
                for _, _row in self.df_model[self.df_model["artist"].isin(target_artists)].iterrows()
            ]
            additional_columns = {"target_models": target_models}
            row = row | additional_columns
            self._update_dynamodb_row(self.db_group, row, ["team_name"])

    def update_tag_db(self) -> None:
        """tagDB の更新を実施する"""
        for row in self.df_tag.fillna("*").to_dict(orient="records"):
            self._update_dynamodb_row(self.db_tag, row, ["tag_name_en", "character"])

    def update_func_db(self) -> None:
        """funcDB の更新を実施する"""
        for row in self.df_func.to_dict(orient="records"):
            self._update_dynamodb_row(self.db_func, row, ["func_id"])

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

        # リスト形式への変換
        for list_cols in ["feature_tags"]:
            target_value = processed_row["params"][list_cols]
            if isinstance(target_value, str):
                processed_row["params"][list_cols] = [elem.strip() for elem in target_value.split(",") if elem.strip()]
            else:
                processed_row["params"][list_cols] = []

        return processed_row

    def _update_dynamodb_row(
        self,
        dynamodb_operator: DynamoDBOperator,
        row: dict[str, Any],
        primary_key_names: list[str],
    ) -> None:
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
            if self.dry_run:
                colored_log(f"{dynamodb_operator.table_name}: [dry rnu][Insert] {primary_key}", color="blue")
            else:
                colored_log(f"{dynamodb_operator.table_name}: [Insert] {row}", color="blue")
                dynamodb_operator.create(row)
        else:
            diff = self._create_diff(local_row=row, dynamodb_row=read_item)
            if diff:
                if self.dry_run:
                    colored_log(f"{dynamodb_operator.table_name}: [dry run][Update] {primary_key}\n{diff}")
                else:
                    colored_log(f"{dynamodb_operator.table_name}: [Update] {primary_key}\n{diff}")
                    dynamodb_operator.create(row)
            else:
                logger.info(f"{dynamodb_operator.table_name}: [No Change] {primary_key}")

    def _create_diff(
        self,
        local_row: dict[str, Any],
        dynamodb_row: dict[str, Any],
        key_name: str = "\t",
    ) -> str:
        """差分をわかりやすく表示する
        Args:
            local_row:    TSV の 1 行
            dynamodb_row: DynamoDB の 1 行
            key_name:     対象の key の名前

        Returns:
            diff
        """
        diffs = []

        for _key, local_value in local_row.items():
            diff = self._create_diff_value(local_value, dynamodb_row.get(_key), f"{key_name}.{_key}")
            diffs.append(diff)
        for _key, db_value in dynamodb_row.items():
            if _key in local_row:
                continue
            diff = self._create_diff_value(None, db_value, f"\t{key_name}.{_key}")
            diffs.append(diff)

        return "\n".join(_diff for _diff in diffs if _diff)

    def _create_diff_value(self, local_value: Any, dynamodb_value: Any, key_name: str) -> str | None:
        """差分をわかりやすく表示する
        Args:
            local_value:    TSV の値
            dynamodb_value: DynamoDB の値
            key_name:       対象の key の名前

        Returns:
            diff
        """
        if isinstance(local_value, dict):
            return self._create_diff(local_value, dynamodb_value, key_name)
        elif isinstance(local_value, list):
            if local_value and isinstance(local_value[0], dict):
                local_value = [", ".join(f"{k}:{v}" for k, v in sorted(dic.items())) for dic in local_value]
                dynamodb_value = [", ".join(f"{k}:{v}" for k, v in sorted(dic.items())) for dic in dynamodb_value]
            if not dynamodb_value:
                dynamodb_value = []
            diffs = []
            if _inserts := (set(local_value) - set(dynamodb_value)):
                diffs += [f"{key_name}[*]: _ -> {_value}" for _value in _inserts]
            if _deletes := (set(dynamodb_value) - set(local_value)):
                diffs += [f"{key_name}[*]: {_value} -> _" for _value in _deletes]
            if not diffs and local_value != dynamodb_value:
                diffs += [
                    f"{key_name}[{idx}]: {_db_value} -> {_local_value}"
                    for idx, (_db_value, _local_value) in enumerate(zip(dynamodb_value, local_value))
                    if _db_value != _local_value
                ]
            return "\n".join(diffs)

        if local_value == dynamodb_value:
            return None
        if local_value is None:
            return f"{key_name}: {dynamodb_value} -> _"
        if dynamodb_value is None:
            return f"{key_name}: _ -> {local_value}"
        return f"{key_name}: {dynamodb_value} -> {local_value}"


def create_parser():
    parser = argparse.ArgumentParser(description="")
    parser.add_argument(
        "--dry_run",
        action="store_true",
        default=False,
        help="If true, only simulation without actual insertion into DynamoDB",
    )

    return parser


def main() -> None:
    parser = create_parser()
    args = parser.parse_args()
    uploader = DynamoDBUploader(args.dry_run)
    uploader()


if __name__ == "__main__":
    main()
