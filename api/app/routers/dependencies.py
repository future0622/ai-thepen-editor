from fastapi.security import HTTPBearer

from app.middlewares.authentication import VerifyToken
from app.services.chara_generating_service import CharaGeneratingService
from app.services.crop_service import CropService
from app.services.face_expression_service import FaceExpressionService
from app.services.face_inpaint_service import FaceInpaintService
from app.services.fixing_service import FixingService
from app.services.generating_service import GeneratingService
from app.services.placing_service import PlacingService
from app.services.pose_extract_service import PoseExtractService
from app.services.shading_service import ShadingService
from app.services.tagging_service import TaggingService
from app.services.transparent_service import TransparentService
from app.services.upscale_service import UpscaleService

# 認証
token_auth_scheme = HTTPBearer()
auth = VerifyToken()

# サービスのインスタンス
crop_service = CropService()
upscale_service = UpscaleService()
transparent_service = TransparentService()
tagging_service = TaggingService()
fixing_service = FixingService()
generating_service = GeneratingService()
face_inpaint_service = FaceInpaintService()
placing_service = PlacingService()
face_expression_service = FaceExpressionService()
pose_extract_service = PoseExtractService()
chara_generating_service = CharaGeneratingService()
shading_service = ShadingService()
