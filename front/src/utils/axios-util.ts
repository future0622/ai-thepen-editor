import axios from "axios";

import type { AxiosInstance, ResponseType } from "axios";

export const AxiosUtil = {
  createBase(accessToken?: string, workspaceId?: string): AxiosInstance {
    return axios.create({
      baseURL: import.meta.env.VITE_APP_API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`, // including auth0 user id
        workspaceId: workspaceId,
      },
      responseType: "json",
    });
  },
  createUploadFileBase(accessToken?: string, workspaceId?: string, responseType?: ResponseType): AxiosInstance {
    return axios.create({
      baseURL: import.meta.env.VITE_APP_API_BASE_URL,
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${accessToken}`, // including auth0 user id
        workspaceId: workspaceId,
      },
      responseType: responseType ?? "json",
    });
  },
};
