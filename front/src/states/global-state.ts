import type { User } from "@auth0/auth0-react";
import { atom } from "recoil";
import {
  CharaGeneratingControlNetModelOptions,
  DEFAULT_NEGATIVE_PROMPT,
  DEFAULT_PEN_THICKNESS,
  DEFAULT_SEED_VALUE,
  DEFAULT_UPSCALE,
  ElementaryBodyType,
  FaceInpaintControlNetModelOptions,
  GeneratingControlNetModelOptions,
  LoRaTrainingModelOptions,
  MinorAdjustMode,
  TaggingModelOptions,
} from "../types/const";
import type {
  CanvasUiStateType,
  ChangeBackgroundAngleRequestParams,
  CharaGeneratingRequestParams,
  CharaTrainingRequestParams,
  ColorPaintingRequestParams,
  CropRequestParams,
  FaceExpressionRequestParams,
  FaceInpaintDrawLineType,
  FaceInpaintRequestParams,
  FixingDrawLineType,
  FixingRequestParams,
  GenerateBackgroundRequestParams,
  GeneratingRequestParams,
  ImageSearchRequestParams,
  MinorAdjustParams,
  PaintingRequestParams,
  PoseExtractionRequestParams,
  TaggingRequestParams,
  UpscaleRequestParams,
} from "../types/requestParams";
import type { AvailableModelVO } from "../types/vos/available-models-vo";
import type { OperationHistoryVO } from "../types/vos/operation-history-vo";
import type { OperationProcessVO } from "../types/vos/operation-process-vo";
import type { PopupMessageVO } from "../types/vos/popup-message-vo";
import { RECOIL_ATOM_KEYS } from "./recoil-key";

export const accessTokenState = atom<string>({
  key: RECOIL_ATOM_KEYS.ACCESS_TOKEN,
  default: "",
});

export const currentUserState = atom<User>({
  key: RECOIL_ATOM_KEYS.CURRENT_USER,
  default: undefined,
});

export const cropProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.CROP_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const tagsState = atom<string>({
  key: RECOIL_ATOM_KEYS.TAGS,
  default: "",
});

export const taggingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.TAGGING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const fixingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.FIXING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const minorAdjustProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.MINOR_ADJUST_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const generatingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.GENERATING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const faceInpaintProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.FACE_INPAINT_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const upscaleProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.UPSCALE_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const transparentProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.TRANSPARENT_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const placingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.PLACING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const faceExpressionProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.FACE_EXPRESSION_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const rightSideMenuState = atom<boolean>({
  key: RECOIL_ATOM_KEYS.RIGHT_SIDE_MENU,
  default: true,
});

export const leftSideMenuState = atom<boolean>({
  key: RECOIL_ATOM_KEYS.LEFT_SIDE_MENU,
  default: true,
});

export const operationHistoriesState = atom<OperationHistoryVO[]>({
  key: RECOIL_ATOM_KEYS.OPERATION_HISTORY,
  default: [],
});

export const mainContentWidthState = atom<number>({
  key: RECOIL_ATOM_KEYS.MAIN_CONTENT_WIDTH,
  default: 0,
});

export const currentInputImageState = atom<
  | {
      file: File;
      url: string;
      croppedArea: [number, number, number, number] | null;
      originalSize: [number, number] | null;
    }
  | undefined
>({
  key: RECOIL_ATOM_KEYS.CURRENT_INPUT_IMAGE,
  default: undefined,
});

export const currentOutputImageState = atom<{ file: File; url: string } | undefined>({
  key: RECOIL_ATOM_KEYS.CURRENT_OUTPUT_IMAGE,
  default: undefined,
});

export const cropParamsState = atom<CropRequestParams>({
  key: RECOIL_ATOM_KEYS.CROP_PARAMS,
  default: {
    cropTargetRect: null,
  },
});

export const upscaleParamsState = atom<UpscaleRequestParams>({
  key: RECOIL_ATOM_KEYS.UPSCALE_PARAMS,
  default: { scale: DEFAULT_UPSCALE },
});

export const taggingParamsState = atom<TaggingRequestParams>({
  key: RECOIL_ATOM_KEYS.TAGGING_PARAMS,
  default: { model: TaggingModelOptions.tagger },
});

// ラフ修正
export const fixingParamsState = atom<FixingRequestParams>({
  key: RECOIL_ATOM_KEYS.FIXING_PARAMS,
  default: {
    model: "model-c",
    num: 1,
    currentLineWidth: DEFAULT_PEN_THICKNESS,
    prompt: "",
    NL_mode: false, // NLモードを使用するか
    points: [],
    refImages: [], // 参照画像（最大6枚）
  },
});

export const minorAdjustParamsState = atom<MinorAdjustParams>({
  key: RECOIL_ATOM_KEYS.MINOR_ADJUST_PARAMS,
  default: {
    eraserLineWidth: DEFAULT_PEN_THICKNESS,
    penLineWidth: DEFAULT_PEN_THICKNESS,
    mode: MinorAdjustMode.eraser,
  },
});

// 部分修正
export const faceInpaintParamsState = atom<FaceInpaintRequestParams>({
  key: RECOIL_ATOM_KEYS.FACE_INPAINT_PARAMS,
  default: {
    num: 1,
    controlNetModel: FaceInpaintControlNetModelOptions.name2lineart_v2_0,
    controlNetStrength: 0.6,
    loraModel: null,
    loraStrength: 1,
    seedValue: DEFAULT_SEED_VALUE,
    prompt: "",
    points: [],
    negativePrompt: DEFAULT_NEGATIVE_PROMPT.join(", "),
    featureTags: [],
    oftenUsePrompts: [],
    boldness: 0,
    currentLineWidth: 80,
    refImage: null,
    placeInPanel: true,
    NL_mode: false, // NLモードを使用するか
  },
});

// 下塗り機能
export const colorPaintingParamsState = atom<ColorPaintingRequestParams>({
  key: RECOIL_ATOM_KEYS.COLOR_PAINTING_PARAMS,
  default: {
    num: 1,
    controlNetStrength: 1.0,
    loraModel: null,
    loraStrength: 1,
    seedValue: DEFAULT_SEED_VALUE,
    prompt: "",
    negativePrompt: DEFAULT_NEGATIVE_PROMPT.join(", "),
    featureTags: [],
    oftenUsePrompts: [],
    currentLineWidth: 80,
    placeInPanel: true,
    boldness: 0,
    NL_mode: false,
  },
});

export const colorPaintingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.COLOR_PAINTING_PROCESS,
  default: {
    progress: 0,
    isSubmitting: false,
  },
});

export const colorPaintingFeatureTagOptionsState = atom<string[]>({
  key: RECOIL_ATOM_KEYS.COLOR_PAINTING_FEATURE_TAG_OPTIONS,
  default: [],
});

// 着彩機能
export const paintingParamsState = atom<PaintingRequestParams>({
  key: RECOIL_ATOM_KEYS.PAINTING_PARAMS,
  default: {
    controlNetModel: GeneratingControlNetModelOptions.name2lineart_v2_0,
    controlNetStrength: 0.6,
    loraModel: null,
    loraStrength: 1,
    seedValue: DEFAULT_SEED_VALUE,
    num: 1,
    prompt: "",
    negativePrompt: DEFAULT_NEGATIVE_PROMPT.join(", "),
    featureTags: [],
    oftenUsePrompts: [],
    placeInPanel: true,
    boldness: 0,
    NL_mode: false, // NLモードを使用するか
  },
});
export const paintingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.PAINTING_PROCESS,
  default: {
    progress: 0,
    isSubmitting: false,
  },
});
export const paintingFeatureTagOptionsState = atom<string[]>({
  key: RECOIL_ATOM_KEYS.PAINTING_FEATURE_TAG_OPTIONS,
  default: [],
});

// ペン入れフォーム
export const generatingParamsState = atom<GeneratingRequestParams>({
  key: RECOIL_ATOM_KEYS.GENERATING_PARAMS,
  default: {
    controlNetModel: GeneratingControlNetModelOptions.name2lineart_v2_0,
    controlNetStrength: 0.6,
    loraModel: null,
    loraStrength: 1,
    seedValue: DEFAULT_SEED_VALUE,
    num: 1,
    prompt: "",
    negativePrompt: DEFAULT_NEGATIVE_PROMPT.join(", "),
    featureTags: [],
    oftenUsePrompts: [],
    placeInPanel: true,
    boldness: 0,
    NL_mode: false, // NLモードを使用するか
  },
});

export const canvasUiState = atom<CanvasUiStateType>({
  key: RECOIL_ATOM_KEYS.CANVAS_UI_STATE,
  default: {
    stageScale: 1,
    isPanning: false,
    dragStartPosition: { x: 0, y: 0 },
    stagePosition: { x: 0, y: 0 },
    imagePosition: { x: 0, y: 0 },
    imageScale: 1,
    imageSize: { width: 0, height: 0 },
  },
});

export const faceExpressionParamsState = atom<FaceExpressionRequestParams>({
  key: RECOIL_ATOM_KEYS.FACE_EXPRESSION_PARAMS,
  default: {
    head: {
      rotatePitch: 0,
      rotateYaw: 0,
      rotateRoll: 0,
    },
    eyes: {
      eyebrow: 0,
      blink: 0,
      wink: 0,
      pupilX: 0,
      pupilY: 0,
    },
    mouth: {
      aaa: 0,
      eee: 0,
      woo: 0,
      smile: 0,
    },
    settings: {
      srcRatio: 1,
      sampleRatio: 1,
      cropFactor: 1.7,
      outputQuality: 95,
    },
  },
});

export const fixingDrawLineState = atom<FixingDrawLineType>({
  key: RECOIL_ATOM_KEYS.FIXING_DRAW_LINE,
  default: {
    confirmedFillTargetLines: [],
  },
});

export const faceInpaintDrawLineState = atom<FaceInpaintDrawLineType>({
  key: RECOIL_ATOM_KEYS.FACE_INPAINT_DRAW_LINE,
  default: {
    confirmedFillTargetLines: [],
  },
});

// ポーズ抽出
export const poseExtractionProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.POSE_EXTRACTION_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const poseExtractionParamsState = atom<PoseExtractionRequestParams>({
  key: RECOIL_ATOM_KEYS.POSE_EXTRACTION_PARAMS,
  default: {
    elementaryBodyType: ElementaryBodyType.sotai_line_m_v1_sd_v2,
  },
});

// キャラ出力
export const charaGeneratingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.CHARA_GENERATING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});
export const charaGeneratingParamsState = atom<CharaGeneratingRequestParams>({
  key: RECOIL_ATOM_KEYS.CHARA_GENERATING_PARAMS,
  default: {
    controlNetModel: CharaGeneratingControlNetModelOptions.controlbody,
    controlNetStrength: 0.6,
    loraModel: null,
    loraStrength: 1,
    seedValue: DEFAULT_SEED_VALUE,
    num: 1,
    prompt: "",
    negativePrompt: DEFAULT_NEGATIVE_PROMPT.join(", "),
    oftenUsePrompts: [],
    placeInPanel: true,
  },
});

// キャラ
export const charaTrainingProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.CHARA_TRAINING_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});
export const charaTrainingParamsState = atom<CharaTrainingRequestParams>({
  key: RECOIL_ATOM_KEYS.CHARA_TRAINING_PARAMS,
  default: {
    trainingBaseModel: LoRaTrainingModelOptions.pen_base_v1_0,
    outputName: "",
    imageFiles: [],
    captionFiles: [],
  },
});

export const availableLoraModelsState = atom<AvailableModelVO[]>({
  key: RECOIL_ATOM_KEYS.AVAILABLE_LORA_MODELS,
  default: [],
});

export const userTeamState = atom<string>({
  key: RECOIL_ATOM_KEYS.USER_TEAM,
  default: "",
});

// キャラモデル推定。最大5件の画像をパラメータを受け取る
export const charaModelPredictionParamsState = atom<{
  imageUrls: string[];
}>({
  key: RECOIL_ATOM_KEYS.CHARA_MODEL_PREDICTION_PARAMS,
  default: {
    imageUrls: [],
  },
});

export const popupMessageState = atom<PopupMessageVO | null>({
  key: RECOIL_ATOM_KEYS.POPUP_MESSAGE,
  default: null,
});

export const imageSearchProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.IMAGE_SEARCH_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const generateBackgroundProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.GENERATE_BACKGROUND_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const generateBackgroundParamsState = atom<GenerateBackgroundRequestParams>({
  key: RECOIL_ATOM_KEYS.GENERATE_BACKGROUND_PARAMS,
  default: {
    num: 1,
    prompt: "",
    NL_mode: false,
  },
});

// 背景アングル変更
export const changeBackgroundAngleProcessState = atom<OperationProcessVO>({
  key: RECOIL_ATOM_KEYS.CHANGE_BACKGROUND_ANGLE_PROCESS,
  default: {
    isSubmitting: false,
    progress: 0,
  },
});

export const changeBackgroundAngleParamsState = atom<ChangeBackgroundAngleRequestParams>({
  key: RECOIL_ATOM_KEYS.CHANGE_BACKGROUND_ANGLE_PARAMS,
  default: {
    angleTypes: ["move_up"],
    num: 1,
    prompt: "",
    NL_mode: false,
  },
});

export const imageSearchParamsState = atom<ImageSearchRequestParams>({
  key: RECOIL_ATOM_KEYS.IMAGE_SEARCH_PARAMS,
  default: {
    imageId: "",
  },
});

export const inpaintFeatureTagOptionsState = atom<string[]>({
  key: RECOIL_ATOM_KEYS.INPAINT_FEATURE_TAG_OPTIONS,
  default: [],
});

export const generatingFeatureTagOptionsState = atom<string[]>({
  key: RECOIL_ATOM_KEYS.GENERATING_FEATURE_TAG_OPTIONS,
  default: [],
});

export const teamAvailableFuncIdsState = atom<string[]>({
  key: RECOIL_ATOM_KEYS.TEAM_AVAILABLE_FUNC_IDS,
  default: [],
});
