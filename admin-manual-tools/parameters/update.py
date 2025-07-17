from glob import glob
from pathlib import Path

import boto3

DATA_DIR = Path(__file__).parent.resolve() / "data"
REGION = "ap-northeast-1"

KNOWN_PARAMS_DESCRIPTION = {
    "/POPUP/MESSAGE": "ポップアップで表示するメッセージ",
    "/POPUP/ENABLE_DISPLAY": "ポップアップを表示するかどうか ('1'なら表示)",
    "/POPUP/LOCK_TIME_BEGIN": "画面をロックする開始時刻。yyyy-mm-dd hh:mm:ss 形式で記載する (ロックしない場合は過去の日付を指定)",
    "/POPUP/LOCK_TIME_END": "画面をロックする終了時刻。yyyy-mm-dd hh:mm:ss 形式で記載する (ロックしない場合は過去の日付を指定)",
}


def update_ssm_params(name: str, value: str) -> None:
    client = boto3.client('ssm', region_name=REGION)
    try:
        response = client.put_parameter(
            Name=name,
            Value=value,
            Type="String",
            Overwrite=True,
            Description=KNOWN_PARAMS_DESCRIPTION.get(name, ""),
        )
        print(f"[success] {name} (version: {response['Version']})")
        print(f"\tValue: {value}")
    except Exception as e:
        print(f"[fail] {name}")
        print(f"\t{e.__repr__()}")


def main() -> None:
    for file_path in glob(str(DATA_DIR / "**"), recursive=True):
        if Path(file_path).is_dir():
            continue

        file_path = Path(file_path)

        # create variable_name
        parent = str(file_path.parent).replace(str(DATA_DIR), "")
        variable_name = f"{parent}/{file_path.stem}".upper()

        variable_value = file_path.read_text().strip()
        update_ssm_params(variable_name, variable_value)


if __name__ == "__main__":
    main()
