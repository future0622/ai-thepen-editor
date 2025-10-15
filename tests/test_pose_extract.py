import os
import time
from pathlib import Path

import requests

# テスト対象のエンドポイント
API_URL = "http://localhost:8000/v1/operate/pose-extract"

# テスト用の画像ファイルパス（テスト用の画像ファイルを用意してください）
TEST_OUT_DIR = Path(__file__).parent / "output"
TEST_DATA_DIR = Path(__file__).parent / "data"
IMAGE_PATH = TEST_DATA_DIR / "test_image.png"  # テスト用の画像ファイルのパスを指定


def test_pose_extract():
    # ファイルが存在するか確認
    if not os.path.exists(IMAGE_PATH):
        print(f"エラー: テスト画像ファイル {IMAGE_PATH} が見つかりません")
        return
    
    # リクエストパラメータの設定
    files = {
        'upload_file': (os.path.basename(IMAGE_PATH), open(IMAGE_PATH, 'rb'), 'image/png')
    }
    
    data = {
        'auth0_user_id': 'test_user',
        'return_fbx': 'true',
        'return_glb': 'true',
        'model_name': 'ControlBody_v2_sd_v2=0.0.fbx',
        'append_job_id': 'true'
    }
    
    # POSTリクエストを送信
    try:
        start_time = time.time()
        response = requests.post(API_URL, files=files, data=data)
        end_time = time.time()
        print(f"レスポンス時間: {end_time - start_time} 秒")
        
        # レスポンスのステータスコードを確認
        if response.status_code == 200:
            # 成功した場合、ZIPファイルを保存
            output_path = TEST_OUT_DIR / "pose_extract_result.zip"
            with open(output_path, 'wb') as f:
                f.write(response.content)
            print(f"成功: ポーズ抽出結果を {output_path.absolute()} に保存しました")
        else:
            print(f"エラー: ステータスコード {response.status_code}")
            print(f"レスポンス: {response.text}")
    except Exception as e:
        print(f"エラー: {str(e)}")
    finally:
        # ファイルハンドルを閉じる
        files['upload_file'][1].close()


if __name__ == "__main__":
    test_pose_extract()
