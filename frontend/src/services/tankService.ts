import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import { Tank, TankCreate, TankUpdate } from '@/types/inventory';

export interface TankFilterParams {
  block_id?: string;
  tank_type?: string;
  search?: string;
}

export const tankService = {
  async listTanks(params?: TankFilterParams): Promise<Tank[]> {
    const query = new URLSearchParams();
    if (params?.block_id) query.append('block_id', params.block_id);
    if (params?.tank_type) query.append('tank_type', params.tank_type);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = `/api/v1/tanks${queryString ? `?${queryString}` : ''}`;
    return apiGet<Tank[]>(endpoint);
  },

  async getTank(id: string): Promise<Tank> {
    return apiGet<Tank>(`/api/v1/tanks/${id}`);
  },

  async createTank(payload: TankCreate): Promise<Tank> {
    return apiPost<Tank>('/api/v1/tanks', payload);
  },

  async updateTank(id: string, payload: TankUpdate): Promise<Tank> {
    return apiPut<Tank>(`/api/v1/tanks/${id}`, payload);
  },

  async deleteTank(id: string): Promise<void> {
    return apiDelete<void>(`/api/v1/tanks/${id}`);
  },
};
