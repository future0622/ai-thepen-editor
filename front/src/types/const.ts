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
  crop = "crop",
  tag = "tag",
  fill = "fill",
  generate = "generate",
  upscale = "upscale",
  transparent = "transparent",
}
