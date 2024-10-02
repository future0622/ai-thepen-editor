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

export enum EditorMenu {
  upload = "upload",
  crop = "crop",
  tag = "tag",
  fill = "fill",
  generate = "generate",
  upscale = "upscale",
  transparent = "transparent",
  placing = "placing",
}

export const EditorMenuLabel = new Map<EditorMenu, string>([
  [EditorMenu.upload, "アップロード"],
  [EditorMenu.crop, "切り抜き"],
  [EditorMenu.tag, "タグ付け"],
  [EditorMenu.fill, "ラフ修正"],
  [EditorMenu.generate, "ペン入れ"],
  [EditorMenu.upscale, "拡大"],
  [EditorMenu.transparent, "背景透明化"],
  [EditorMenu.placing, "コマ配置"],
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
  canny = "canny",
}

export const generatingControlNetModelOptionsLabel: Record<GeneratingControlNetModelOptions, string> = {
  [GeneratingControlNetModelOptions.canny]: "Canny",
};

export enum LoRaModelOptions {
  madoka = "madoka",
  zaizen = "zaizen",
  mita = "mita",
}

export const loRaModelOptionsLabel: Record<LoRaModelOptions, string> = {
  [LoRaModelOptions.madoka]: "円LoRA",
  [LoRaModelOptions.zaizen]: "財前LoRA",
  [LoRaModelOptions.mita]: "三田画風LoRA",
};

export const OFTEN_USE_PROMPT_SET = {
  angle: ["from front", "from behind", "diagonally in front", "diagonally behind", "from side"],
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
