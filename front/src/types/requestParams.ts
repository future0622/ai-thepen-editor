import type {
  CharaGeneratingControlNetModelOptions,
  ElementaryBodyType,
  FaceInpaintControlNetModelOptions,
  FixingControlNetModelOptions,
  GeneratingControlNetModelOptions,
  MinorAdjustMode,
  TaggingModelOptions,
  UpscaleScaleOptions,
} from "./const";
import { AvailableModelVO } from "./vos/available-models-vo";

export type CropRequestParams = {
  cropTargetRect: [number, number, number, number] | null;
};

export type UpscaleRequestParams = {
  scale: UpscaleScaleOptions;
};

export type TaggingRequestParams = {
  model: TaggingModelOptions;
};

export type FixingRequestParams = {
  num: number;
  controlNetModel: FixingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  currentLineWidth: number; // 10-80
  prompt: string;
  negativePrompt: string;
  points: number[];
  oftenUsePrompts: string[];
};

export type MinorAdjustParams = {
  currentLineWidth: number; // 1-80
  mode: MinorAdjustMode;
};

export type GeneratingRequestParams = {
  controlNetModel: GeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  placeInPanel: boolean;
  boldness: number; // -10~10
};

export type FaceInpaintRequestParams = {
  num: number;
  controlNetModel: FaceInpaintControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  boldness: number; // -10~10
  points: number[];
  currentLineWidth: number;
  refImage: { file: File; url: string } | null;
  placeInPanel: boolean;
};

export type CanvasUiStateType = {
  stageScale: number;
  isPanning: boolean;
  dragStartPosition: { x: number; y: number };
  stagePosition: { x: number; y: number };
  imagePosition: { x: number; y: number };
  imageScale: number;
};

export type FaceExpressionRequestParams = {
  head: {
    rotatePitch: number;
    rotateYaw: number;
    rotateRoll: number;
  };
  eyes: {
    eyebrow: number;
    blink: number;
    wink: number;
    pupilX: number;
    pupilY: number;
  };
  mouth: {
    aaa: number;
    eee: number;
    woo: number;
    smile: number;
  };
  settings: {
    srcRatio: number;
    sampleRatio: number;
    cropFactor: number;
    outputQuality: number;
  };
};

export type FixingDrawLineType = {
  confirmedFillTargetLines: { points: number[]; lineWidth: number }[];
};

export type FaceInpaintDrawLineType = {
  confirmedFillTargetLines: { points: number[]; lineWidth: number }[];
};

export type PoseExtractionRequestParams = {
  elementaryBodyType: ElementaryBodyType;
};

export type CharaGeneratingRequestParams = {
  controlNetModel: CharaGeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: AvailableModelVO | null;
  loraStrength: number; // 0-1
  seedValue: number; // default: 1000000000
  num: number;
  prompt: string;
  negativePrompt: string;
  oftenUsePrompts: string[];
  placeInPanel: boolean;
};
