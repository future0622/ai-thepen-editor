import type { ControlNetModelOptions, LoRaModelOptions, TaggingModelOptions, UpscaleScaleOptions } from "./const";

export type UpscaleRequestParams = {
  scale: UpscaleScaleOptions;
};

export type TaggingRequestParams = {
  model: TaggingModelOptions;
};

export type FixingRequestParams = {
  controlNetModel: ControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: LoRaModelOptions;
  prompt: string;
  negativePrompt: string;
};

export type GeneratingRequestParams = {
  controlNetModel: ControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: LoRaModelOptions;
  loraStrength: number; // 0-1
  prompt: string;
  negativePrompt: string;
};
