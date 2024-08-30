import type { EditorMenu } from "../const";

export type OperationHistoryVO = {
  id: string;
  operation: EditorMenu;
  contentUrl: string;
  createdAt: string;
};
