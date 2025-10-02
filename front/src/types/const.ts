import type { AvailableModelVO } from "./vos/available-models-vo";

export const ROW_PER_PAGE = 20;
export const MAX_FETCH_LIMIT = 100;
export const MAX_COUNT_LIMIT = 1000;
export const MAIN_HEIGHT = "calc(100vh - 48px)";
export const FILE_SIZE_LIMIT = 1024 * 1024 * 20;
export const LAYOUT_BG_COLOR = "#000000";
export const LAYOUT_DEV_BG_COLOR = "#4FC3F7";
export const LAYOUT_SIDEBAR_CONTENT_BG_COLOR = "#1a1a1a";
export const LAYOUT_BUTTON_BG_COLOR = "#424242";
export const LAYOUT_BUTTON_MAIN_BG_COLOR = "#007bff";
export const LAYOUT_BUTTON_MAIN_HOVER_COLOR = "#0056b3";
export const LAYOUT_HOVER_COLOR = "#616161";
export const LAYOUT_MAIN_CONTENT_BG_COLOR = "#cfcfcfff";
export const LAYOUT_MAIN_CONTENT_TEXT_COLOR = "#333333";
export const RIGHT_SIDEBAR_SELECTED_LINE_COLOR = "#1976d2";

export const getLayoutBgColor = (): string => {
  const env = import.meta.env.VITE_APP_ENV;
  return env === "dev" ? LAYOUT_DEV_BG_COLOR : LAYOUT_BG_COLOR;
};

export enum APISecurity {
  NONE = "NONE",
  AUTH0_GENERAL = "AUTH0_GENERAL",
  AUTH0_SUPER_USER = "AUTH0_SUPER_USER",
}

export enum ParentTab {
  main = "main",
  sub = "sub",
}
export const ParentTabLabel = new Map<ParentTab, string>([
  [ParentTab.main, "メイン機能"],
  [ParentTab.sub, "サブ機能"],
]);

export enum EditorMenu {
  upload = "upload",
  crop = "crop",
  minorAdjust = "minorAdjust",
  generate = "generate",
  faceInpaint = "faceInpaint",
  upscale = "upscale",
  transparent = "transparent",
  placing = "placing",
  finishBatch = "finishBatch",
  generateBackground = "generateBackground",
  changeBackgroundAngle = "changeBackgroundAngle",
  // sub
  imageSearch = "imageSearch",
  colorPainting = "colorPainting",
  painting = "painting",
  tag = "tag",
  fill = "fill",
  faceExpression = "faceExpression",
  poseExtraction = "poseExtraction",
  charaGenerating = "charaGenerating",
  charaModelPrediction = "charaModelPrediction",
  charaTraining = "charaTraining",
}

export const EditorMenuLabel = new Map<EditorMenu, string>([
  [EditorMenu.upload, "アップロード"],
  [EditorMenu.crop, "コマの切り抜き"],
  [EditorMenu.minorAdjust, "コマの修正"],
  [EditorMenu.fill, "画像修正"],
  [EditorMenu.imageSearch, "ストック画像検索"],
  [EditorMenu.colorPainting, "下塗り"],
  [EditorMenu.painting, "着彩"],
  [EditorMenu.tag, "タグ付け"],
  [EditorMenu.generate, "オートペン入れ（全体）"],
  [EditorMenu.faceInpaint, "オートペン入れ（部分）"],
  [EditorMenu.upscale, "拡大"],
  [EditorMenu.transparent, "背景透明化"],
  [EditorMenu.placing, "ネームへの再配置"],
  [EditorMenu.finishBatch, "仕上げ"],
  [EditorMenu.generateBackground, "背景生成"],
  [EditorMenu.changeBackgroundAngle, "背景アングル変更"],
  [EditorMenu.generateBackground, "写真背景変換"],
  [EditorMenu.faceExpression, "表情調整"],
  [EditorMenu.poseExtraction, "ポーズ抽出"],
  [EditorMenu.charaGenerating, "キャラクター出力"],
  [EditorMenu.charaModelPrediction, "キャラクターモデル推定"],
  [EditorMenu.charaTraining, "キャラクター学習"],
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
  name2lineart_v2_0 = "name2lineart_v2.0",
}

export const fixingControlNetModelOptionsLabel: Record<FixingControlNetModelOptions, string> = {
  [FixingControlNetModelOptions.name2lineart_v2_0]: "ネームto線画_v2",
};

export enum GeneratingControlNetModelOptions {
  name2lineart_v1_0 = "name2lineart_v1.0",
  name2lineart_v2_0 = "name2lineart_v2.0",
  controlbody_v1_0 = "controlbody_v1.0",
}

export const generatingControlNetModelOptionsLabel: Record<GeneratingControlNetModelOptions, string> = {
  [GeneratingControlNetModelOptions.name2lineart_v1_0]: "ネームto線画_v1",
  [GeneratingControlNetModelOptions.name2lineart_v2_0]: "ネームto線画_v2",
  [GeneratingControlNetModelOptions.controlbody_v1_0]: "ポーズトレース_v1",
};

export enum FaceInpaintControlNetModelOptions {
  name2lineart_v1_0 = "name2lineart_v1.0",
  name2lineart_v2_0 = "name2lineart_v2.0",
  controlbody_v1_0 = "controlbody_v1.0",
}

export const faceInpaintControlNetModelOptionsLabel: Record<FaceInpaintControlNetModelOptions, string> = {
  [FaceInpaintControlNetModelOptions.name2lineart_v1_0]: "ネームto線画_v1",
  [FaceInpaintControlNetModelOptions.name2lineart_v2_0]: "ネームto線画_v2",
  [FaceInpaintControlNetModelOptions.controlbody_v1_0]: "ポーズトレース_v1",
};

type LoRaModelGroup = {
  artist: string;
  works: {
    title: string;
    models: AvailableModelVO[];
  }[];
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
  perspective: [
    "looking straight",
    "looking down",
    "looking up",
    "looking at viewer",
    "looking to the side",
    "closed eyes",
  ],
  composition: ["close-up", "face", "shoulders", "upper body", "full body"], // shouldersはロジックでfaceに統合する
  mouth: ["open mouth", "parted lips", "closed mouth"],
};
export type OftenUsePromptSetKeyType = keyof typeof OFTEN_USE_PROMPT_SET;

export const OFTEN_USE_PROMPT_SET_LABELS: Record<string, string> = {
  // angle
  "from front": "正面から",
  "from behind": "真後ろから",
  "diagonally in front": "ななめ前から",
  "diagonally behind": "ななめ後ろから",
  "from side": "真横から",
  "from above": "上から",
  "from below": "下から",
  // perspective
  "looking straight": "まっすぐ見る",
  "looking down": "下を見る",
  "looking up": "上を見る",
  "looking at viewer": "こちらを見る",
  "looking to the side": "横を見る",
  "closed eyes": "目を閉じる",
  // composition
  "close-up": "顔のアップ",
  face: "頭",
  shoulders: "肩上", // shouldersはロジックでfaceに統合する
  "upper body": "上半身",
  "full body": "全身",
  // mouth
  "open mouth": "口を開ける",
  "parted lips": "口を少し開ける",
  "closed mouth": "口を閉じる",
};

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
  "pointy ears",
];

export enum LoRaTrainingModelOptions {
  pen_base_v1_0 = "pen_base_v1.0",
  mita_v3_6_merged = "mita_v3.6-merged",
}

export const loraTrainingModelFiles: Record<LoRaTrainingModelOptions, string> = {
  [LoRaTrainingModelOptions.pen_base_v1_0]: "pen_base_v1.0-training.safetensors",
  [LoRaTrainingModelOptions.mita_v3_6_merged]: "mita_v3.6-merged.safetensors",
};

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

export enum ElementaryBodyType {
  sotai_line_m_v1_sd_v2 = "sotai_line_m_v1_sd_v2=0.0.fbx",
  sotai_line_f_v1_sd_v2 = "sotai_line_f_v1_sd_v2=0.0.fbx",
  ControlBody_v2 = "ControlBody_v2_sd_v2=0.0.fbx",
}

export const elementaryBodyTypeOptionsLabel: Record<ElementaryBodyType, string> = {
  [ElementaryBodyType.sotai_line_m_v1_sd_v2]: "ベース素体_m",
  [ElementaryBodyType.sotai_line_f_v1_sd_v2]: "ベース素体_f",
  [ElementaryBodyType.ControlBody_v2]: "ControlBody_v2",
};

export enum CharaGeneratingControlNetModelOptions {
  controlbody = "controlbody",
  name2lineart_v1_0 = "name2lineart_v1.0",
}

export const charaGeneratingControlNetModelOptionsLabel: Record<CharaGeneratingControlNetModelOptions, string> = {
  [CharaGeneratingControlNetModelOptions.controlbody]: "ControlBody",
  [CharaGeneratingControlNetModelOptions.name2lineart_v1_0]: "ネームto線画_v1",
};

type ModelFilterOptions = {
  colorPalette?: boolean;
  painting?: boolean;
};

export const convertAvailableModelsToLoRaModelGroups = (
  availableModels: AvailableModelVO[],
  filterOptions?: ModelFilterOptions,
): LoRaModelGroup[] => {
  // フィルタリング処理
  let filteredModels = availableModels;
  console.log("filterOptions:", filteredModels);
  if (filterOptions) {
    filteredModels = availableModels.filter((model) => {
      // color_palette フィルタリング
      if (filterOptions.colorPalette === true) {
        const hasColorPalette =
          model.params.color_palette &&
          model.params.color_palette.length > 0 &&
          !model.params.color_palette.includes("no_color_palette");
        if (hasColorPalette) return true;
      } else if (filterOptions.painting === true) {
        const isPainting = model.params.painting;
        if (isPainting) return true;
      }
      return false;
    });
  } else {
    // option なしの場合は各条件を除外したものを返す
    filteredModels = availableModels.filter((model) => {
      const hasColorPalette =
        model.params.color_palette &&
        model.params.color_palette.length > 0 &&
        !model.params.color_palette.includes("no_color_palette");
      const isPainting = model.params.painting;

      if (hasColorPalette || isPainting) return false;
      return true;
    });
  }

  const artistWorkMap = new Map<string, Map<string, AvailableModelVO[]>>();
  console.log("filteredModels:", filteredModels);
  for (const model of filteredModels) {
    const { artist, title } = model.params;

    let workMap = artistWorkMap.get(artist);
    if (!workMap) {
      workMap = new Map<string, AvailableModelVO[]>();
      artistWorkMap.set(artist, workMap);
    }

    let list = workMap.get(title);
    if (!list) {
      list = [];
      workMap.set(title, list);
    }

    list.push(model);
  }

  const loraModelGroups: LoRaModelGroup[] = [];
  artistWorkMap.forEach((workMap, artist) => {
    const works: { title: string; models: AvailableModelVO[] }[] = [];
    workMap.forEach((models, title) => {
      // モデルを model_order でソート
      const sortedModels = models.sort((a, b) => a.params.model_order - b.params.model_order);
      works.push({ title, models: sortedModels });
    });
    // works を title_order でソート
    works.sort((a, b) => {
      const aOrder = a.models[0]?.params.title_order ?? 0;
      const bOrder = b.models[0]?.params.title_order ?? 0;
      return aOrder - bOrder;
    });
    loraModelGroups.push({ artist, works });
  });
  // loraModelGroups を artist_order でソート
  loraModelGroups.sort((a, b) => {
    const aOrder = a.works[0]?.models[0]?.params.artist_order ?? 0;
    const bOrder = b.works[0]?.models[0]?.params.artist_order ?? 0;
    return aOrder - bOrder;
  });
  console.log("loraModelGroups:", loraModelGroups);

  return loraModelGroups;
};

export type CropTargetRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
