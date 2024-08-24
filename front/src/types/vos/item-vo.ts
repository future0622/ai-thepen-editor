export interface ItemVO {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ItemCreateParams = {
  id: string;
  name: string;
};

export type ItemGetParams = {
  offset?: number;
  limit?: number;
};
