import { AvailableModelVO } from "../types/vos/available-models-vo";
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
  getTeamAvailableFuncs: async (teamName: string): Promise<string[]> => {
    return AxiosUtil.createBase()
      .get(`/db/fetch_team_available_funcs/${teamName}`)
      .then((response) => {
        return response.data.available_func_ids || [];
      })
      .catch((error) => {
        console.error("Error fetching team available funcs:", error);
        throw error;
      });
  },
};
