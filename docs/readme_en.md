# PEN editor App

## Requirements

```bash
$ brew install biome
```

## How To Run

1. Copy `.env.local` to `.env`, then change settings.
   1. Please obtain it from other development engineers

2. Run the following command.

```bash
$ docker network create pen-editor_common_link
$ git submodule sync && git submodule update --init --recursive
$ docker-compose up --build
```

## How To Release Development

When a PR is merged into main, it will be automatically deployed to the dev environment ([https://dev.pen-editor.com/](https://dev.pen-editor.com/)) via GitHub Actions.

## How To Release Production

```bash
$ make release
```

## CI/CD

When creating a PR, the formatter will run and block if there are errors.
To test locally, run `make fmt-fix`.

### Note

If you want to connect the locally launched application to a custom comfyui server, follow the steps below.

1. Configure the network according to [README](https://github.com/thepen-inc/custom-comfyui/blob/main/docs/manual-ec2-setup.md#2-%E3%83%8D%E3%83%83%E3%83%88%E3%83%AF%E3%83%BC%E3%82%AF%E8%A8%AD%E5%AE%9A%E3%81%AE%E5%A4%89%E6%9B%B4)

2. set the value of the environment variable COMFYUI_SERVER_ADDRESS to gateway.docker.internal:8188 as below.
   1. `COMFYUI_SERVER_ADDRESS=gateway.docker.internal:8188`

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

### Middleware

- Auth0
