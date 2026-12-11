import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('Dashboard Landing Page', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url && url.includes('/telemetry/live')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              timestamp: new Date().toISOString(),
              kpis: {
                total_storage_liters: 344400,
                total_capacity_liters: 472000,
                storage_percentage: 73.0,
                inflow_rate_lpm: 200.6,
                distribution_flow_lpm: 168.4,
                cumulative_consumption_m3: 1680.5,
                running_pumps_count: 5,
                total_pumps_count: 11,
                wqi: 89.5,
                water_quality: {
                  ph: 7.35,
                  tds_ppm: 210,
                  turbidity_ntu: 1.6,
                  wqi: 89.5,
                  status: 'safe',
                },
              },
              blocks: [
                {
                  id: 'b1-uuid',
                  name: 'Academic A',
                  code: 'BLK-ACAD-A',
                  category: 'academic',
                  occupancy: 850,
                  current_volume_liters: 21000,
                  capacity_liters: 30000,
                  level_pct: 70.0,
                  flow_lpm: 34.2,
                  consumption_m3: 142.5,
                  tanks_count: 3,
                },
              ],
              tanks: [],
              pumps: [],
              alerts: [],
              is_simulated: true,
            }),
        });
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            status: 'healthy',
            environment: 'development',
            database_connected: true,
            database_status: 'connected',
            version: '1.0.0',
            uptime_seconds: 120.0,
            timestamp: new Date().toISOString(),
          }),
      });
    }) as any;
  });

  it('renders KPI metric cards with live telemetry states', async () => {
    render(<App />);

    expect(screen.getByText(/Campus Total Storage/i)).toBeInTheDocument();
    expect(screen.getByText(/Net Inflow \/ Distribution/i)).toBeInTheDocument();
    expect(screen.getByText(/Water Quality Index \(WQI\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Pumps & Actuators/i)).toBeInTheDocument();
  });

  it('renders the interactive campus spatial topology viewer panel', () => {
    render(<App />);

    expect(
      screen.getByText(/Interactive Campus Spatial Topology & Infrastructure/i)
    ).toBeInTheDocument();
  });

  it('renders operational alerts section with normal state when no alerts', () => {
    render(<App />);

    expect(
      screen.getByText(/Active Operational Alerts/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/All Infrastructure Normal/i)
    ).toBeInTheDocument();
  });

  it('renders block-wise storage levels and live demand list', () => {
    render(<App />);

    expect(
      screen.getByText(/Block-Wise Storage Levels & Live Demand/i)
    ).toBeInTheDocument();
  });
});
