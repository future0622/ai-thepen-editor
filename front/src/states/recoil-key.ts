const ATOM = "atom:";
const SELECTOR = "selector:";

export const RECOIL_ATOM_KEYS = {
  ACCESS_TOKEN: `${ATOM}access-token`,
  CURRENT_USER: `${ATOM}current-user`,
  CROP_PROCESS: `${ATOM}crop-process`,
  TAGGING_PROCESS: `${ATOM}tagging-process`,
  FIXING_PROCESS: `${ATOM}fixing-process`,
  MINOR_ADJUST_PROCESS: `${ATOM}minor-adjust-process`,
  GENERATING_PROCESS: `${ATOM}generating-process`,
  FACE_INPAINT_PROCESS: `${ATOM}face-inpaint-process`,
  UPSCALE_PROCESS: `${ATOM}upscale-process`,
  TRANSPARENT_PROCESS: `${ATOM}transparent-process`,
  PLACING_PROCESS: `${ATOM}placing-process`,
  FACE_EXPRESSION_PROCESS: `${ATOM}face-expression-process`,
  POSE_EXTRACTION_PROCESS: `${ATOM}pose-extraction-process`,
  CHARA_GENERATING_PROCESS: `${ATOM}chara-generating-process`,
  RIGHT_SIDE_MENU: `${ATOM}right-side-menu`,
  LEFT_SIDE_MENU: `${ATOM}left-side-menu`,
  OPERATION_HISTORY: `${ATOM}operation-history`,
  MAIN_CONTENT_WIDTH: `${ATOM}main-content-width`,
  CURRENT_INPUT_IMAGE: `${ATOM}current-image`,
  CURRENT_OUTPUT_IMAGE: `${ATOM}current-output-image`,
  CROP_PARAMS: `${ATOM}crop-params`,
  UPSCALE_PARAMS: `${ATOM}upscale-params`,
  TAGGING_PARAMS: `${ATOM}tagging-params`,
  FIXING_PARAMS: `${ATOM}fixing-params`,
  MINOR_ADJUST_PARAMS: `${ATOM}minor-adjust-params`,
  FACE_INPAINT_PARAMS: `${ATOM}face-inpaint-params`,
  GENERATING_PARAMS: `${ATOM}generating-params`,
  TAGS: `${ATOM}tags`,
  CANVAS_UI_STATE: `${ATOM}canvas-ui-state`,
  FACE_EXPRESSION_PARAMS: `${ATOM}face-expression-params`,
  FIXING_DRAW_LINE: `${ATOM}fixing-draw-line`,
  FACE_INPAINT_DRAW_LINE: `${ATOM}face-inpaint-draw-line`,
  POSE_EXTRACTION_PARAMS: `${ATOM}pose-extraction-params`,
  CHARA_GENERATING_PARAMS: `${ATOM}chara-generating-params`,
  AVAILABLE_LORA_MODELS: `${ATOM}available-lora-models`,
} as const;

export const RECOIL_SELECTOR_KEYS = {
  CATEGORY: `${SELECTOR}category`,
} as const;
