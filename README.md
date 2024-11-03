# PEN editor App

## Requirements

```
$ brew install biome
```

## How To Run

1. Copy `.env.local` to `.env`, then change settings.

2. Run the following command.

```bash
$ docker network create pen-editor_common_link
$ docker-compose up --build
```

## How To Release Production
```bash
$ make release
```

### Note
If you want to connect the locally launched application to a custom comfyui server, follow the steps below.
1. Configure the network according to [README](https://github.com/thepen-inc/custom-comfyui/blob/main/docs/manual-ec2-setup.md#2-%E3%83%8D%E3%83%83%E3%83%88%E3%83%AF%E3%83%BC%E3%82%AF%E8%A8%AD%E5%AE%9A%E3%81%AE%E5%A4%89%E6%9B%B4)

2. set the value of the environment variable COMFYUI_SERVER_ADDRESS to gateway.docker.internal:8188 as below. 
`COMFYUI_SERVER_ADDRESS=gateway.docker.internal:8188` 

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
