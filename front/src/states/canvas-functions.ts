import { CanvasUiStateType } from "./../types/requestParams";

export function computeCanvasUiState(prev: CanvasUiStateType, newStageScale: number): CanvasUiStateType {
  const prevCenter = {
    x: prev.stagePosition.x + (prev.imagePosition.x + (prev.imageSize.width / 2) * prev.imageScale) * prev.stageScale,
    y: prev.stagePosition.y + (prev.imagePosition.y + (prev.imageSize.height / 2) * prev.imageScale) * prev.stageScale,
  };

  const newCenter = {
    x: prev.stagePosition.x + (prev.imagePosition.x + (prev.imageSize.width / 2) * prev.imageScale) * newStageScale,
    y: prev.stagePosition.y + (prev.imagePosition.y + (prev.imageSize.height / 2) * prev.imageScale) * newStageScale,
  };

  const centerSub = {
    x: newCenter.x - prevCenter.x,
    y: newCenter.y - prevCenter.y,
  };

  const newStagePosition = {
    x: prev.stagePosition.x - centerSub.x,
    y: prev.stagePosition.y - centerSub.y,
  };

  return {
    ...prev,
    stageScale: newStageScale,
    stagePosition: newStagePosition,
  };
}
