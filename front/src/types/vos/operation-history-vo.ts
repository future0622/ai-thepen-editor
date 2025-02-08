import type { EditorMenu } from "../const";

export type OperationHistoryVO = {
  id: string;
  operation: EditorMenu;
  isSelecting: boolean;
  contentUrl: string;
  file: File;
  croppedArea: [number, number, number, number] | null; //left, upper, right, lower¥
  config: string | null;
  filledImage: string | null;
  createdAt: string;
};
