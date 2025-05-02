import os
import sys

from app.routers.v1 import operate_router
from app.routers.v1 import api_operate_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

sys.path.append(os.path.join(os.path.dirname(__file__), "submodules/peneditor"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 許可したいオリジンを指定
    allow_credentials=True,
    allow_methods=["*"],  # 許可するHTTPメソッド (GET, POST など)
    allow_headers=["*"],  # 許可するHTTPヘッダー
)

app.include_router(operate_router.router)
app.include_router(api_operate_router.router)


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/healthz")
def read_root():
    return "OK"
