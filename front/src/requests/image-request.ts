import { AxiosUtil } from "../utils/axios-util";

export const ImageRequest = {
  async create(accessToken: string, imageFile: File): Promise<boolean> {
    const axios = AxiosUtil.createUploadFileBase(accessToken);
    const formData = new FormData();
    formData.append("file", imageFile);

    const response = await axios.post("/images/file", formData).catch(() => {
      return { status: 500 };
    });
    return response.status === 201;
  },
};
