import type {
  CharaGeneratingControlNetModelOptions,
  ElementaryBodyType,
  FaceInpaintControlNetModelOptions,
  GeneratingControlNetModelOptions,
  LoRaTrainingModelOptions,
  MinorAdjustMode,
  TaggingModelOptions,
  UpscaleScaleOptions,
} from "./const";
import type { AvailableModelVO } from "./vos/available-models-vo";

export type CropRequestParams = {
  cropTargetRect: [number, number, number, number] | null;
};

export type UpscaleRequestParams = {
  scale: UpscaleScaleOptions;
};

export type TaggingRequestParams = {
  model: TaggingModelOptions;
};

export type ImageSearchRequestParams = {
  imageId: string;
};

export type FixingRequestParams = {
  model: string;
  num: number;
  currentLineWidth: number; // 10-80
  prompt: string;
  NL_mode: boolean; // NLモードを使用するか
  points: number[];
  refImages: { file: File; url: string }[]; // 参照画像（最大6枚）
};

export type MinorAdjustParams = {
  eraserLineWidth: number; // 1-80
  penLineWidth: number; // 1-80
  mode: MinorAdjustMode;
};

export type GeneratingRequestParams = {
  controlNetModel: GeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  featureTags: string[]; // 特徴タグ
  placeInPanel: boolean;
  boldness: number; // -10~10
  NL_mode: boolean; // NLモードを使用するか
};

export type FaceInpaintRequestParams = {
  num: number;
  controlNetModel: FaceInpaintControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  featureTags: string[]; // 特徴タグ
  boldness: number; // -10~10
  points: number[];
  currentLineWidth: number;
  refImage: { file: File; url: string } | null;
  placeInPanel: boolean;
  NL_mode: boolean; // NLモードを使用するか
};

export type ColorPaintingRequestParams = {
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  featureTags: string[]; // 特徴タグ
  placeInPanel: boolean;
  boldness: number; // -4~4
  NL_mode: boolean; // NLモードを使用するか
  currentLineWidth: number; // 10-80
};

export type CanvasUiStateType = {
  stageScale: number;
  isPanning: boolean;
  dragStartPosition: { x: number; y: number };
  stagePosition: { x: number; y: number };
  imagePosition: { x: number; y: number };
  imageScale: number;
  imageSize: { width: number; height: number };
};

export type FaceExpressionRequestParams = {
  head: {
    rotatePitch: number;
    rotateYaw: number;
    rotateRoll: number;
  };
  eyes: {
    eyebrow: number;
    blink: number;
    wink: number;
    pupilX: number;
    pupilY: number;
  };
  mouth: {
    aaa: number;
    eee: number;
    woo: number;
    smile: number;
  };
  settings: {
    srcRatio: number;
    sampleRatio: number;
    cropFactor: number;
    outputQuality: number;
  };
};

export type FixingDrawLineType = {
  confirmedFillTargetLines: { points: number[]; lineWidth: number }[];
};

export type FaceInpaintDrawLineType = {
  confirmedFillTargetLines: { points: number[]; lineWidth: number }[];
};

export type PoseExtractionRequestParams = {
  elementaryBodyType: ElementaryBodyType;
};

export type CharaGeneratingRequestParams = {
  controlNetModel: CharaGeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  placeInPanel: boolean;
};

export type GenerateBackgroundRequestParams = {
  num: number;
  prompt: string;
  NL_mode: boolean;
};

export type ChangeBackgroundAngleRequestParams = {
  angleTypes: (
    | "move_up"
    | "move_down"
    | "move_left"
    | "move_right"
    | "rotate_up"
    | "rotate_down"
    | "rotate_left"
    | "rotate_right"
    | "zoom_in"
    | "zoom_out"
  )[];
  num: number;
  prompt: string;
  NL_mode: boolean;
};

export type PaintingRequestParams = {
  controlNetModel: GeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  lineartImage: { file: File; url: string } | null; // 線画画像
  colorImage: { file: File; url: string } | null; // 下塗り画像
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  featureTags: string[]; // 特徴タグ
  placeInPanel: boolean;
  boldness: number; // -4~4
  NL_mode: boolean; // NLモードを使用するか
};

export type CharaTrainingRequestParams = {
  trainingBaseModel: LoRaTrainingModelOptions;
  outputName: string;
  imageFiles: File[]; // アップロードされた画像ファイル
  captionFiles: File[]; // アップロードされたcsvファイル
};
