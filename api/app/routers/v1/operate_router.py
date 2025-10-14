import base64
import json
import os
import uuid
from datetime import datetime
from typing import Optional, Annotated
from zoneinfo import ZoneInfo

from fastapi import (APIRouter, BackgroundTasks, File, Form, UploadFile, Security)
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field

from app.infrastructure.dynamodb import DynamoDBOperator
from app.middlewares.authentication import VerifyToken
from app.services.change_background_angle_service import ChangeBackgroundAngleService
from app.services.chara_generating_service import CharaGeneratingService
from app.services.color_generating_service import ColorGeneratingService
from app.services.crop_service import CropService
from app.services.face_expression_service import FaceExpressionService
from app.services.face_inpaint_service import FaceInpaintService
from app.services.fixing_service import FixingService
from app.services.generate_background_service import GenerateBackgroundService
from app.services.generating_service import GeneratingService
from app.services.image_search_service import ImageSearcherService
from app.services.painting_service import PaintingService
from app.services.placing_service import PlacingService
from app.services.pose_extract_service import PoseExtractService
from app.services.shading_service import ShadingService
from app.services.tagging_service import TaggingService
from app.services.transparent_service import TransparentService
from app.services.upscale_service import UpscaleService
from app.shared.utils.file_util import create_tmp_folder, rm_tmp_folder, write_zip
from app.types.custom_enum import ControlNetModelEnum

auth = VerifyToken()
crop_service = CropService()
upscale_service = UpscaleService()
transparent_service = TransparentService()
tagging_service = TaggingService()
fixing_service = FixingService()
generating_service = GeneratingService()
color_generating_service = ColorGeneratingService()
painting_service = PaintingService()
face_inpaint_service = FaceInpaintService()
placing_service = PlacingService()
face_expression_service = FaceExpressionService()
pose_extract_service = PoseExtractService()
chara_generating_service = CharaGeneratingService()
image_searcher_service = ImageSearcherService()
generate_background_service = GenerateBackgroundService()
change_background_angle_service = ChangeBackgroundAngleService()
shading_service = ShadingService()

# Scheme for the Authorization header
token_auth_scheme = HTTPBearer()  # 👈 new code

router = APIRouter(
    prefix="/v1/operate",
    tags=["operate"],
    responses={404: {"description": "Not found"}},
)


# DB
logging_db = DynamoDBOperator(table_name="loggingDB", region_name="ap-northeast-1")


class CropResponseBody(BaseModel):
    file_data: str = Field(description="Base64エンコードされた画像データ")
    original_size: tuple[int, int] = Field(description="元の画像のサイズ")
    filename: str = Field(description="出力ファイル名")


class LoggingSchema(BaseModel):
    logging_id: str = Field(
        description="ログ識別用のランダムでユニークな ID",
        default=uuid.uuid4().hex
    )
    datetime: str = Field(
        description="発火時刻 (yyyy-mm-dd HH:MM:SS)",
        default=datetime.now(ZoneInfo("Asia/Tokyo")).strftime("%Y-%m-%d %H:%M:%S"),
    )
    user_id: str | None = Field(
        description="操作したユーザーID (通常は個人のメールアドレスが用いられる)",
        default=None,
    )
    api_name: str | None = Field(
        description="操作した API の名称",
        default=None,
    )
    custom_log: str | None = Field(
        description="JSON 形式のカスタムログ",
        default=None,
    )


@router.post("/crop")
async def operate_crop(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    crop_area: str | None = Form(None),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        if crop_area is not None:
            crop_area: list[float] = json.loads(crop_area)  # JSON文字列をリストに変換
            crop_area = tuple(int(abs(i)) for i in crop_area)
        output_filepath, original_size = await crop_service.crop(
            upload_file.file, upload_file.filename, tmp_folder_path, crop_area
        )
        print(f"output_filepath: {output_filepath}, original_size: {original_size}")

        with open(output_filepath, "rb") as f:
            file_data = f.read()

        file_base64 = base64.b64encode(file_data).decode("utf-8")

        return CropResponseBody(
            file_data=file_base64,
            original_size=original_size,
            filename=os.path.basename(output_filepath)
        )
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/upscale")
async def operate_upscale(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    scale: int = Form(...),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepath = await upscale_service.upscale(upload_file.file, upload_file.filename, tmp_folder_path, scale)
        response = FileResponse(path=output_filepath)
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/transparent")
async def operate_transparent(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepath = await transparent_service.transparentize(
            upload_file.file, upload_file.filename, tmp_folder_path
        )
        response = FileResponse(path=output_filepath)
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/tagging")
async def operate_tagging(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    model: str = Form(...),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        tags = await tagging_service.tagging(upload_file.file, upload_file.filename, tmp_folder_path, model)
        return tags
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/fixing")
async def operate_fixing(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    model: str = Form(...),
    num: int = Form(...),
    points: str = Form(...),
    prompt: Optional[str] = Form(None),
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
    ref_images: list[UploadFile] = File(default=[]),
):
    tmp_folder_path = await create_tmp_folder()
    int_points: list[int] = json.loads(points)

    # ref_images の処理
    ref_images_data = []
    ref_images_filenames = []
    for ref_image in ref_images:
        if ref_image is not None:
            ref_images_data.append(ref_image.file)
            ref_images_filenames.append(ref_image.filename)

    try:
        output_filepaths = await fixing_service.fixing(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            model,
            num,
            int_points,
            prompt=prompt or "",
            NL_mode=NL_mode,
            ref_images_data=ref_images_data,
            ref_images_filenames=ref_images_filenames,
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


@router.post("/generating")
async def operate_generating(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verify)],
    upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
    control_net_model: Annotated[ControlNetModelEnum, Form(description="コントロールネットのモデル")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1.0,
    lora_strength: Annotated[float, Form(description="LoRAの強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 100000000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Annotated[Optional[str], Form(description="ネガティブプロンプト")] = None,
    place_in_panel: Annotated[bool, Form(description="パネルに配置するか")] = True,
    boldness: Annotated[float, Form(description="線の太さ")] = 1.0,
    cropped_area_json: Annotated[Optional[str], Form(description="クロップ領域のJSON")] = None,
    checkpoint_file_name: str = Form(None),
    lora_file_name: str = Form(None),
    default_tags: Annotated[Optional[str], Form(description="デフォルトタグ")] = None,
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False
):
    tmp_folder_path = await create_tmp_folder()
    try:
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []
        default_tags_list = default_tags.split(",") if default_tags is not None else []
        if cropped_area_json is not None:
            cropped_area: list[float] = json.loads(cropped_area_json)  # JSON文字列をリストに変換
            cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        else:
            cropped_int_area = None
        output_filepaths = await generating_service.generating(
            file_data=upload_file.file,
            file_name=upload_file.filename,
            tmp_folder_path=tmp_folder_path,
            num=num,
            control_net_model=control_net_model,
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            prompts=prompt or "",
            negative_prompt_tags=negative_prompt_tags,
            place_in_panel=place_in_panel,
            boldness=boldness,
            cropped_int_area=cropped_int_area,
            checkpoint_file_name=checkpoint_file_name,
            lora_file_name=lora_file_name,
            default_tags_list=default_tags_list,
            NL_mode=NL_mode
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


@router.post("/painting")
async def operate_painting(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verify)],
    lineart_file: Annotated[UploadFile, File(description="線画ファイル")],
    color_file: Annotated[UploadFile, File(description="下塗りファイル")],
    control_net_model: Annotated[str, Form(description="コントロールネットのモデル")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1.0,
    lora_strength: Annotated[float, Form(description="LoRAの強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 100000000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Annotated[Optional[str], Form(description="ネガティブプロンプト")] = None,
    place_in_panel: Annotated[bool, Form(description="パネルに配置するか")] = True,
    boldness: Annotated[float, Form(description="線の太さ")] = 1.0,
    cropped_area_json: Annotated[Optional[str], Form(description="クロップ領域のJSON")] = None,
    checkpoint_file_name: str = Form(None),
    lora_file_name: str = Form(None),
    default_tags: Annotated[Optional[str], Form(description="デフォルトタグ")] = None,
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
):
    tmp_folder_path = await create_tmp_folder()
    try:
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []
        default_tags_list = default_tags.split(",") if default_tags is not None else []
        if cropped_area_json is not None:
            cropped_area: list[float] = json.loads(cropped_area_json)  # JSON文字列をリストに変換
            cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        else:
            cropped_int_area = None
        output_filepaths = await painting_service.painting(
            lineart_file_data=lineart_file.file,
            lineart_file_name=lineart_file.filename,
            color_file_data=color_file.file,
            color_file_name=color_file.filename,
            tmp_folder_path=tmp_folder_path,
            num=num,
            control_net_model=control_net_model,
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            prompts=prompt or "",
            negative_prompt_tags=negative_prompt_tags,
            place_in_panel=place_in_panel,
            boldness=boldness,
            cropped_int_area=cropped_int_area,
            checkpoint_file_name=checkpoint_file_name,
            lora_file_name=lora_file_name,
            default_tags_list=default_tags_list,
            NL_mode=NL_mode
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=painted_images.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/face-inpaint")
async def operate_face_inpaint(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    control_net_model: str = Form(...),
    control_net_strength: float = Form(...),
    lora_strength: float = Form(...),
    seed_value: int = Form(...),
    num: int = Form(...),
    prompt: Annotated[Optional[str], Form(description="プロンプト")] = None,
    negative_prompt: Optional[str] = Form(None),
    boldness: float = Form(...),
    points: str = Form(...),
    ref_image: Optional[UploadFile] = File(None),
    place_in_panel: bool = Form(...),
    cropped_area_json: Optional[str] = Form(None),
    checkpoint_file_name: Optional[str] = Form(None),
    lora_file_name: Optional[str] = Form(None),
    lora_model: Optional[str] = Form(None),
    default_tags: Annotated[Optional[str], Form(description="デフォルトタグ")] = None,
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False
):
    tmp_folder_path = await create_tmp_folder()
    int_points: list[int] = json.loads(points)
    default_tags_list = default_tags.split(",") if default_tags is not None else []
    negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []

    # ref_image
    ref_image_file_data = ref_image.file if ref_image is not None else None
    ref_image_filename = ref_image.filename if ref_image is not None else None

    if cropped_area_json is not None:
        cropped_area: list[float] = json.loads(cropped_area_json)  # JSON文字列をリストに変換
        cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
    else:
        cropped_int_area = None
    try:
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
            checkpoint_file_name=checkpoint_file_name,
            lora_file_name=lora_file_name,
            lora_model=lora_model,
            default_tags_list=default_tags_list,
            NL_mode=NL_mode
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


@router.post("/placing")
async def operate_placing(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    cropped_area_json: str = Form(...),
    original_size_json: Optional[str] = Form(None),  # 元の画像のサイズを受け取る
):
    tmp_folder_path = await create_tmp_folder()
    try:
        cropped_area: list[float] = json.loads(cropped_area_json)  # JSON文字列をリストに変換
        cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        if original_size_json is not None:
            original_size_float: list[float] = json.loads(original_size_json)
            original_size = tuple(int(abs(i)) for i in original_size_float)
        else:
            original_size = None
        output_filepath = await placing_service.place(
            upload_file.file, upload_file.filename, tmp_folder_path, cropped_int_area, original_size
        )
        response = FileResponse(path=output_filepath)
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/face-expression")
async def operate_face_expression(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    rotate_pitch: float = Form(...),
    rotate_yaw: float = Form(...),
    rotate_roll: float = Form(...),
    eyebrow: float = Form(...),
    blink: float = Form(...),
    wink: float = Form(...),
    pupil_x: float = Form(...),
    pupil_y: float = Form(...),
    aaa: float = Form(...),
    eee: float = Form(...),
    woo: float = Form(...),
    smile: float = Form(...),
    src_ratio: float = Form(...),
    sample_ratio: float = Form(...),
    crop_factor: float = Form(...),
    output_quality: float = Form(...),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepaths = await face_expression_service.face_expression(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            rotate_pitch,
            rotate_yaw,
            rotate_roll,
            eyebrow,
            blink,
            wink,
            pupil_x,
            pupil_y,
            aaa,
            eee,
            woo,
            smile,
            src_ratio,
            sample_ratio,
            crop_factor,
            output_quality,
        )

        response = FileResponse(path=output_filepaths[0])
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/pose-extract")
async def operate_pose_extract(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    pose_model_name: str = Form(...),
    return_fbx: bool = Form(True),
    return_glb: bool = Form(True),
    append_job_id: bool = Form(True),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_paths = await pose_extract_service.pose_extract(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            return_fbx,
            return_glb,
            pose_model_name,
            append_job_id,
        )
        # 出力ファイルのパスをリストに変換
        output_filepaths = list(output_paths.values())
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=pose_data.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/chara-generating")
async def operate_chara_generating(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    control_net_model: str = Form(...),
    control_net_strength: float = Form(...),
    lora_model: str = Form(...),
    lora_strength: float = Form(...),
    seed_value: int = Form(...),
    num: int = Form(...),
    prompt: Optional[str] = Form(None),
    negative_prompt: Optional[str] = Form(None),
    place_in_panel: bool = Form(...),
    cropped_area_json: Optional[str] = Form(None),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        prompt_tags = prompt.split(",") if prompt is not None else []
        negative_prompt_tags = negative_prompt.split(",") if negative_prompt is not None else []
        if cropped_area_json is not None:
            cropped_area: list[float] = json.loads(cropped_area_json)  # JSON文字列をリストに変換
            cropped_int_area = tuple(int(abs(i)) for i in cropped_area)
        else:
            cropped_int_area = None
        output_filepaths = await chara_generating_service.chara_generating(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            num,
            control_net_model,
            control_net_strength,
            lora_model,
            lora_strength,
            seed_value,
            prompt_tags,
            negative_prompt_tags,
            place_in_panel,
            cropped_int_area,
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


@router.post("/image-search")
async def operate_image_search(
    background_tasks: BackgroundTasks,
    user_id: str = Security(auth.verify_email),
    image_id: str = Form(...),
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepaths = await image_searcher_service.search_image(image_id, tmp_folder_path)

        # 正常に検索できたらログを落とす
        logging_schema = LoggingSchema(
            user_id=user_id,
            api_name="image-search",
            custom_log=json.dumps({"image_id": image_id}, ensure_ascii=False)
        )
        logging_db.create(logging_schema.model_dump())

        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=image_search.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/generate-background")
async def operate_generate_background(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    num: int = Form(...),
    prompt: Optional[str] = Form(None),
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
):
    tmp_folder_path = await create_tmp_folder()
    try:
        output_filepaths = await generate_background_service.generate_background(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            num,
            prompt or "",
            NL_mode,
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=generated_backgrounds.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/change-background-angle")
async def operate_change_background_angle(
    background_tasks: BackgroundTasks,
    auth0_user_id: str = Security(auth.verify),
    upload_file: UploadFile = File(...),
    angle_types: str = Form(...),
    num: int = Form(...),
    prompt: Optional[str] = Form(None),
    NL_mode: Annotated[bool, Form(description="NLモードを使用するか")] = False,
):
    tmp_folder_path = await create_tmp_folder()
    try:
        angle_types_list = json.loads(angle_types)
        output_filepaths = await change_background_angle_service.change_background_angle(
            upload_file.file,
            upload_file.filename,
            tmp_folder_path,
            angle_types_list,
            num,
            prompt,
            NL_mode,
        )
        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=changed_angle_backgrounds.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/shading")
async def operate_shading(
        background_tasks: BackgroundTasks,
        auth0_user_id: Annotated[str, Security(auth.verify)],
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
            "Content-Disposition": "attachment; filename=fixed_images.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)


@router.post("/color_generating")
async def operate_color_generating(
    background_tasks: BackgroundTasks,
    auth0_user_id: Annotated[str, Security(auth.verify)],
    upload_file: Annotated[UploadFile, File(description="処理する画像ファイル")],
    lora_file_name: Annotated[str, Form(description="LoRAファイル名")],
    checkpoint_file_name: Annotated[str, Form(description="チェックポイントファイル名")],
    control_net_strength: Annotated[float, Form(description="コントロールネットの強度")] = 1.0,
    lora_strength: Annotated[float, Form(description="LoRA強度")] = 1.0,
    seed_value: Annotated[int, Form(description="シード値")] = 1000000000,
    num: Annotated[int, Form(description="生成する画像の数")] = 1,
    prompt: Annotated[str, Form(description="プロンプト")] = "",
    negative_prompt: Annotated[str, Form(description="ネガティブプロンプト")] = "",
    default_tags: Annotated[str, Form(description="デフォルトタグ")] = "",
    boldness: Annotated[float, Form(description="線の太さ")] = 1.0,
    NL_mode: Annotated[bool, Form(description="日本語モード")] = False,
    color_palette: Annotated[str, Form(description="カラーパレット(JSON形式)")] = "",
    cropped_area_json: Annotated[str, Form(description="切り抜き領域(JSON形式)")] = None,
):
    """
    画像の下塗りを生成するAPI
    """
    tmp_folder_path = await create_tmp_folder()
    try:
        # color_paletteをパース
        color_palette_list = (
            [color.strip().strip('"') for color in color_palette.split(",") if color.strip()] if color_palette else []
        )

        # cropped_areaをパース
        cropped_int_area = None
        if cropped_area_json:
            try:
                cropped_area = json.loads(cropped_area_json)
                if len(cropped_area) == 4:
                    cropped_int_area = tuple(int(x) for x in cropped_area)
            except (json.JSONDecodeError, ValueError, TypeError):
                pass

        # default_tagsを分割
        default_tags_list = [tag.strip() for tag in default_tags.split(",") if tag.strip()] if default_tags else []

        # negative_promptを分割
        negative_prompt_list = [
            tag.strip() for tag in negative_prompt.split(",") if tag.strip()
        ] if negative_prompt else []

        output_filepaths = await color_generating_service.color_generating(
            file_data=upload_file.file,
            file_name=upload_file.filename,
            tmp_folder_path=tmp_folder_path,
            color_palette=color_palette_list,
            lora_file_name=lora_file_name,
            checkpoint_file_name=checkpoint_file_name,
            control_net_model="name2lineart_v2.0",  # デフォルト値
            control_net_strength=control_net_strength,
            lora_strength=lora_strength,
            seed_value=seed_value,
            num=num,
            place_in_panel=False,  # デフォルト値,
            boldness=boldness,
            prompts=prompt,
            negative_prompt_tags=negative_prompt_list,
            default_tags=default_tags_list,
            cropped_area=cropped_int_area,
            NL_mode=NL_mode,
        )

        zip_buffer = await write_zip(output_filepaths)
        headers = {
            "Content-Disposition": "attachment; filename=color_generated.zip",
            "Content-Type": "application/zip",
        }
        response = StreamingResponse(zip_buffer, headers=headers, media_type="application/zip")
        return response
    except Exception as e:
        raise e
    finally:
        background_tasks.add_task(rm_tmp_folder, tmp_folder_path)
