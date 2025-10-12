# データベース (DB)

## 概要

Pen-Editor 内で利用する DB について取りまとめた Directory

## DB 一覧

|テーブル物理名|アーキテクチャ|利用先|概要|データ管理方法|
|---|---|---|---|---|
|userDB|DynamoDB|[モデルアクセス制御](#モデルアクセス制御)|どのユーザーがどのグループに所属しているのか管理するための DB|手動による挿入またはスクリプトによる自動挿入|
|groupDB|DynamoDB|[モデルアクセス制御](#モデルアクセス制御)|どのグループがどのモデルを利用可能なのかを管理するための DB|手動による挿入またはスクリプトによる自動挿入|
|modelDB|DynamoDB|[モデルアクセス制御](#モデルアクセス制御)|モデルの表示名や参照先ファイル、パラメータなどを管理するための DB|手動による挿入またはスクリプトによる自動挿入|
|tagDB|DynamoDB|Feature Tag の画面表示名取得|英語のタグ名とキャラ名をキーとして、画面表示用の日本語タグ名を取得するための DB|手動による挿入またはスクリプトによる自動挿入|
|funcDB|DynamoDB|機能の表示/非表示と並び順|機能の表示名を格納する DB (並び順や表示/非表示は groupDB で管理)|手動による挿入またはスクリプトによる自動挿入|
|userJobOrderDB|DynamoDB|LoRA Fewshot Learning|ユーザーがどの Job を発火したのかを管理するための DB|自動更新|
|jobOrderDB|DynamoDB|LoRA Fewshot Learning|Job の状態や実行結果先などを格納するための DB|自動更新|
|loggingDB|DynamoDB|Qlean 操作ログ取得|ユーザーの操作ログを格納する DB (現在は Qlean 操作のみ対象)|自動更新|

ref. https://docs.google.com/spreadsheets/d/1A6OvgWk-GZIPS2fJY9q5WziQMKMGsTvG3A8hqyeR8Go/edit?gid=0#gid=0

## DB スキーマ

### userDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`user_id`|String|ユーザーを表す識別子。通常、個人のメールアドレスが用いられる|`example@thepen.co.jp`|
|Value|`team_name`|String|チーム名|`admin`|

### groupDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`team_name`|String|チーム名|`admin`|
|Value|`target_models`|List[Dict]|利用可能なモデル ID のリスト|`[{"model_type": "loras", "model_id": "newmadoka"}, {"model_type": "loras", "model_id": "newiwata"}]`|
|Value|`target_models.[*].model_type`|String|利用可能なモデルのタイプ|`loras`|
|Value|`target_models.[*].model_id`|String|利用可能なモデル ID|`newmadoka`|
|Value|`available_func_ids`|String|利用可能な func_id をカンマ区切りにしたもの|`fixing,generate_background,change_background_angle,image_searcher`|

### modelDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`model_type`|String|モデルのタイプ|`loras`|
|Sort Key|`model_id`|String|モデルの ID|`newmadoka`|
|Value|`display_name`|String|フロントで表示するモデル名|`新円`|
|Value|`file_name`|String|S3 に格納されているモデル名|`newmadoka_v3.1.safetensors`|
|Value|`params`|Dict|モデルのパラメータ（モデルのタイプによって中身は異なる）||
|Value|`params.artist`|String|作家名 (LoRA のみ)|`三田紀房`|
|Value|`params.title`|String|漫画名 (LoRA のみ)|`Dr. Eggs`|
|Value|`params.artist_order`|String|作家の表示順|`2`|
|Value|`params.title_order`|String|作品名の表示順|`3`|
|Value|`params.model_order`|String|モデルの表示順|`3`|
|Value|`params.checkpoint_file_name`|String|チェックポイントの S3 にあるファイル名 (LoRA のみ)|`mita_v3.6-merged.safetensors`|
|Value|`params.trigger_words`|String|プロンプトとして利用するタグリスト (カンマ区切り)|`a-sensei,1girl,solo`|
|Value|`params.feature_tags`|List[String]|特徴タグ|`['t-shirt', 'glasses']`|

### tagDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`tag_name_en`|String|英語タグ名|`short hair`|
|Sort Key|`character`|String|キャラクター名 (指定がなく共通の場合は `*` を入れてください)|`oomori`|
|Value|`tag_name_ja`|String|日本語タグ名|`短髪`|

### funcDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`func_id`|String|機能を識別するための ID|`color_generating`|
|Value|`func_name`|String|表示する機能名|`下塗り`|

### userJobOrderDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`user_id`|String|ユーザーを表す識別子 (メールアドレス)|`example@thepen.co.jp`|
|Value|`jobs`|List[Dict]|ジョブ一覧||
|Value|`jobs[*].job_order_id`|String|ジョブごとにユニークに設定される ID|`b08df6307cb848cf972ab3851270211a`|
|Value|`jobs[*].job_type`|String|ジョブの種類。現在は "lora_training" のみ|`lora_training`|

### jobOrderDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`job_order_id`|String|ジョブごとにユニークに設定される ID|`b08df6307cb848cf972ab3851270211a`|
|Value|`job_type`|String|ジョブの種類。現在は "lora_training" のみ|`lora_training`|
|Value|`status`|String|ジョブの状態。start, wait, processing, fail, success のいずれか|`start`|
|Value|`message`|String|ジョブに対するメッセージ (失敗理由なども含む)|`ValueError: xxx...`|
|Value|`execute_user_id`|String|ジョブを発火したユーザーID|`example@thepen.co.jp`|
|Value|`created_at`|String|job_order_id が登録された日時|`2025-08-15 21:15:30`|
|Value|`updated_at`|String|値が更新された日時|`2025-08-15 21:15:30`|
|Value|`details`|Dict|詳細||
|Value|`details.output_name`|String|出力名|`sample_v1.0.safetensors`|
|Value|`details.output_path`|String|S3 に格納された出力先（モデル）への Path（ない場合は空）|`s3://pen-editor-modeling/loras/custom_sample_v1.0.safetensors`|

### loggingDB

|Category|Column|Type|Description|Example|
|---|---|---|---|---|
|Primary Key|`logging_id`|String|ログを識別するための ID (ランダムでユニークな ID)|`d52894224ca84a0a96a9d79d8dcd6099`|
|Value|`datetime`|String|ログ格納時刻 (yyyy-mm-dd HH:MM:SS)|`2025-10-12 17:50:30`|
|Value|`user_id`|String|操作したユーザーID (通常個人のメールアドレスが用いられる)|`sample@thepen.co.jp`|
|Value|`api_name`|String|操作した API の名称|`image-search`|
|Value|`custom_log`|String|JSON 形式のカスタムログ|`{"image_id": "FYI07528039"}`|

## DB の構築方法

[cdk/lib/db-stack.ts](../cdk/lib/db-stack.ts) にて構築

## システム構成図

![architecture_overview.png](./img/architecture_overview.png)

## DB の操作について

### 手動更新

AWS コンソールから DynamoDB > 項目を探索 > 編集したいテーブルを選択し、「項目を作成」ボタンで作成する。

![console_dynamodb](./img/console_dynamodb.png)

### 自動更新

1. アクセスポータルから admin のアクセスキーを取得して設定しておく
2. 必要な Python Package を Install する (すでに Install 済みの場合は不要)
   ```sh
   $ pip install boto3 pandas termcolor
   ```
3. 以下を実行し、DynamoDB の値を [db/data](./data) の tsv ファイルへ反映する
   ```sh
   $ python download_db.py
   ```
4. [db/data](./data) 配下の各 DB の tsv ファイルを編集する
5. 以下を実行し、DynamoDB の値を [db/data](./data) の tsv ファイルの値へと更新する際のシミュレーションをする
    ```sh
    $ python update_db.py --dry_run
    ```
6. 問題なければ以下を実行し、そのまま更新
    ```sh
    $ python update_db.py
    ```

### 自動更新の注意点

- TSV ファイルの値をそのまま Upload するため、すでに DynamoDB に存在する項目を削除することはできません。
    - 値を削除したい場合は、手動更新で削除してください。
- dev / prod 環境で TSV ファイルを分けるということはしていないので、基本的には同じ TSV ファイルを参照して更新してください。

## DB の活用方法

<!--- 活用先が増えたらここに追記する --->

### モデルアクセス制御

#### 概要

Pen-Editor ユーザーごとに利用可能なモデルをコントロールする。

#### 処理の流れ

1. CloudFront は ログインユーザーのメールアドレス（ユーザー識別子）を Auth0 認証経由で取得し、Request Parameter に含めて Backend API へ HTTP GET Request を送る。
2. Backend API は 1 で受け取ったユーザー識別子に応じて、userDB -> groupDB -> modelDB と順にアクセスしユーザーの利用可能なモデルリストを取得して CloudFront に返却する。
    - user が DB に存在しない場合、`other` という team_name が使われる
3. CloudFront は 2 で受け取ったモデルリストを保持しつつ、画面に表示する。ユーザーは表示されたリストからモデルを選択し、処理を開始。CloudFront は保持していた DB から得た情報を Backend API へ HTTP POST Request して画像処理を実施する。

#### 動作確認

以下を実行する

```sh
$ curl https://api.pen-editor.com/v1/db/fetch_available_models/<ここにメールアドレスを入れる>

# 例)
$ curl https://api.pen-editor.com/v1/db/fetch_available_models/pxx.rai@gmail.com | jq
```

#### 関連リンク

- [開発 docs](https://docs.google.com/document/d/18-1YXRT9TK5DYjmcLOGYzNF86MfGmTQ5MCfsaIk3tjg/edit?tab=t.0#heading=h.mvmixbl01bx1)
- [DB スキーマ 構想](https://docs.google.com/spreadsheets/d/1A6OvgWk-GZIPS2fJY9q5WziQMKMGsTvG3A8hqyeR8Go/edit?gid=0#gid=0)
- [認証 ユーザー管理](https://docs.google.com/spreadsheets/d/1XNI6plaIwWG9J-M5qBTUDmL0bRIF7pPXFoayNO1rnkw/edit?gid=0#gid=0)
