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
  beta1 = "beta1",
  beta2 = "beta2",
}
export const ParentTabLabel = new Map<ParentTab, string>([
  [ParentTab.main, "メイン機能"],
  [ParentTab.beta1, "試用機能①"],
  [ParentTab.beta2, "試用機能②"],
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
  // beta1
  faceExpression = "faceExpression",
  // beta2
  poseExtraction = "poseExtraction",
  charaGenerating = "charaGenerating",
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
  [EditorMenu.poseExtraction, "ポーズ抽出"],
  [EditorMenu.charaGenerating, "キャラクター出力"],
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

export enum LoRaModelOptions {
  newmadoka = "newmadoka",
  newiwata = "newiwata",
  newhamao = "newhamao",
  iwata = "iwata",
  hamao = "hamao",
  madoka = "madoka",
  zaizen = "zaizen",
  mita = "mita",
  nishikawa = "nishikawa",
  tsurumi = "tsurumi",
  yamazaki = "yamazaki",
  kajiwara = "kajiwara",
  hirai = "hirai",
  hajime = "hajime",
  higashiyama = "higashiyama",
  tetsuko = "tetsuko",
  sasaki = "sasaki",
  kajiwaraJun = "kajiwara-jun",
  tsutsuno = "tsutsuno",
  aida = "aida",
  aSensei = "a-sensei",
  sakai = "sakai",
  ichima = "ichima",
  bSan = "b-san",
  gajoin = "gajoin",
  marushiro = "marushiro",
  sakasaki = "sakasaki",
  washibuchi = "washibuchi",
  kishida = "kishida",
  kishidaBrother = "kishida_brother",
  kishidaMother = "kishida_mother",
  kishidaFather = "kishida_father",
  tsubasa = "tsubasa",
  nanami = "nanami",
  nijomaru = "nijomaru",
  hoshikawa = "hoshikawa",
  hiromori = "hiromori",
}

const mitaDrEggsLoRas = [
  LoRaModelOptions.newmadoka,
  LoRaModelOptions.newiwata,
  LoRaModelOptions.newhamao,
  LoRaModelOptions.madoka,
  LoRaModelOptions.iwata,
  LoRaModelOptions.hamao,
  LoRaModelOptions.tsurumi,
  LoRaModelOptions.yamazaki,
  LoRaModelOptions.kajiwara,
  LoRaModelOptions.hirai,
  LoRaModelOptions.nishikawa,
  LoRaModelOptions.sakai,
  LoRaModelOptions.mita,
];
const mitaInvesLoRas = [LoRaModelOptions.zaizen];
const mitaYoshinoyaLoRas = [LoRaModelOptions.nijomaru];
const mizunoLoRas = [
  LoRaModelOptions.hajime,
  LoRaModelOptions.higashiyama,
  LoRaModelOptions.tetsuko,
  LoRaModelOptions.sasaki,
  LoRaModelOptions.kajiwaraJun,
];

const ichimaLoRas = [
  LoRaModelOptions.tsutsuno,
  LoRaModelOptions.aida,
  LoRaModelOptions.aSensei,
  LoRaModelOptions.ichima,
  LoRaModelOptions.bSan,
  LoRaModelOptions.gajoin,
  LoRaModelOptions.marushiro,
  LoRaModelOptions.sakasaki,
  LoRaModelOptions.washibuchi,
  LoRaModelOptions.hoshikawa,
  LoRaModelOptions.hiromori,
];

const kishidaLoRas = [
  LoRaModelOptions.kishida,
  LoRaModelOptions.kishidaBrother,
  LoRaModelOptions.kishidaMother,
  LoRaModelOptions.kishidaFather,
  LoRaModelOptions.nanami,
];

const takahashiLoRas = [LoRaModelOptions.tsubasa];

export const loraLabelsMap: Record<LoRaModelOptions, string> = {
  [LoRaModelOptions.newmadoka]: "新円LoRA",
  [LoRaModelOptions.newiwata]: "新岩田LoRA",
  [LoRaModelOptions.newhamao]: "新浜尾LoRA",
  [LoRaModelOptions.madoka]: "円LoRA",
  [LoRaModelOptions.iwata]: "岩田LoRA",
  [LoRaModelOptions.hamao]: "浜尾LoRA",
  [LoRaModelOptions.tsurumi]: "鶴見LoRA",
  [LoRaModelOptions.yamazaki]: "山崎LoRA",
  [LoRaModelOptions.kajiwara]: "梶原LoRA",
  [LoRaModelOptions.hirai]: "平井LoRA",
  [LoRaModelOptions.mita]: "三田画風LoRA",
  [LoRaModelOptions.nishikawa]: "西川LoRA",
  [LoRaModelOptions.sakai]: "酒井LoRA",
  [LoRaModelOptions.zaizen]: "財前LoRA",
  [LoRaModelOptions.hajime]: "ハジメLoRA",
  [LoRaModelOptions.higashiyama]: "東山LoRA",
  [LoRaModelOptions.tetsuko]: "テツコLoRA",
  [LoRaModelOptions.sasaki]: "佐々木LoRA",
  [LoRaModelOptions.kajiwaraJun]: "梶原LoRA",
  [LoRaModelOptions.tsutsuno]: "筒野LoRA",
  [LoRaModelOptions.aida]: "愛田LoRA",
  [LoRaModelOptions.aSensei]: "A先生LoRA",
  [LoRaModelOptions.ichima]: "市真画風LoRA",
  [LoRaModelOptions.bSan]: "BLoRA",
  [LoRaModelOptions.gajoin]: "我上院LoRA",
  [LoRaModelOptions.marushiro]: "丸城LoRA",
  [LoRaModelOptions.sakasaki]: "坂咲LoRA",
  [LoRaModelOptions.washibuchi]: "鷲淵LoRA",
  [LoRaModelOptions.kishida]: "岸田LoRA",
  [LoRaModelOptions.kishidaBrother]: "岸田弟LoRA",
  [LoRaModelOptions.kishidaMother]: "岸田母LoRA",
  [LoRaModelOptions.kishidaFather]: "岸田父LoRA",
  [LoRaModelOptions.tsubasa]: "翼LoRA",
  [LoRaModelOptions.nanami]: "七海LoRA",
  [LoRaModelOptions.nijomaru]: "二条丸LoRA",
  [LoRaModelOptions.hoshikawa]: "星川LoRA",
  [LoRaModelOptions.hiromori]: "広森LoRA",
};

export const getLoRaLabel = (model: LoRaModelOptions): string => {
  return loraLabelsMap[model] || "";
};

type LoRaModelGroup = {
  artist: string;
  works: {
    title: string;
    characters: {
      label: string;
      value: LoRaModelOptions;
    }[];
  }[];
};

export const loraModelGroups = [
  {
    artist: "三田紀房",
    works: [
      {
        title: "Dr. Eggs",
        characters: mitaDrEggsLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
      {
        title: "インベスターZ",
        characters: mitaInvesLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
      {
        title: "吉野家",
        characters: mitaYoshinoyaLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
    ],
  },
  {
    artist: "水野ジュンイチロ",
    works: [
      {
        title: "ハジメ部長の憂鬱",
        characters: mizunoLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
    ],
  },
  {
    artist: "市真ケンジ",
    works: [
      {
        title: "群脳教室",
        characters: ichimaLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
    ],
  },
  {
    artist: "岸田奈美",
    works: [
      {
        title: "エッセイ漫画",
        characters: kishidaLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
    ],
  },
  {
    artist: "高橋陽一",
    works: [
      {
        title: "キャプテン翼",
        characters: takahashiLoRas.map((lora) => ({
          label: `${getLoRaLabel(lora)}`,
          value: lora,
        })),
      },
    ],
  },
];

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
  composition: ["close-up", "face", "upper body", "full body"],
  mouth: ["open mouth", "parted lips", "closed mouth"],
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

export enum ElementaryBodyType {
  ControlBody_v2 = "ControlBody_v2",
}

export enum CharaGeneratingControlNetModelOptions {
  controlbody = "controlbody",
  name2lineart_v1_0 = "name2lineart_v1.0",
}

export const charaGeneratingControlNetModelOptionsLabel: Record<CharaGeneratingControlNetModelOptions, string> = {
  [CharaGeneratingControlNetModelOptions.controlbody]: "ControlBody",
  [CharaGeneratingControlNetModelOptions.name2lineart_v1_0]: "ネームto線画_v1",
};

export const LoRaTriggerWords: Record<LoRaModelOptions, string[]> = {
  [LoRaModelOptions.newmadoka]: ["newmadoka", "1boy", "solo"],
  [LoRaModelOptions.newiwata]: ["newiwata", "1girl", "solo"],
  [LoRaModelOptions.newhamao]: ["newhamao", "1boy", "solo"],
  [LoRaModelOptions.iwata]: ["iwata", "1girl", "solo"],
  [LoRaModelOptions.hamao]: ["hamao", "1boy", "solo"],
  [LoRaModelOptions.madoka]: ["madoka", "1boy", "solo"],
  [LoRaModelOptions.zaizen]: ["zaizen", "1boy", "solo"],
  [LoRaModelOptions.mita]: ["mita", "monochrome"],
  [LoRaModelOptions.nishikawa]: ["nishikawa", "1girl", "solo"],
  [LoRaModelOptions.sakai]: ["sakai", "1boy", "solo"],
  [LoRaModelOptions.tsurumi]: ["tsurumi", "1girl", "solo"],
  [LoRaModelOptions.yamazaki]: ["yamazaki", "1boy", "solo"],
  [LoRaModelOptions.kajiwara]: ["kajiwara", "1boy", "solo"],
  [LoRaModelOptions.hirai]: ["hirai", "1girl", "solo"],
  [LoRaModelOptions.hajime]: ["hajime", "1boy", "solo"],
  [LoRaModelOptions.higashiyama]: ["higashiyama", "1girl", "solo"],
  [LoRaModelOptions.tetsuko]: ["tetsuko", "1girl", "solo"],
  [LoRaModelOptions.sasaki]: ["sasaki", "1girl", "solo"],
  [LoRaModelOptions.kajiwaraJun]: ["kajiwara-jun", "1boy", "solo"],
  [LoRaModelOptions.tsutsuno]: ["tsutsuno", "1boy", "solo"],
  [LoRaModelOptions.aida]: ["aida", "1girl", "solo"],
  [LoRaModelOptions.aSensei]: ["a-sensei", "1girl", "solo"],
  [LoRaModelOptions.ichima]: ["ichima", "solo"],
  [LoRaModelOptions.bSan]: ["b-san", "1girl", "solo"],
  [LoRaModelOptions.gajoin]: ["gajoin", "1boy", "solo"],
  [LoRaModelOptions.marushiro]: ["marushiro", "1boy", "solo"],
  [LoRaModelOptions.sakasaki]: ["sakasaki", "1boy", "solo"],
  [LoRaModelOptions.washibuchi]: ["washibuchi", "1boy", "solo"],
  [LoRaModelOptions.kishida]: ["kishida", "1girl", "solo"],
  [LoRaModelOptions.kishidaBrother]: ["kishida-brother", "1boy", "solo"],
  [LoRaModelOptions.kishidaMother]: ["kishida-mother", "1girl", "solo"],
  [LoRaModelOptions.kishidaFather]: ["kishida-father", "1boy", "solo"],
  [LoRaModelOptions.tsubasa]: ["tsubasa", "1boy", "solo"],
  [LoRaModelOptions.nanami]: ["nanami", "1girl", "solo"],
  [LoRaModelOptions.nijomaru]: ["nijomaru", "1boy", "solo"],
  [LoRaModelOptions.hoshikawa]: ["hoshikawa", "1boy", "solo"],
  [LoRaModelOptions.hiromori]: ["hiromori", "1girl", "solo"],
};

export enum USER_TEAM {
  admin = "admin",
  jun = "jun",
  test = "test",
  webtoon = "webtoon",
  other = "other",
}

export const userTeamLoraModelGroupMap: Record<USER_TEAM, LoRaModelGroup[]> = {
  [USER_TEAM.admin]: loraModelGroups,
  [USER_TEAM.jun]: loraModelGroups.filter((group) => group.artist === "水野ジュンイチロ"),
  [USER_TEAM.test]: loraModelGroups.filter((group) => group.artist === "水野ジュンイチロ"),
  [USER_TEAM.webtoon]: loraModelGroups.filter((group) => group.artist === "水野ジュンイチロ"),
  [USER_TEAM.other]: loraModelGroups.filter((group) => group.artist === "水野ジュンイチロ"),
};

export const getLoraModelGroupsByTeam = (team: USER_TEAM): LoRaModelGroup[] => {
  return userTeamLoraModelGroupMap[team] || [];
};

export const getUserTeamFromEmail = (email: string): USER_TEAM => {
  const adminEmails = [
    "s.akamatsu@thepen.co.jp",
    "s.nagai@thepen.co.jp",
    "eisuke.ueta@jinbay.co.jp",
    "tamaru_t@intheos.co.jp",
    "pxx.rai@gmail.com",
    "h.hikawa@thepen.co.jp",
    "k.ikuta@visual-bank.co.jp",
    "m.kasai@visual-bank.co.jp",
    "n.hosoi@visual-bank.co.jp",
    "y.saito@visual-bank.co.jp",
    "a.takeda@visual-bank.co.jp",
    "yokosexy45@gmail.com",
  ];

  const junEmails = ["junfujisawa6251@gmail.com"];

  const testEmails = ["t.otsuka@thepen.co.jp", "orange.m0912@gmail.com", "shibuya.shogo@celsys.com"];

  if (adminEmails.includes(email)) return USER_TEAM.admin;
  if (junEmails.includes(email)) return USER_TEAM.jun;
  if (testEmails.includes(email)) return USER_TEAM.test;

  // Check for webtoon domain
  if (email.endsWith("@webtoon.com")) return USER_TEAM.webtoon;

  return USER_TEAM.other;
};
