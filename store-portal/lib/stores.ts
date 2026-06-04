import { apiRequest } from "./api";

export type Store = {
  id: number;
  owner_id: number;
  name: string;
  address?: string | null;
  phone_number?: string | null;
  hours?: string | null;
  store_type?: string | null;
  created_at: string;
};

export type StoreCreateData = {
  name: string;
  address?: string | null;
  phone_number?: string | null;
  hours?: string | null;
  store_type?: string | null;
};

export function getStores() {
  return apiRequest<Store[]>("/stores/");
}

export function createStore(data: StoreCreateData) {
  return apiRequest<Store>("/stores/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateStore(storeId: number, data: StoreCreateData) {
  return apiRequest<Store>(`/stores/${storeId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}