# PEN editor App

## 概要

Pen Editor におけるフロントエンド・バックエンド・インフラを実装するためのリポジトリ

```
.
├── front               # フロントエンド
│  └── src              # フロントエンドのメイン実装
├── api                 # バックエンド
│  ├── app              # バックエンド API のメイン実装
│  └── submodules       # pen-editor-python-sdk などの submodule
├── cdk                 # インフラ (aws-cdk)
│  ├── bin/cdk.ts       # cdk stack を取りまとめる本体
│  ├── lib              # cdk の各 stack を実装
│  └── task-definitions # dev/prod の CICD や deploy などで利用
├── admin-manual-tools  # admin 権限を利用して手動でインフラを管理する
│   ├── db              # DynamoDB の管理
│   └── parameters      # System Manager パラメータストアの管理
├── docs                # ドキュメント群
├── misc                # 実行スクリプトなど
└── tests               # テスト
```

## 事前準備

### 必要なパッケージの install

- Docker
    - windows: https://docs.docker.jp/desktop/install/windows-install.html を参照
    - macOS: https://docs.docker.jp/desktop/install/mac-install.html を参照
- biome
    - フロントエンドおよびインフラを実装する際に利用
    - https://biomejs.dev/ja/guides/manual-installation/ を参照
    ```bash
    # macOS
    $ brew install biome
    ```

### env ファイルの作成と環境変数の設定

- `.env.local` を `.env` というファイル名でコピー
- 各変数の値は、他の開発者から教えてもらうか github の Settings > Environments から参照
- 以下を実行
    ```bash
    $ source .env

    # 上記がうまく行かない場合、以下を実行
    $ cat .env | grep -v '^#' | grep -v '^$' | sed 's/^/export /' | bash
    ```

## 開発方法

### フロントエンド

[front 配下の README.md](front/README.md) を参照。

### バックエンド

[api 配下の README.md](api/README.md) を参照。

また、AI による画像処理を実施するとき、カスタムで hosting している ComfyUI を利用しているため、ローカルから Backend API の動作確認を行う場合、以下の手順で ComfyUI Server
に接続する必要がある。

1. [custom-comfyui の REAMDE](https://github.com/thepen-inc/custom-comfyui/blob/main/README.md#comfyui-ec2-%E3%82%A4%E3%83%B3%E3%82%B9%E3%82%BF%E3%83%B3%E3%82%B9%E3%81%B8%E3%81%AE%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9%E6%96%B9%E6%B3%95)
   の手順に従って SSH トンネルで ComfyUI Server に接続
2. Docker から接続するために、環境変数を `COMFYUI_SERVER_ADDRESS=gateway.docker.internal:8188` にして実行

※ 外部 API 用の Redoc 作成については [docs/how_to_create_redoc.md](docs/how_to_create_redoc.md) を参照。

### インフラ

[cdk 配下の README.md](cdk/README.md) を参照

## 実行方法

- 初期設定として submodule の sync を以下で実行
    ```bash
    $ git submodule sync
    $ git submodule update --init --recursive
    ```

- docker container を立ち上げ
    ```bash
    $ docker network create pen-editor_common_link
    $ docker-compose up --build
    ```

## CI/CD とデプロイ方法

- dev: https://dev.pen-editor.com/
- prod: https://pen-editor.com/

デプロイは github Actions から手動実行も可能な上、以下の条件で CI/CD を構築済み

### 共通

|対象|deploy 方法|
|---|---|
|biome linter|以下のいずれか<ul><li>main branch への PR 作成</li><li>main branch への PR マージ</li></ul>|

### dev

|対象|deploy 方法|
|---|---|
|フロント / バックエンド deploy|PR を main ブランチにマージ or main ブランチに直接 push|
|CDK Diff| main branch への PR 作成 (CDK に差分あるときのみ) |
|CDK Deploy|以下のいずれか<ul><li>main branch への PR マージ (CDK に差分あるときのみ) </li><li>`cdk/dev/` から始まるタグ名でタグ打ち (e.g. `cdk/dev/20251013`)</li></ul> |

### prod

|対象|deploy 方法|
|---|---|
|フロント / バックエンド deploy|以下のいずれか<ul><li>`v` から始まるタグ名でタグ打ち</li><li>`make release` コマンドを実行</li></ul>|
|CDK Diff|以下のいずれか<ul><li>main branch への PR 作成</li><li>main branch への PR マージ</li></ul>|
|CDK Deploy|`cdk/prod/` から始まるタグ名で main branch にタグ打ち (e.g. `cdk/prod/20251013`)|

※ PR を作成した場合、CI で formatter が実行される。ローカルで formatter を実行する場合は `make fmt-fix` を実行。

## 環境変数の新規追加

1. Github の Settings からサイドバーにある「Environments」を選択し、編集したい環境名 (`dev` or `prod`) を選択
2. Environment variables から「Add environment variable」をクリックし、変数を登録
    - ![docs/img/github-vars](./docs/img/github-vars.png)

3. 以下のスクリプトを編集
    - [.github/workflows/cdk-diff-dev.yml](./.github/workflows/cdk-diff-dev.yml)
    - [.github/workflows/cdk-diff-prod.yml](./.github/workflows/cdk-diff-prod.yml)
    - [.github/workflows/cdk-deploy-dev.yml](./.github/workflows/cdk-deploy-dev.yml)
    - [.github/workflows/cdk-deploy-prod.yml](./.github/workflows/cdk-deploy-prod.yml)
    - [.github/actions/cdk-diff/action.yml](./.github/actions/cdk-diff/action.yml)
    - [.github/actions/cdk-deploy/action.yml](./.github/actions/cdk-deploy/action.yml)
    - [cdk/lib/backend-stack.ts](./cdk/lib/backend-stack.ts)
    - [cdk/task-definitions/dev.json](./cdk/task-definitions/dev.json)
    - [cdk/task-definitions/prod.json](./cdk/task-definitions/prod.json)

## Tech Stack

### Front

- React
- TypeScript
- Vite
- Recoil
- Material-UI

### Backend

- Python
- FastAPI

### Infrastructure

- AWS CDK
- TypeScript

### Middleware

- Auth0
