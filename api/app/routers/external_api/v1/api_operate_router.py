import json
from collections import defaultdict
from typing import Annotated, Optional
from app.shared.utils.file_util import create_tmp_folder, rm_tmp_folder
from fastapi import (APIRouter, BackgroundTasks, File, Form, UploadFile, Security)
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel, Field
from app.infrastructure.dynamodb import DynamoDBOperator
from app.types.custom_enum import ControlNetModelEnum, ScaleEnum
from app.routers.dependencies import auth, generating_service, upscale_service, face_inpaint_service, shading_service
from app.shared.utils.file_util import write_zip
from app.types.db_schemas import ModelDBSchema

user_db = DynamoDBOperator(table_name="userDB", region_name="ap-northeast-1")
group_db = DynamoDBOperator(table_name="groupDB", region_name="ap-northeast-1")
model_db = DynamoDBOperator(table_name="modelDB", region_name="ap-northeast-1")

class MLModelParamsPerType(BaseModel):
    model_config = {"protected_namespaces": ()}

    model_type: str = Field(description="モデルのタイプ", examples=["loras", "controlnet"])
    model_params: list[ModelDBSchema] = Field(description="タイプに合致するモデルパラメータのリスト")

class FetchAvailableModelsResponseBodySuccessful(BaseModel):
    """/api/v1/fetch_available_models/... の endpoint に対する Response (HTTP Status Code = 200)"""

    available_models: list[MLModelParamsPerType] = Field(default_factory=list)

class FetchAvailableModelsResponseBodyFail(BaseModel):
    """/api/v1/fetch_available_models/... の endpoint に対する Response (HTTP Status Code = 500)"""

    error_message: str = Field(description="エラーメッセージ")
    error_cause: str = Field(description="エラーの原因")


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
    lora_model: Annotated[str, Form(description="LoRAモデル")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1.0,
    lora_strength: Annotated[float, Form(description="LoRAの強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 100000000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Annotated[Optional[str], Form(description="ネガティブプロンプト")] = None,
    place_in_panel: Annotated[bool, Form(description="パネルに配置するか")] = True,
    boldness: Annotated[float, Form(description="線の太さ")] = 1.0,
    cropped_area_json: Annotated[Optional[str], Form(description="クロップ領域のJSON")] = None,
    default_tags: Annotated[Optional[str], Form(description="デフォルトタグ")] = None,
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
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
    - **boldness**: 線の太さ
    - **cropped_area_json**: クロップ領域のJSON
    - **default_tags**: デフォルトタグ
    - **NL_mode**: NLモードを使用するか
    """

    tmp_folder_path = await create_tmp_folder()
    try:
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []
        default_tags_list = default_tags.split(",") if default_tags is not None else []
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
            prompts=prompt or "",
            negative_prompt_tags=negative_prompt_tags,
            place_in_panel=place_in_panel,
            boldness=boldness,
            cropped_int_area=cropped_int_area,
            checkpoint_file_name=None,
            lora_file_name=None,
            lora_model=lora_model,
            default_tags_list=default_tags_list,
            NL_mode=NL_mode,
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



@router.post(
    path="/partial_correction",
    summary="部分修正",
    description="画像の部分修正を行うAPI。指定された領域の顔を修正し、結果を返します。",
    response_description="修正された画像ファイルと設定のzip",
    response_class=StreamingResponse,
    responses={
        200: {
            "description": "修正された画像ファイルと設定のzip",
            "content": {
                "application/zip": {
                    "example": {
                        "filename": "fixed_images.zip",
                        "content_type": "application/zip",
                    }
                }
            }
        },
    }
)
async def operate_partial_correction(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verifyAPI)],
    upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
    control_net_model: Annotated[str, Form(description="コントロールネットのモデル")],
    lora_model: Annotated[str, Form(description="LoRAモデル")],
    points: Annotated[str, Form(description="修正対象の座標ポイント([x1, y1, x2, y2, ...]形式)")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1,
    lora_strength: Annotated[float, Form(description="LoRAの強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 100000000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    ref_image: Annotated[Optional[UploadFile], File(description="参照画像ファイル")] = None,
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Annotated[Optional[str], Form(description="ネガティブプロンプト")] = None,
    place_in_panel: Annotated[bool, Form(description="パネルに配置するか")] = True,
    boldness: Annotated[float, Form(description="線の太さ")] = 1.0,
    cropped_area_json: Annotated[Optional[str], Form(description="クロップ領域のJSON")] = None,
    default_tags: Annotated[Optional[str], Form(description="デフォルトタグ")] = None,
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
) -> StreamingResponse:
    """
    画像の部分修正を行うAPI。指定された領域を修正し、結果を返します。
    - **upload_file**: 処理する画像ファイル
    - **control_net_model**: コントロールネットのモデル
    - **lora_model**: LoRAモデル
    - **points**: 修正対象の座標ポイント([x1, y1, x2, y2, ...]形式)
    - **control_net_strength**: コントロールネットの強度
    - **lora_strength**: LoRAの強度
    - **seed_value**: シード値
    - **num**: 生成する画像の数
    - **ref_image**: 参照画像ファイル
    - **prompt**: プロンプト
    - **negative_prompt**: ネガティブプロンプト
    - **place_in_panel**: パネルに配置するか
    - **boldness**: 線の太さ
    - **cropped_area_json**: クロップ領域のJSON
    - **default_tags**: デフォルトタグ
    - **NL_mode**: NLモードを使用するか
    """

    tmp_folder_path = await create_tmp_folder()
    try:
        int_points: list[int] = json.loads(points)
        default_tags_list = default_tags.split(",") if default_tags is not None else []
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []

        ref_image_file_data = ref_image.file if ref_image is not None else None
        ref_image_filename = ref_image.filename if ref_image is not None else None

        if cropped_area_json is not None:
            cropped_area: list[float] = json.loads(cropped_area_json)
            cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        else:
            cropped_int_area = None

        output_filepaths = await face_inpaint_service.face_inpaint(
            file_data=upload_file.file,
            file_name=upload_file.filename,
            tmp_folder_path=tmp_folder_path,
            num=num,
            points=int_points,
            control_net_model=control_net_model,
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            prompts=prompt or "",
            negative_prompt_tags=negative_prompt_tags,
            boldness=boldness,
            place_in_panel=place_in_panel,
            cropped_int_area=cropped_int_area,
            ref_image_file_data=ref_image_file_data,
            ref_image_filename=ref_image_filename,
            lora_model=lora_model,
            default_tags_list=default_tags_list,
            NL_mode=NL_mode,
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=fixed_images.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post(
    path="/shading",
    summary="陰影推定",
    description="陰影を推定する API。入力画像のキャラの陰影を推定して出力します。",
    response_description="生成された画像ファイルと設定のzip",
    response_class=StreamingResponse,
    responses={
        200: {
            "description": "生成された画像ファイルと設定のzip",
            "content": {
                "application/zip": {
                    "example": {
                        "filename": "shading_images.zip",
                        "content_type": "application/zip",
                    }
                }
            }
        },
    }
)
async def operate_shading(
        background_tasks: BackgroundTasks,
        auth0_user_id: Annotated[str, Security(auth.verifyAPI)],
        upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepaths = await shading_service.shading(
            file_data=upload_file.file,
            file_name=upload_file.filename,
            tmp_folder_path=tmp_folder_path,
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=shading_images.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.get(
    path="/fetch_available_models/{user_id}",
    summary="利用可能なモデルの取得",
    description="利用可能なモデルを取得するAPI。指定されたユーザIDに基づいて、利用可能なモデルのリストを返します。",
    response_description="利用可能なモデルのリスト",
    responses={
        200: {"model": FetchAvailableModelsResponseBodySuccessful, "description": "Successful Response"},
        500: {"model": FetchAvailableModelsResponseBodyFail, "description": "Internal Server Error"},
    },
)
async def fetch_available_models(
    user_id: str,
    auth0_user_id: Annotated[str, Security(auth.verifyAPI)],
) -> FetchAvailableModelsResponseBodySuccessful:
    response = FetchAvailableModelsResponseBodySuccessful()

    # (1) extract team_name from user_id
    try:
        user_group = user_db.read(key={"user_id": user_id})
        if user_group:
            team_name = user_group.get("team_name", "other")
        else:
            team_name = "other"

        if team_name == "admin":
            # skip: (2) extract target_models from team_name

            # (3) extract model_params from list of model_ids
            model_params = model_db.read_all()

        else:
            # (2) extract target_models from team_name
            group_models = group_db.read(key={"team_name": team_name})

            if not group_models:
                return response

            target_models = group_models.get("target_models")
            if not target_models:
                return response

            # (3) extract model_params from list of model_ids
            model_params = model_db.reads(keys=target_models)

        # extract model parameters
        model_params_per_type = defaultdict(list)

        for model_param in model_params:
            if model_type := model_param.get("model_type"):
                model_params_per_type[model_type].append(ModelDBSchema(**model_param))

        response.available_models = [
            MLModelParamsPerType(model_type=model_type, model_params=model_params) for model_type, model_params in model_params_per_type.items()
        ]

        return response
    except Exception as e:
        raise e
