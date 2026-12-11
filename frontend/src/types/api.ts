export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'offline';
  environment: string;
  database_connected: boolean;
  database_status: string;
  version: string;
  uptime_seconds: number;
  timestamp: string;
  latency_ms?: number;
}

export interface SystemInfo {
  name: string;
  version: string;
  institution_name: string;
  environment: string;
  debug_mode: boolean;
  api_prefix: string;
  python_version: string;
  database_backend: string;
  capabilities: string[];
  timestamp: string;
}

export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}
