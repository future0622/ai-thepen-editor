# パラメータストア (System Manager パラメータストア)

## 概要

Pen-Editor 内で手動で運用するパラメータについて取りまとめた Directory

## パラメータ一覧

|パラメータ名|利用先|概要|例|
|---|---|---|---|
|/POPUP/MESSAGE|ポップアップ表示|ポップアップで表示するメッセージ|"2025/07/18 12:00 から翌日の 8:00 までモデルの作業により画面がロックされます。"|
|/POPUP/ENABLE_DISPLAY|ポップアップ表示|ポップアップを表示するかどうか ("1" なら表示)|"0"|
|/POPUP/LOCK_TIME_BEGIN|ポップアップ表示|画面をロックする開始時刻。yyyy-mm-dd hh:mm:ss 形式で記載する (ロックしない場合は過去の日付を指定)|"2030-01-01 22:30:00"|
|/POPUP/LOCK_TIME_END|ポップアップ表示|画面をロックする終了時刻。yyyy-mm-dd hh:mm:ss 形式で記載する (ロックしない場合は過去の日付を指定)|"2030-01-02 05:00:00"|

## パラメータの更新方法について

### 手動更新

AWS コンソールから System Manager > パラメータストアを選択し、対象のパラメータを選択して「編集」ボタンを押して編集する。

![console_system_manager](./img/ssm_params_1.png)
![console_parameter_store](./img/ssm_params_2.png)
![console_edit_parameter](./img/ssm_params_3.png)

### 自動更新

1. アクセスポータルから admin のアクセスキーを取得して設定しておく
2. 必要な Python Package を Install する (すでに Install 済みの場合は不要)
   ```sh
   $ pip install boto3
   ```
3. [data](./data) 配下のファイルを更新する (ディレクトリ-ファイル名の大文字がそのまま変数名となる)
4. 以下を実行
   ```sh
   $ python update.py
   ```

#### 動作確認

以下を実行する

```sh
$ curl https://api.pen-editor.com/v1/popup/status
```

#### 関連リンク

- [開発 docs](https://docs.google.com/document/d/12t_71ksBiGDHU39hmS0X976jnYaLeMWW3PhGXTZN_xc/edit?tab=t.0)
