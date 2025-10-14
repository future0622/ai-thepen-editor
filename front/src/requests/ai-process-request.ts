import JSZip from "jszip";
import { loraTrainingModelFiles } from "../types/const";
import type { JobStatusResponse } from "../types/jobTypes";
import type {
  ChangeBackgroundAngleRequestParams,
  CharaGeneratingRequestParams,
  CharaTrainingRequestParams,
  ColorPaintingRequestParams,
  CropRequestParams,
  FaceExpressionRequestParams,
  FaceInpaintRequestParams,
  FixingRequestParams,
  GenerateBackgroundRequestParams,
  GeneratingRequestParams,
  ImageSearchRequestParams,
  PaintingRequestParams,
  PoseExtractionRequestParams,
  TaggingRequestParams,
  UpscaleRequestParams,
} from "../types/requestParams";
import { AxiosUtil } from "../utils/axios-util";

export const AIProcessRequest = {
  async crop(
    accessToken: string,
    imageFile: File,
    requestParams: CropRequestParams,
  ): Promise<{ blob: Blob; originalSize: [number, number] }> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined);
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    if (requestParams.cropTargetRect) formData.append("crop_area", JSON.stringify(requestParams.cropTargetRect));
    const response = await axios
      .post<{ file_data: string; original_size: [number, number]; filename: string }>("/operate/crop", formData)
      .catch(() => {
        throw new Error("Failed to crop");
      });

    // base64をBlobに変換
    const byteCharacters = atob(response.data.file_data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "image/png" });

    return {
      blob,
      originalSize: response.data.original_size,
    };
  },
  async upscale(accessToken: string, imageFile: File, requestParams: UpscaleRequestParams): Promise<Blob> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("scale", requestParams.scale.toString());
    const response = await axios.post<Blob>("/operate/upscale", formData).catch(() => {
      throw new Error("Failed to upscale");
    });
    return response.data;
  },
  async transparent(accessToken: string, imageFile: File): Promise<Blob> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    const response = await axios.post<Blob>("/operate/transparent", formData).catch(() => {
      throw new Error("Failed to transparent");
    });
    return response.data;
  },
  async tagging(accessToken: string, imageFile: File, requestParams: TaggingRequestParams): Promise<string[]> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined);
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("model", requestParams.model);
    const response = await axios.post<string[]>("/operate/tagging", formData).catch(() => {
      throw new Error("Failed to tagging");
    });
    return response.data;
  },
  async imageSearch(accessToken: string, requestParams: ImageSearchRequestParams): Promise<Blob[]> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("image_id", requestParams.imageId);
    const response = await axios.post<Blob>("/operate/image-search", formData).catch(() => {
      throw new Error("Failed to image search");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    for (const fileName in content.files) {
      const file = content.files[fileName];
      const imageBlob = await file.async("blob");
      imageFiles.push(imageBlob);
    }
    return imageFiles;
  },
  async fixing(accessToken: string, imageFile: File, requestParams: FixingRequestParams): Promise<Blob[]> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const prompts = requestParams.prompt
      ? `${requestParams.prompt}` + "出力は画像のみ。説明テキストは返さないでください。"
      : "";
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("model", requestParams.model);
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", prompts);
    formData.append("NL_mode", requestParams.NL_mode.toString());
    formData.append("points", JSON.stringify(requestParams.points));

    // 参照画像を追加（最大6枚）
    for (const refImage of requestParams.refImages) {
      formData.append("ref_images", refImage.file);
    }

    const response = await axios.post<Blob>("/operate/fixing", formData).catch(() => {
      throw new Error("Failed to fixing");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    for (const fileName in content.files) {
      const file = content.files[fileName];
      const imageBlob = await file.async("blob"); // バイナリデータをblob形式で取得
      imageFiles.push(imageBlob);
    }
    return imageFiles;
  },
  async generating(
    accessToken: string,
    imageFile: File,
    requestParams: GeneratingRequestParams,
    croppedArea: [number, number, number, number] | null,
  ): Promise<{ images: Blob[]; config: string }> {
    if (!requestParams.loraModel) throw new Error("Lora model is required for generating");
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    // shouldersをfaceに統合
    const oftenUsePrompts = [
      ...new Set(requestParams.oftenUsePrompts.map((prompt) => (prompt === "shoulders" ? "face" : prompt))),
    ];
    const defaultTags = [requestParams.loraModel.params.trigger_words, ...oftenUsePrompts, ...requestParams.featureTags]
      .filter(Boolean)
      .join(", ");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("control_net_model", requestParams.controlNetModel);
    formData.append("control_net_strength", requestParams.controlNetStrength.toString());
    formData.append("lora_strength", requestParams.loraStrength.toString());
    formData.append("seed_value", requestParams.seedValue.toString());
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("negative_prompt", requestParams.negativePrompt);
    formData.append("place_in_panel", requestParams.placeInPanel.toString());
    formData.append("boldness", requestParams.boldness.toString());
    formData.append("lora_file_name", requestParams.loraModel.file_name);
    formData.append("checkpoint_file_name", requestParams.loraModel.params.checkpoint_file_name);
    formData.append("default_tags", defaultTags);
    formData.append("NL_mode", requestParams.NL_mode.toString());
    if (croppedArea) formData.append("cropped_area_json", JSON.stringify(croppedArea));
    const response = await axios.post<Blob>("/operate/generating", formData).catch(() => {
      throw new Error("Failed to generating");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";
    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }
    return { images: imageFiles, config: configJson };
  },

  async painting(
    accessToken: string,
    requestParams: PaintingRequestParams,
  ): Promise<{ images: Blob[]; config: string }> {
    if (!requestParams.loraModel) throw new Error("Lora model is required for painting");
    if (!requestParams.lineartImage) throw new Error("Lineart image is required for painting");
    if (!requestParams.colorImage) throw new Error("Color image is required for painting");

    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    // shouldersをfaceに統合
    const oftenUsePrompts = [
      ...new Set(requestParams.oftenUsePrompts.map((prompt) => (prompt === "shoulders" ? "face" : prompt))),
    ];
    const defaultTags = [requestParams.loraModel.params.trigger_words, ...oftenUsePrompts, ...requestParams.featureTags]
      .filter(Boolean)
      .join(", ");
    const formData = new FormData();
    formData.append("lineart_file", requestParams.lineartImage.file);
    formData.append("color_file", requestParams.colorImage.file);
    formData.append("control_net_model", requestParams.controlNetModel);
    formData.append("control_net_strength", requestParams.controlNetStrength.toString());
    formData.append("lora_strength", requestParams.loraStrength.toString());
    formData.append("seed_value", requestParams.seedValue.toString());
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("negative_prompt", requestParams.negativePrompt);
    formData.append("place_in_panel", requestParams.placeInPanel.toString());
    formData.append("boldness", requestParams.boldness.toString());
    formData.append("lora_file_name", requestParams.loraModel.file_name);
    formData.append("checkpoint_file_name", requestParams.loraModel.params.checkpoint_file_name);
    formData.append("default_tags", defaultTags);
    formData.append("NL_mode", requestParams.NL_mode.toString());
    const response = await axios.post<Blob>("/operate/painting", formData).catch(() => {
      throw new Error("Failed to painting");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";
    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }
    return { images: imageFiles, config: configJson };
  },

  async faceInpaint(
    accessToken: string,
    imageFile: File,
    requestParams: FaceInpaintRequestParams,
    croppedArea: [number, number, number, number] | null,
  ): Promise<{ images: Blob[]; config: string; filled: string }> {
    if (!requestParams.loraModel) throw new Error("Lora model is required for face inpaint");
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    // shouldersをfaceに統合
    const oftenUsePrompts = [
      ...new Set(requestParams.oftenUsePrompts.map((prompt) => (prompt === "shoulders" ? "face" : prompt))),
    ];
    const defaultTags = [requestParams.loraModel.params.trigger_words, ...oftenUsePrompts, ...requestParams.featureTags]
      .filter(Boolean)
      .join(", ");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("num", requestParams.num.toString());
    formData.append("control_net_model", requestParams.controlNetModel);
    formData.append("control_net_strength", requestParams.controlNetStrength.toString());
    formData.append("lora_file_name", requestParams.loraModel.file_name);
    formData.append("checkpoint_file_name", requestParams.loraModel.params.checkpoint_file_name);
    formData.append("lora_strength", requestParams.loraStrength.toString());
    formData.append("seed_value", requestParams.seedValue.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("negative_prompt", requestParams.negativePrompt);
    formData.append("boldness", requestParams.boldness.toString());
    formData.append("points", JSON.stringify(requestParams.points));
    formData.append("ref_image", requestParams.refImage?.file ?? "");
    formData.append("place_in_panel", requestParams.placeInPanel.toString());
    formData.append("default_tags", defaultTags);
    formData.append("NL_mode", requestParams.NL_mode.toString());

    if (croppedArea) formData.append("cropped_area_json", JSON.stringify(croppedArea));

    const response = await axios.post<Blob>("/operate/face-inpaint", formData).catch(() => {
      throw new Error("Failed to face-inpaint");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";
    let filledImageUrl = "";
    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        // バイナリデータをblob形式で取得
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else if (fileName.includes("filled")) {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        filledImageUrl = URL.createObjectURL(imageBlob);
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }
    return { images: imageFiles, config: configJson, filled: filledImageUrl };
  },
  async placing(
    accessToken: string,
    imageFile: File,
    croppedArea: [number, number, number, number],
    originalSize: [number, number] | null,
  ): Promise<Blob> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("cropped_area_json", JSON.stringify(croppedArea));
    if (originalSize) {
      formData.append("original_size_json", JSON.stringify(originalSize));
    }
    const response = await axios.post<Blob>("/operate/placing", formData).catch(() => {
      throw new Error("Failed to placing");
    });
    return response.data;
  },
  async faceExpression(
    accessToken: string,
    imageFile: File,
    requestParams: FaceExpressionRequestParams,
  ): Promise<Blob> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("rotate_pitch", requestParams.head.rotatePitch.toString());
    formData.append("rotate_yaw", requestParams.head.rotateYaw.toString());
    formData.append("rotate_roll", requestParams.head.rotateRoll.toString());
    formData.append("eyebrow", requestParams.eyes.eyebrow.toString());
    formData.append("blink", requestParams.eyes.blink.toString());
    formData.append("wink", requestParams.eyes.wink.toString());
    formData.append("pupil_x", requestParams.eyes.pupilX.toString());
    formData.append("pupil_y", requestParams.eyes.pupilY.toString());
    formData.append("aaa", requestParams.mouth.aaa.toString());
    formData.append("eee", requestParams.mouth.eee.toString());
    formData.append("woo", requestParams.mouth.woo.toString());
    formData.append("smile", requestParams.mouth.smile.toString());
    formData.append("src_ratio", requestParams.settings.srcRatio.toString());
    formData.append("sample_ratio", requestParams.settings.sampleRatio.toString());
    formData.append("crop_factor", requestParams.settings.cropFactor.toString());
    formData.append("output_quality", requestParams.settings.outputQuality.toString());

    const response = await axios.post<Blob>("/operate/face-expression", formData).catch(() => {
      throw new Error("Failed to change face expression");
    });
    return response.data;
  },
  async poseExtraction(
    accessToken: string,
    imageFile: File,
    requestParams: PoseExtractionRequestParams,
  ): Promise<Blob> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("pose_model_name", requestParams.elementaryBodyType);

    const response = await axios.post<Blob>("/operate/pose-extract", formData).catch(() => {
      throw new Error("Failed to pose extraction");
    });

    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    let outputFbxBlob: Blob | null = null;
    for (const fileName in content.files) {
      const file = content.files[fileName];
      if (fileName.includes(".glb")) {
        outputFbxBlob = await file.async("blob"); // バイナリデータをblob形式で取得
        continue;
      }
    }
    if (!outputFbxBlob) {
      throw new Error("Failed to pose extraction");
    }
    return outputFbxBlob;
  },

  async charaGenerating(
    accessToken: string,
    imageFile: File,
    requestParams: CharaGeneratingRequestParams,
    croppedArea: [number, number, number, number] | null,
  ): Promise<{ images: Blob[]; config: string }> {
    if (!requestParams.loraModel) throw new Error("Lora model is required for character generating");
    let prompts = `${requestParams.loraModel.params.trigger_words}`;
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const oftenUsePrompts =
      requestParams.oftenUsePrompts.length > 0 ? `${requestParams.oftenUsePrompts.join(",")}` : "";
    if (requestParams.prompt) prompts += `,${requestParams.prompt}`;
    if (oftenUsePrompts) prompts += `,${oftenUsePrompts}`;
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("control_net_model", requestParams.controlNetModel);
    formData.append("control_net_strength", requestParams.controlNetStrength.toString());
    formData.append("lora_model", requestParams.loraModel.model_id);
    formData.append("lora_strength", requestParams.loraStrength.toString());
    formData.append("seed_value", requestParams.seedValue.toString());
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", prompts);
    formData.append("negative_prompt", requestParams.negativePrompt);
    formData.append("place_in_panel", requestParams.placeInPanel.toString());
    if (croppedArea) formData.append("cropped_area_json", JSON.stringify(croppedArea));
    const response = await axios.post<Blob>("/operate/chara-generating", formData).catch(() => {
      throw new Error("Failed to generating");
    });
    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";
    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }
    return { images: imageFiles, config: configJson };
  },

  async generateBackground(
    accessToken: string,
    imageFile: File,
    requestParams: GenerateBackgroundRequestParams,
  ): Promise<{ images: Blob[]; config: string }> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("NL_mode", requestParams.NL_mode.toString());

    const response = await axios.post<Blob>("/operate/generate-background", formData).catch(() => {
      throw new Error("Failed to generate background");
    });

    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";

    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }

    return { images: imageFiles, config: configJson };
  },
  async executeLoraTraining(
    accessToken: string,
    userId: string,
    requestParams: CharaTrainingRequestParams,
  ): Promise<{ message: string }> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined);
    const formData = new FormData();

    formData.append("user_id", userId);
    const fileName = loraTrainingModelFiles[requestParams.trainingBaseModel as keyof typeof loraTrainingModelFiles];
    formData.append("checkpoint_file_name", fileName);
    formData.append("output_name", requestParams.outputName);
    for (const file of requestParams.imageFiles) {
      formData.append("image_files", file);
    }
    for (const file of requestParams.captionFiles) {
      formData.append("caption_files", file);
    }

    const response = await axios.post<{ message: string }>("/job/execute/lora_training", formData);

    return response.data;
  },

  async getJobStatus(accessToken: string, userId: string): Promise<JobStatusResponse> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined);
    const response = await axios.get<JobStatusResponse>(`/job/status/${encodeURIComponent(userId)}`).catch((error) => {
      console.error("Failed to get job status:", error);
      throw new Error("Failed to get job status");
    });

    return response.data;
  },
  async changeBackgroundAngle(
    accessToken: string,
    imageFile: File,
    requestParams: ChangeBackgroundAngleRequestParams,
  ): Promise<{ images: Blob[]; config: string }> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("angle_types", JSON.stringify(requestParams.angleTypes));
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("NL_mode", requestParams.NL_mode.toString());

    const response = await axios.post<Blob>("/operate/change-background-angle", formData).catch(() => {
      throw new Error("Failed to change background angle");
    });

    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";

    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }

    return { images: imageFiles, config: configJson };
  },

  async colorPainting(
    accessToken: string,
    imageFile: File,
    requestParams: ColorPaintingRequestParams,
    croppedArea: [number, number, number, number] | null,
  ): Promise<{ images: Blob[]; config: string; referencedColored: string[]; areasOnly: string[] }> {
    if (!requestParams.loraModel) throw new Error("Lora model is required for color painting");

    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");

    // shouldersをfaceに統合
    const oftenUsePrompts = [
      ...new Set(requestParams.oftenUsePrompts.map((prompt) => (prompt === "shoulders" ? "face" : prompt))),
    ];
    const defaultTags = [requestParams.loraModel.params.trigger_words, ...oftenUsePrompts, ...requestParams.featureTags]
      .filter(Boolean)
      .join(", ");

    const formData = new FormData();
    formData.append("upload_file", imageFile);
    formData.append("lora_file_name", requestParams.loraModel.file_name);
    formData.append("checkpoint_file_name", requestParams.loraModel.params.checkpoint_file_name);
    formData.append("control_net_strength", requestParams.controlNetStrength.toString());
    formData.append("lora_strength", requestParams.loraStrength.toString());
    formData.append("seed_value", requestParams.seedValue.toString());
    formData.append("num", requestParams.num.toString());
    formData.append("prompt", requestParams.prompt);
    formData.append("negative_prompt", requestParams.negativePrompt);
    formData.append("default_tags", defaultTags);
    formData.append("boldness", requestParams.boldness.toString());
    formData.append("NL_mode", requestParams.NL_mode.toString());

    // color_paletteパラメータを追加
    if (requestParams.loraModel.params.color_palette) {
      formData.append("color_palette", JSON.stringify(requestParams.loraModel.params.color_palette));
    }

    if (croppedArea) formData.append("cropped_area_json", JSON.stringify(croppedArea));

    const response = await axios.post<Blob>("/operate/color_generating", formData).catch(() => {
      throw new Error("Failed to color painting");
    });

    const zipBlob = response.data;
    const zip = new JSZip();
    const content = await zip.loadAsync(zipBlob);
    const imageFiles: Blob[] = [];
    let configJson = "";
    let referencedColoredUrl = [];
    let areasOnlyUrl = [];

    for (const fileName in content.files) {
      if (fileName.includes("config")) {
        const jsonData = await zip.file(fileName)?.async("string");
        if (jsonData) {
          configJson = JSON.parse(jsonData);
        }
      } else if (fileName.includes("reference_colored")) {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        referencedColoredUrl.push(URL.createObjectURL(imageBlob));
        imageFiles.push(imageBlob);
      } else if (fileName.includes("areas_only")) {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        areasOnlyUrl.push(URL.createObjectURL(imageBlob));
      } else {
        const file = content.files[fileName];
        const imageBlob = await file.async("blob");
        imageFiles.push(imageBlob);
      }
    }

    return {
      images: imageFiles,
      config: configJson,
      referencedColored: referencedColoredUrl,
      areasOnly: areasOnlyUrl,
    };
  },
};
