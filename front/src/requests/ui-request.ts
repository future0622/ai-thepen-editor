import { PopupMessageVO } from "../types/vos/popup-message-vo";
import { AxiosUtil } from "../utils/axios-util";

export const UiRequest = {
  fetchPopupStatus: async (accessToken: string): Promise<PopupMessageVO> => {
    return AxiosUtil.createBase(accessToken)
      .get(`/popup/status`)
      .then((response) => {
        return response.data as PopupMessageVO;
      })
      .catch((error) => {
        console.error("Error fetching popup status:", error);
        throw error;
      });
  },
};
