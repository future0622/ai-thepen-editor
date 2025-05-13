
from io import BytesIO
from typing import List

from fastapi.responses import StreamingResponse

from app.shared.utils.file_util import write_zip

async def create_zip_response(filepaths: List[str], filename: str = "output.zip") -> StreamingResponse:
    """複数ファイルをZIPにまとめたレスポンスを作成"""
    zip_buffer = await write_zip(filepaths)
    headers = {
        "Content-Disposition": f"attachment; filename={filename}",
        "Content-Type": "application/zip",
    }
    return StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")