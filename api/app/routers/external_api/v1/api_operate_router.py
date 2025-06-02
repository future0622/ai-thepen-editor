import json
from typing import Annotated, Optional
from app.shared.utils.file_util import create_tmp_folder, rm_tmp_folder
from fastapi import (APIRouter, BackgroundTasks, File, Form, UploadFile, Security)
from fastapi.responses import FileResponse, StreamingResponse
from app.types.enum import ControlNetModelEnum, LoraModelEnum, ScaleEnum
from app.routers.dependencies import auth, generating_service, upscale_service
from app.shared.utils.file_util import write_zip


router = APIRouter(
    prefix="/api/v1/operate",
    responses={
        404: {"description": "Not found"},
        400: {"description": "Bad request"},
        500: {"description": "Internal server error"}
    },
)


@router.post(
    path="/upscale",
    summary="画像拡大",
    description="画像を拡大するAPI。指定された倍率で拡大し、結果を返します。",
    response_description="拡大後の画像ファイル",
    response_class=FileResponse,
    responses={
        200: {
            "description": "拡大後の画像ファイル",
            "content": {
                "image/png": {
                    "example": {
                        "filename": "upscaled_image.png",
                        "content_type": "image/png",
                    }
                }
            }
        },
    }
)
async def operate_upscale(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verifyAPI)],
    upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
    scale: Annotated[ScaleEnum, Form(description="拡大倍率（2, 4, 8のいずれか）")] = ScaleEnum.SCALE_2X.value,
) -> FileResponse:
    """
    画像を拡大するAPI。指定された倍率で拡大し、結果を返します。
    - **upload_file**: 処理する画像ファイル
    - **scale**: 拡大倍率（2, 4, 8のいずれか）
    """

    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepath = await upscale_service.upscale(upload_file.file, upload_file.filename, tmp_folder_path, scale.value)
        return FileResponse(path=output_filepath)
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post(
    path="/generating",
    summary="画像生成",
    description="画像を生成するAPI。指定されたモデルで生成し、結果を返します。",
    response_description="生成された画像ファイルと設定のzip",
    response_class=StreamingResponse,
    responses={
        200: {
            "description": "生成された画像ファイルと設定のzip",
            "content": {
                "application/zip": {
                    "example": {
                        "filename": "generated_images.zip",
                        "content_type": "application/zip",
                    }
                }
            }
        },
    }
)
async def operate_generating(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verifyAPI)],
    upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
    control_net_model: Annotated[ControlNetModelEnum, Form(description="コントロールネットのモデル")],
    lora_model: Annotated[LoraModelEnum, Form(description="LoRAモデル")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1.0,
    lora_strength: Annotated[float, Form(description="LoRAの強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 100000000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Annotated[Optional[str], Form(description="ネガティブプロンプト")] = None,
    place_in_panel: Annotated[bool, Form(description="パネルに配置するか")] = True,
    boldness: Annotated[float, Form(description="強調度")] = 1.0,
    cropped_area_json: Annotated[Optional[str], Form(description="クロップ領域のJSON")] = None,
) -> StreamingResponse:
    """
    画像を生成するAPI。指定されたモデルで生成し、結果を返します。
    - **upload_file**: 処理する画像ファイル
    - **control_net_model**: コントロールネットのモデル
    - **lora_model**: LoRAモデル
    - **control_net_strength**: コントロールネットの強度
    - **lora_strength**: LoRAの強度
    - **seed_value**: シード値
    - **num**: 生成する画像の数
    - **prompt**: プロンプト
    - **negative_prompt**: ネガティブプロンプト
    - **place_in_panel**: パネルに配置するか
    - **boldness**: 強調度
    - **cropped_area_json**: クロップ領域のJSON
    """

    tmp_folder_path = await create_tmp_folder()
    try:
        prompt_tags = prompt.split(",") if prompt is not None else []
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []
        if cropped_area_json is not None:
            cropped_area: list[float] = json.loads(cropped_area_json)
            cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        else:
            cropped_int_area = None
        # TODO: LoRA モデルのファイル名と checkpoint 名を受け取れるようにする
        output_filepaths = await generating_service.generating(
            file_data=upload_file.file,
            file_name=upload_file.filename,
            tmp_folder_path=tmp_folder_path,
            num=num,
            control_net_model=control_net_model.value,
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            prompt_tags=prompt_tags,
            negative_prompt_tags=negative_prompt_tags,
            place_in_panel=place_in_panel,
            boldness=boldness,
            cropped_int_area=cropped_int_area,
            checkpoint_file_name=None,
            lora_file_name=None,
            lora_model=lora_model.value,
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=generated_images.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)