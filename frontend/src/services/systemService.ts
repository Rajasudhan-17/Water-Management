import { SystemInfo } from '@/types/api';
import { fetchWithTimeout } from './apiClient';

export const systemService = {
  async getSystemInfo(): Promise<SystemInfo> {
    const { data } = await fetchWithTimeout<SystemInfo>('/api/v1/system/info');
    return data;
  },
};
