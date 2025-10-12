import logging
from pathlib import Path

import pandas as pd

from lib.dynamodb import DynamoDBOperator

ROOT_DIR = Path(__file__).parent
DATA_DIR = ROOT_DIR / "data"

handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(message)s"))
logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)
logger.addHandler(handler)


class DynamoDBDownloader:
    def __init__(self) -> None:
        self.db_user = DynamoDBOperator(table_name="userDB")
        self.db_model = DynamoDBOperator(table_name="modelDB")
        self.db_group = DynamoDBOperator(table_name="groupDB")
        self.db_tag = DynamoDBOperator(table_name="tagDB")
        self.db_func = DynamoDBOperator(table_name="funcDB")

        self.tsv_path_user = DATA_DIR / "user.tsv"
        self.tsv_path_model = DATA_DIR / "model.tsv"
        self.tsv_path_group = DATA_DIR / "group.tsv"
        self.tsv_path_tag = DATA_DIR / "tag.tsv"
        self.tsv_path_func = DATA_DIR / "func.tsv"

    def __call__(self) -> None:
        """tagDB, userDB, funcDB, groupDB, modelDB の値を TSV へ反映する"""
        self.download_tag_db()
        self.download_user_db()
        self.download_func_db()
        df_model = self.download_model_db()
        self.download_group_db(df_model)  # model と依存関係あり

    def download_user_db(self) -> None:
        """userDB の値を TSV へ反映する"""
        rows = self.db_user.read_all()
        df = pd.DataFrame(rows)

        # --- 以降、TSV に吐き出すための順番を整える作業 ---
        # 列のソート
        known_col_names = ["user_id", "team_name"]
        unknown_col_names = set(df.columns) - set(known_col_names)
        ordered_col_names = known_col_names + sorted(unknown_col_names)

        # 行のソート
        df["__domain__"] = df["user_id"].apply(lambda x: x.split("@")[1] if "@" in x else x)
        df = df.sort_values(["team_name", "__domain__", "user_id"], ascending=[True, False, True])
        df.pop("__domain__")
        df = df.reset_index()

        # 出力
        df.to_csv(self.tsv_path_user, columns=ordered_col_names, index=False, sep="\t")

    def download_model_db(self) -> pd.DataFrame:
        """modelDB の値を TSV へ反映する"""
        rows = self.db_model.read_all()
        df = pd.DataFrame(rows)

        # params を平坦化する
        data = []
        for row in df.to_dict(orient="records"):
            params = row.pop("params")
            data.append(row | params)
        df = pd.DataFrame(data)  # 上書き

        list_type_columns = [col_name for col_name, val in df.iloc[0].to_dict().items() if isinstance(val, list)]

        # list 形式はカンマ区切りの string に直す
        for list_col in list_type_columns:
            df[list_col] = df[list_col].apply(lambda x: ",".join(x) if isinstance(x, list) else "")

        # --- 以降、TSV に吐き出すための順番を整える作業 ---
        # 列のソート
        known_col_names = [
            "model_type",
            "model_id",
            "display_name",
            "file_name",
            "artist",
            "title",
            "checkpoint_file_name",
            "trigger_words",
            "artist_order",
            "title_order",
            "model_order",
            "feature_tags",
        ]
        unknown_col_names = set(df.columns) - set(known_col_names)
        ordered_col_names = known_col_names + sorted(unknown_col_names)

        # 行のソート
        df = df.sort_values(
            ["model_type", "artist_order", "title_order", "model_order"],
            ascending=[True, True, True, True],
        ).reset_index()

        # 出力
        df.to_csv(self.tsv_path_model, columns=ordered_col_names, index=False, sep="\t")

        return df

    def download_group_db(self, df_model: pd.DataFrame) -> None:
        """groupDB の値を TSV へ反映する"""
        rows = self.db_group.read_all()
        df = pd.DataFrame(rows)

        # target_models を平坦化する
        df_explode = df.explode("target_models")
        data = []
        for row in df_explode.to_dict(orient="records"):
            target_models = row.pop("target_models")
            data.append(row | target_models)
        df_explode = pd.DataFrame(data)  # 上書き

        # df_model とマージしてチーム名とアーティスト名だけに絞り重複排除
        df_merge = pd.merge(df_explode, df_model, on=["model_type", "model_id"], how="left")[["team_name", "artist"]]
        df_merge = df_merge.query("team_name != 'admin'")  # admin は削除
        df_merge = df_merge[["team_name", "artist"]].drop_duplicates()

        # artist をカラム区切りの String にし artist_names へ rename
        df_agg = df_merge.groupby("team_name").agg(lambda x: ",".join(x)).reset_index()
        df_agg = df_agg.rename({"artist": "artist_names"}, axis=1)

        # 元の DB とくっつける
        df.pop("target_models")
        df = pd.merge(df, df_agg, on=["team_name"], how="left")

        # 行のソート
        df = df.sort_values(["team_name", "artist_names"], ascending=[True, True]).reset_index(drop=True)

        # 列のソート
        known_col_names = ["team_name", "artist_names"]
        unknown_col_names = set(df.columns) - set(known_col_names)
        ordered_col_names = known_col_names + sorted(unknown_col_names)

        # 出力
        df.to_csv(self.tsv_path_group, columns=ordered_col_names, index=False, sep="\t")

    def download_tag_db(self) -> None:
        """tagDB の値を TSV へ反映する"""
        rows = self.db_tag.read_all()
        df = pd.DataFrame(rows)

        # --- 以降、TSV に吐き出すための順番を整える作業 ---
        # 列のソート
        known_col_names = ["tag_name_en", "character", "tag_name_ja"]
        unknown_col_names = set(df.columns) - set(known_col_names)
        ordered_col_names = known_col_names + sorted(unknown_col_names)

        # 行のソート
        df = df.sort_values(["tag_name_en", "character", "tag_name_ja"], ascending=[True, True, True]).reset_index()

        # 出力
        df.to_csv(self.tsv_path_tag, columns=ordered_col_names, index=False, sep="\t")

    def download_func_db(self) -> None:
        """funcDB の値を TSV へ反映する"""
        rows = self.db_func.read_all()
        df = pd.DataFrame(rows)

        # 列のソート
        known_col_names = ["func_id", "func_name"]
        unknown_col_names = set(df.columns) - set(known_col_names)
        ordered_col_names = known_col_names + sorted(unknown_col_names)

        # 行のソート
        df = df.sort_values(["func_id"], ascending=[True]).reset_index(drop=True)

        # 出力
        df.to_csv(self.tsv_path_func, columns=ordered_col_names, index=False, sep="\t")


def main() -> None:
    uploader = DynamoDBDownloader()
    uploader()


if __name__ == "__main__":
    main()
