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
};
