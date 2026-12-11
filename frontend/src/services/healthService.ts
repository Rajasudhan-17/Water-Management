import { HealthStatus, SystemInfo } from '@/types/api';
import { fetchWithTimeout } from './apiClient';

export const healthService = {
  async getHealth(): Promise<{ health: HealthStatus; latencyMs: number }> {
    const { data, latencyMs } = await fetchWithTimeout<HealthStatus>('/api/v1/health');
    return {
      health: {
        ...data,
        latency_ms: latencyMs,
      },
      latencyMs,
    };
  },
};

export const systemService = {
  async getSystemInfo(): Promise<SystemInfo> {
    const { data } = await fetchWithTimeout<SystemInfo>('/api/v1/system/info');
    return data;
  },
};
