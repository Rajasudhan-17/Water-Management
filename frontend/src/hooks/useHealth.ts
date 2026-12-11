import { useState, useEffect, useCallback } from 'react';
import { HealthStatus } from '@/types/api';
import { healthService } from '@/services/healthService';

interface UseHealthReturn {
  health: HealthStatus | null;
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  isDegraded: boolean;
  refetch: () => Promise<void>;
  lastChecked: Date | null;
}

export function useHealth(pollIntervalMs: number = 10000): UseHealthReturn {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const { health: data } = await healthService.getHealth();
      setHealth(data);
      setError(null);
      setLastChecked(new Date());
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Backend unreachable';
      setError(message);
      setHealth(prev =>
        prev
          ? { ...prev, status: 'offline', database_connected: false }
          : {
              status: 'offline',
              environment: 'unknown',
              database_connected: false,
              database_status: 'Unreachable',
              version: 'unknown',
              uptime_seconds: 0,
              timestamp: new Date().toISOString(),
              latency_ms: 0,
            }
      );
      setLastChecked(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    checkHealth();

    const interval = setInterval(() => {
      if (mounted) {
        checkHealth();
      }
    }, pollIntervalMs);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [checkHealth, pollIntervalMs]);

  const isOnline = health?.status === 'healthy';
  const isDegraded = health?.status === 'degraded';

  return {
    health,
    loading,
    error,
    isOnline,
    isDegraded,
    refetch: checkHealth,
    lastChecked,
  };
}
