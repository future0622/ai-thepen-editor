import type {
  FixingControlNetModelOptions,
  GeneratingControlNetModelOptions,
  LoRaModelOptions,
  TaggingModelOptions,
  UpscaleScaleOptions,
} from "./const";

export type UpscaleRequestParams = {
  scale: UpscaleScaleOptions;
};

export type TaggingRequestParams = {
  model: TaggingModelOptions;
};

export type FixingRequestParams = {
  controlNetModel: FixingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: LoRaModelOptions;
  prompt: string;
  negativePrompt: string;
};

export type GeneratingRequestParams = {
  controlNetModel: GeneratingControlNetModelOptions;
  controlNetStrength: number; // 0-1
  loraModel: LoRaModelOptions;
  loraStrength: number; // 0-1
  prompt: string;
  negativePrompt: string;
};
