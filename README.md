# PEN Editor App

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
