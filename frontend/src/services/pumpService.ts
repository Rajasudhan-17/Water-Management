import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import { Pump, PumpCreate, PumpUpdate } from '@/types/inventory';

export interface PumpFilterParams {
  block_id?: string;
  pump_type?: string;
  status?: string;
  search?: string;
}

export const pumpService = {
  async listPumps(params?: PumpFilterParams): Promise<Pump[]> {
    const query = new URLSearchParams();
    if (params?.block_id) query.append('block_id', params.block_id);
    if (params?.pump_type) query.append('pump_type', params.pump_type);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = `/api/v1/pumps${queryString ? `?${queryString}` : ''}`;
    return apiGet<Pump[]>(endpoint);
  },

  async getPump(id: string): Promise<Pump> {
    return apiGet<Pump>(`/api/v1/pumps/${id}`);
  },

  async createPump(payload: PumpCreate): Promise<Pump> {
    return apiPost<Pump>('/api/v1/pumps', payload);
  },

  async updatePump(id: string, payload: PumpUpdate): Promise<Pump> {
    return apiPut<Pump>(`/api/v1/pumps/${id}`, payload);
  },

  async deletePump(id: string): Promise<void> {
    return apiDelete<void>(`/api/v1/pumps/${id}`);
  },
};
