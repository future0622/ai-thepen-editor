from app.routers.v1 import image_router, item_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 許可したいオリジンを指定
    allow_credentials=True,
    allow_methods=["*"],  # 許可するHTTPメソッド (GET, POST など)
    allow_headers=["*"],  # 許可するHTTPヘッダー
)

app.include_router(item_router.router)
app.include_router(image_router.router)


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/healthz")
def read_root():
    return "OK"
