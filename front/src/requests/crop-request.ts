import { AxiosUtil } from "../utils/axios-util";

export const CropRequest = {
  async create(accessToken: string, imageFile: File, rect: number[] | null): Promise<string> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined, "blob");
    const formData = new FormData();
    formData.append("upload_file", imageFile);
    if (rect) formData.append("rect", JSON.stringify(rect));
    const response = await axios.post<Blob>("/crops/operate", formData).catch(() => {
      throw new Error("Failed to create crop");
    });
    const imageUrl = URL.createObjectURL(response.data);
    return imageUrl;
  },
};
