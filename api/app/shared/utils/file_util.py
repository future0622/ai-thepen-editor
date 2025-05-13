import os
import shutil
import uuid
import zipfile
from io import BytesIO
from typing import List

from app.types.const import TMP_FOLDER_PREFIX

async def create_tmp_folder() -> str:
    """一時フォルダを作成し、そのパスを返す"""
    tmp_folder_id = str(uuid.uuid4())
    tmp_folder_path = f"{TMP_FOLDER_PREFIX}_{tmp_folder_id}"
    # 一時フォルダの作成
    os.makedirs(tmp_folder_path)
    return tmp_folder_path

async def rm_tmp_folder(folder: str):
    """一時フォルダを削除する"""
    shutil.rmtree(folder, ignore_errors=True)

async def write_zip(filepaths: List[str]) -> BytesIO:
    """指定されたファイルパスのリストからZIPファイルを作成し、BytesIOオブジェクトとして返す"""
    zip_buffer = BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for output_filepath in filepaths:
            zip_file.write(output_filepath)

    zip_buffer.seek(0)
    return zip_buffer