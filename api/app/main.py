import os
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.external_api.v1 import api_operate_router
from app.routers.v1 import operate_router, db_router, popup_router, job_router, storage_router

sys.path.append(os.path.join(os.path.dirname(__file__), "submodules/peneditor"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 許可したいオリジンを指定
    allow_credentials=True,
    allow_methods=["*"],  # 許可するHTTPメソッド (GET, POST など)
    allow_headers=["*"],  # 許可するHTTPヘッダー
)

app.include_router(operate_router.router, include_in_schema=False)
app.include_router(api_operate_router.router, tags=["外部API処理"])
app.include_router(db_router.router, include_in_schema=False)
app.include_router(popup_router.router, include_in_schema=False)
app.include_router(job_router.router, include_in_schema=False)
app.include_router(storage_router.router, include_in_schema=False)


@app.get("/", include_in_schema=False)
def read_root():
    return {"Hello": "World"}


@app.get("/healthz", include_in_schema=False)
def read_root():
    return "OK"
