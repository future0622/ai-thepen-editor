import type { AvailableModelVO } from "../types/vos/available-models-vo";
import { AxiosUtil } from "../utils/axios-util";

export const ModelRequest = {
  getAvailableModels: async (email: string): Promise<{ model_type: "loras"; model_params: AvailableModelVO[] }[]> => {
    return AxiosUtil.createBase()
      .get(`/db/fetch_available_models/${email}`)
      .then((response) => {
        return response.data.available_models;
      })
      .catch((error) => {
        console.error("Error fetching available models:", error);
        throw error;
      });
  },
  getUserTeam: async (email: string): Promise<string> => {
    return AxiosUtil.createBase()
      .get(`/db/fetch_user_team/${email}`)
      .then((response) => {
        return response.data.team_name || "other";
      })
      .catch((error) => {
        console.error("Error fetching user team:", error);
        throw error;
      });
  },
  getTags: async (tags: string[], character: string, accessToken: string): Promise<string[]> => {
    return AxiosUtil.createBase(accessToken)
      .post("/db/fetch_tag", { tags, character })
      .then((response) => {
        return response.data.tags;
      })
      .catch((error) => {
        console.error("Error fetching tags:", error);
        throw error;
      });
  },
  getTeamAvailableFuncs: async (teamName: string): Promise<string[]> => {
    return AxiosUtil.createBase()
      .get(`/db/fetch_team_available_funcs/${teamName}`)
      .then((response) => {
        return response.data.available_func_ids || [];
      })
      .catch((error) => {
        // 通信失敗やエラー時はデフォルト機能を利用可能とする
        console.error("Error fetching team available funcs:", error);
        return [
          "fixing",
          "generate_background",
          "change_background_angle",
          "image_searcher",
          "color_generating",
          "painting",
        ];
      });
  },
};
