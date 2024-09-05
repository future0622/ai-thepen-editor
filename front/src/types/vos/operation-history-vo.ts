import type { EditorMenu } from "../const";

export type OperationHistoryVO = {
  id: string;
  operation: EditorMenu;
  isSelecting: boolean;
  contentUrl: string;
  file: File;
  createdAt: string;
};
