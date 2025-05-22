# Documents

## API

Document 更新方法

1. openapi.yaml を作成する
    ```sh
    $ cd /path/to/pen-editor-app/api
    $ python -c "from app.main import app; import yaml; print(yaml.dump(app.openapi(), allow_unicode=True))" > ../docs/api/openapi.yaml
    ```
2. ローカルで確認する (以下を実行して [localhost:3000](http://localhost:3000) にアクセス)
    ```sh
    $ cd /path/to/pen-editor-app/docs/api
    $ docker run --rm -p 3000:80 -v $(pwd)/openapi.yaml:/usr/share/nginx/html/openapi.yaml --name redoc -e SPEC_URL=openapi.yaml redocly/redoc
    ```
