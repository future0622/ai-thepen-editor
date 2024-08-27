import { AxiosUtil } from "../utils/axios-util";

export const CropRequest = {
  async create(
    accessToken: string,
    imageFile: File,
    rect: number[]
  ): Promise<string> {
    const axios = AxiosUtil.createUploadFileBase(accessToken);
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("rect", JSON.stringify(rect));

    const response = await axios
      .post<string>("/crops/operate", formData)
      .catch(() => {
        throw new Error("Failed to create crop");
      });
    console.log(response);
    const res =
      "https://pen-editor-contents-bucket.s3.ap-northeast-1.amazonaws.com/cropped_sample.jpg";
    return res;
  },
};
