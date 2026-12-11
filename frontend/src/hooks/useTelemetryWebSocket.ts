import { useState, useEffect, useRef, useCallback } from 'react';

export interface CampusKpis {
  total_storage_liters: number;
  total_capacity_liters: number;
  storage_percentage: number;
  inflow_rate_lpm: number;
  distribution_flow_lpm: number;
  cumulative_consumption_m3: number;
  running_pumps_count: number;
  total_pumps_count: number;
  wqi: number;
  water_quality: {
    ph: number;
    tds_ppm: number;
    turbidity_ntu: number;
    wqi: number;
    status: 'safe' | 'monitoring' | 'warning';
  };
}

export interface LiveBlockSummary {
  id: string;
  name: string;
  code: string;
  category: string;
  occupancy: number;
  current_volume_liters: number;
  capacity_liters: number;
  level_pct: number;
  flow_lpm: number;
  consumption_m3: number;
  tanks_count: number;
}

export interface LiveTankSummary {
  id: string;
  name: string;
  block_id: string;
  block_name: string;
  tank_type: string;
  capacity_liters: number;
  current_volume_liters: number;
  current_level_pct: number;
  min_threshold_pct: number;
  overflow_threshold_pct: number;
  is_operational: boolean;
}

export interface LivePumpSummary {
  id: string;
  name: string;
  block_id: string;
  pump_type: string;
  status: string;
  power_kw: number;
  rated_flow_lpm: number;
  is_auto_mode: boolean;
}

export interface LiveAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  source: string;
  message: string;
  timestamp: string;
  is_simulated: boolean;
}

export interface LiveReadingEvent {
  id: string;
  reading_type: string;
  metric_name: string;
  metric_value: number;
  unit: string;
  tank_id?: string | null;
  pump_id?: string | null;
  meter_id?: string | null;
  timestamp: string;
  is_simulated: boolean;
  source_tag: string;
}

export function useTelemetryWebSocket() {
  const [kpis, setKpis] = useState<CampusKpis | null>(null);
  const [blocks, setBlocks] = useState<LiveBlockSummary[]>([]);
  const [tanks, setTanks] = useState<LiveTankSummary[]>([]);
  const [pumps, setPumps] = useState<LivePumpSummary[]>([]);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [recentReadings, setRecentReadings] = useState<LiveReadingEvent[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isSimulated, setIsSimulated] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  const resolveWsUrl = () => {
    const loc = window.location;
    const protocol = loc.protocol === 'https:' ? 'wss:' : 'ws:';
    const envUrl = import.meta.env.VITE_API_BASE_URL;

    if (envUrl && !envUrl.includes('://backend')) {
      const parsed = new URL(envUrl);
      const wsProto = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${wsProto}//${parsed.host}/api/v1/ws/telemetry`;
    }

    // Default to host port 8001 if on port 5174, or current host
    if (loc.port === '5174') {
      return `${protocol}//${loc.hostname}:8001/api/v1/ws/telemetry`;
    }
    return `${protocol}//${loc.host}/api/v1/ws/telemetry`;
  };

  const fetchRestFallback = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/telemetry/live');
      if (res.ok) {
        const data = await res.json();
        setKpis(data.kpis);
        setBlocks(data.blocks);
        setTanks(data.tanks);
        setPumps(data.pumps);
        if (data.alerts && data.alerts.length > 0) {
          setAlerts(data.alerts);
        }
        setIsSimulated(data.is_simulated);
        setLastUpdated(new Date());
      }
    } catch {
      // Ignore fallback failures
    }
  }, []);

  const connectWebSocket = useCallback(() => {
    const wsUrl = resolveWsUrl();
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        // Request initial state or ping
        ws.send('ping');
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          setLastUpdated(new Date());

          if (payload.type === 'initial_state' && payload.data) {
            setKpis(payload.data.kpis);
            setBlocks(payload.data.blocks);
            setTanks(payload.data.tanks);
            setPumps(payload.data.pumps);
            setAlerts(payload.data.alerts || []);
            setIsSimulated(payload.data.is_simulated ?? true);
          } else if (payload.type === 'telemetry_update') {
            const reading: LiveReadingEvent = payload.reading;
            if (reading) {
              setRecentReadings((prev) => [reading, ...prev.slice(0, 24)]);
            }

            if (payload.alert) {
              setAlerts((prev) => [payload.alert, ...prev.slice(0, 9)]);
            }

            // Periodically refresh the aggregate summary on telemetry update
            fetchRestFallback();
          }
        } catch {
          // ignore parse errors
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        wsRef.current = null;
        // Reconnect after 3 seconds
        reconnectTimeoutRef.current = window.setTimeout(() => {
          connectWebSocket();
        }, 3000);
      };

      ws.onerror = () => {
        setIsConnected(false);
      };
    } catch {
      setIsConnected(false);
      fetchRestFallback();
    }
  }, [fetchRestFallback]);

  useEffect(() => {
    // Initial fetch via REST immediately
    fetchRestFallback();
    connectWebSocket();

    // Heartbeat REST poll every 8 seconds as safety net
    const pollInterval = window.setInterval(fetchRestFallback, 8000);

    return () => {
      clearInterval(pollInterval);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectWebSocket, fetchRestFallback]);

  return {
    kpis,
    blocks,
    tanks,
    pumps,
    alerts,
    recentReadings,
    isConnected,
    isSimulated,
    lastUpdated,
    refetch: fetchRestFallback,
  };
}
