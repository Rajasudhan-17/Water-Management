export interface WaterKpi {
  id: string;
  title: string;
  value: string;
  unit?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  status: 'online' | 'standby' | 'alert' | 'uncalibrated';
  subtext: string;
  emptyStateHelp?: string;
}

export interface WaterAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  source: string;
  timestamp: string;
  resolved: boolean;
  message: string;
}

export interface WaterQualityMetrics {
  ph: number | null;
  turbidityNtu: number | null;
  tdsPpm: number | null;
  chlorinePpm: number | null;
  wqi: number | null;
  status: 'safe' | 'monitoring' | 'warning' | 'uncalibrated';
}
