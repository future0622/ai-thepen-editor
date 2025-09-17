import { AxiosUtil } from "../utils/axios-util";

export const StorageRequest = {
  async uploadToS3(
    accessToken: string,
    userId: string,
    uploadFiles: File[],
    groupName?: string,
  ): Promise<{ message: string }> {
    const axios = AxiosUtil.createUploadFileBase(accessToken, undefined);
    const formData = new FormData();

    formData.append("user_id", userId);
    for (const file of uploadFiles) {
      formData.append("upload_files", file);
    }
    if (groupName) {
      formData.append("group_name", groupName);
    }

    const response = await axios.post<{ message: string }>("/storage/upload/process_data", formData);

    return response.data;
  },
};
