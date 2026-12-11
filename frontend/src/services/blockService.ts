import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import { Block, BlockDetail, BlockCreate, BlockUpdate } from '@/types/inventory';

export interface BlockFilterParams {
  campus_id?: string;
  category?: string;
  status?: string;
  search?: string;
}

export const blockService = {
  async listBlocks(params?: BlockFilterParams): Promise<Block[]> {
    const query = new URLSearchParams();
    if (params?.campus_id) query.append('campus_id', params.campus_id);
    if (params?.category) query.append('category', params.category);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString();
    const endpoint = `/api/v1/blocks${queryString ? `?${queryString}` : ''}`;
    return apiGet<Block[]>(endpoint);
  },

  async getBlock(id: string): Promise<BlockDetail> {
    return apiGet<BlockDetail>(`/api/v1/blocks/${id}`);
  },

  async createBlock(payload: BlockCreate): Promise<Block> {
    return apiPost<Block>('/api/v1/blocks', payload);
  },

  async updateBlock(id: string, payload: BlockUpdate): Promise<Block> {
    return apiPut<Block>(`/api/v1/blocks/${id}`, payload);
  },

  async deleteBlock(id: string): Promise<void> {
    return apiDelete<void>(`/api/v1/blocks/${id}`);
  },
};
