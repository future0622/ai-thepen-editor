import type { ItemCreateParams, ItemGetParams, ItemVO } from "../types/vos/item-vo";
import { AxiosUtil } from "../utils/axios-util";

export const ItemRequest = {
  async find(accessToken: string, id: string): Promise<ItemVO> {
    const axios = AxiosUtil.createBase(accessToken);
    const response = await axios.get<ItemVO>(`/items/${id}`);
    return response.data;
  },
  async get(accessToken: string, params: ItemGetParams): Promise<ItemVO[]> {
    console.log(import.meta.env.VITE_APP_API_BASE_URL);
    const axios = AxiosUtil.createBase(accessToken);
    const response = await axios.get<ItemVO[]>("/items", { params }).catch(() => {
      return { data: [] };
    });
    return response.data;
  },
  async create(accessToken: string, params: ItemCreateParams): Promise<boolean> {
    const axios = AxiosUtil.createBase(accessToken);
    const response = await axios.post("/items", params).catch(() => {
      return { status: 500 };
    });
    return response.status === 201;
  },
  async update(accessToken: string, id: string, params: ItemCreateParams): Promise<boolean> {
    const axios = AxiosUtil.createBase(accessToken);
    const response = await axios.put(`/items/${id}`, params).catch(() => {
      return { status: 500 };
    });
    return response.status === 201;
  },
  async delete(accessToken: string, id: string): Promise<boolean> {
    const axios = AxiosUtil.createBase(accessToken);
    const response = await axios.delete<boolean>(`/items/${id}`).catch(() => {
      return { status: 500 };
    });
    return response.status === 201;
  },
};
