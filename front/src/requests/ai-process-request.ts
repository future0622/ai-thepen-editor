import { AxiosUtil } from "../utils/axios-util";

export const AIProcessRequest = {
  async crop(accessToken: string, imageFile: File, rect: number[] | null): Promise<string> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    if (rect) formData.append("rect", JSON.stringify(rect));
    const response = await axios.post<Blob>("/operate/crop", formData).catch(() => {
      throw new Error("Failed to crop");
    });
    const imageUrl = URL.createObjectURL(response.data);
    return imageUrl;
  },
  async upscale(accessToken: string, imageFile: File): Promise<string> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    const response = await axios.post<Blob>("/operate/upscale", formData).catch(() => {
      throw new Error("Failed to upscale");
    });
    const imageUrl = URL.createObjectURL(response.data);
    return imageUrl;
  },
  async transparent(accessToken: string, imageFile: File): Promise<string> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    const response = await axios.post<Blob>("/operate/transparent", formData).catch(() => {
      throw new Error("Failed to transparent");
    });
    const imageUrl = URL.createObjectURL(response.data);
    return imageUrl;
  },
};
