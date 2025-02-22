export const ROW_PER_PAGE = 20;
export const MAX_FETCH_LIMIT = 100;
export const MAX_COUNT_LIMIT = 1000;
export const MAIN_HEIGHT = "calc(100vh - 48px)";
export const FILE_SIZE_LIMIT = 1024 * 1024 * 20;

export enum APISecurity {
  NONE = "NONE",
  AUTH0_GENERAL = "AUTH0_GENERAL",
  AUTH0_SUPER_USER = "AUTH0_SUPER_USER",
}

export enum ParentTab {
  main = "main",
  beta = "beta",
}
export const ParentTabLabel = new Map<ParentTab, string>([
  [ParentTab.main, "メイン機能"],
  [ParentTab.beta, "試用機能"],
]);

export enum EditorMenu {
  upload = "upload",
  crop = "crop",
  minorAdjust = "minorAdjust",
  tag = "tag",
  fill = "fill",
  generate = "generate",
  faceInpaint = "faceInpaint",
  upscale = "upscale",
  transparent = "transparent",
  placing = "placing",
  // beta
  faceExpression = "faceExpression",
}

export const EditorMenuLabel = new Map<EditorMenu, string>([
  [EditorMenu.upload, "アップロード"],
  [EditorMenu.crop, "切り抜き"],
  [EditorMenu.minorAdjust, "マニュアル調整"],
  [EditorMenu.tag, "タグ付け"],
  [EditorMenu.fill, "ラフ修正"],
  [EditorMenu.generate, "ペン入れ"],
  [EditorMenu.faceInpaint, "部分修正"],
  [EditorMenu.upscale, "拡大"],
  [EditorMenu.transparent, "背景透明化"],
  [EditorMenu.placing, "コマ配置"],
  [EditorMenu.faceExpression, "表情調整"],
]);

export const LEFT_SIDEBAR_WIDTH = 320;
export const RIGHT_SIDEBAR_WIDTH = 320;
export const CANVAS_BACKGROUND_COLOR = "#f0f0f0";
export const DEFAULT_PEN_THICKNESS = 10;
export type UpscaleScaleOptions = 2 | 4 | 8;

export enum TaggingModelOptions {
  tagger = "tagger",
}

export const taggingModelOptionsLabel: Record<TaggingModelOptions, string> = {
  [TaggingModelOptions.tagger]: "Tagger",
};

export enum FixingControlNetModelOptions {
  anytest = "anytest",
}

export const fixingControlNetModelOptionsLabel: Record<FixingControlNetModelOptions, string> = {
  [FixingControlNetModelOptions.anytest]: "Anytest",
};

export enum GeneratingControlNetModelOptions {
  anytest = "anytest",
  canny = "canny",
}

export const generatingControlNetModelOptionsLabel: Record<GeneratingControlNetModelOptions, string> = {
  [GeneratingControlNetModelOptions.anytest]: "Anytest",
  [GeneratingControlNetModelOptions.canny]: "Canny",
};

export enum FaceInpaintControlNetModelOptions {
  anytest = "anytest",
}

export const faceInpaintControlNetModelOptionsLabel: Record<FaceInpaintControlNetModelOptions, string> = {
  [FaceInpaintControlNetModelOptions.anytest]: "Anytest",
};

export enum LoRaModelOptions {
  newmadoka = "newmadoka",
  newiwata = "newiwata",
  newhamao = "newhamao",
  iwata = "iwata",
  hamao = "hamao",
  madoka = "madoka",
  zaizen = "zaizen",
  mita = "mita",
  tsurumi = "tsurumi",
  yamazaki = "yamazaki",
  kajiwara = "kajiwara",
  hirai = "hirai",
  hajime = "hajime",
}

export const loRaModelOptionsLabel: Record<LoRaModelOptions, string> = {
  [LoRaModelOptions.newmadoka]: "新円LoRA",
  [LoRaModelOptions.newiwata]: "新岩田LoRA",
  [LoRaModelOptions.newhamao]: "新浜尾LoRA",
  [LoRaModelOptions.iwata]: "岩田LoRA",
  [LoRaModelOptions.hamao]: "浜尾LoRA",
  [LoRaModelOptions.madoka]: "円LoRA",
  [LoRaModelOptions.zaizen]: "財前LoRA",
  [LoRaModelOptions.mita]: "三田画風LoRA",
  [LoRaModelOptions.tsurumi]: "鶴見LoRA",
  [LoRaModelOptions.yamazaki]: "山崎LoRA",
  [LoRaModelOptions.kajiwara]: "梶原LoRA",
  [LoRaModelOptions.hirai]: "平井LoRA",
  [LoRaModelOptions.hajime]: "ハジメLoRA",
};

export const OFTEN_USE_PROMPT_SET = {
  angle: [
    "from front",
    "from behind",
    "diagonally in front",
    "diagonally behind",
    "from side",
    "from above",
    "from below",
  ],
  perspective: ["looking straight", "looking down", "looking up", "looking at viewer", "looking to the side"],
  composition: ["close-up", "face", "upper body", "full body"],
};
export type OftenUsePromptSetKeyType = keyof typeof OFTEN_USE_PROMPT_SET;

export const DEFAULT_NEGATIVE_PROMPT = [
  "Worst Quality",
  "Low Quality",
  "lowres",
  "bad anatomy",
  "bad hands",
  "text",
  "error",
  "missing fingers",
  "extra digit",
  "fewer digits",
  "cropped",
  "normal quality",
  "jpeg artifacts",
  "signature",
  "watermark",
  "username",
  "blurry",
  "multiple legs",
  "multiple hands",
  "incorrect limb and crotch",
  "less than surrealism",
  "fused fusion",
  "long body",
  "mutated breasts",
  "bad perspective",
  "text",
  "logo",
  "pointy ears",
];

export const DEFAULT_MAX_PROGRESS = 90;
export const DEFAULT_SEED_VALUE = 1000000000;
export const CONFIG_FILE_NAME = "config.json";

export enum MinorAdjustMode {
  eraser = "eraser",
  pen = "pen",
}

export const DEFAULT_UPSCALE = 2;
export const ZOOM_RATE = 1.2;

export enum FaceExpressionTab {
  head = "head",
  eyes = "eyes",
  mouth = "mouth",
  settings = "settings",
}

export const FaceExpressionTabLabel = new Map<FaceExpressionTab, string>([
  [FaceExpressionTab.head, "頭"],
  [FaceExpressionTab.eyes, "目"],
  [FaceExpressionTab.mouth, "口"],
  [FaceExpressionTab.settings, "その他設定"],
]);
