import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { BuildingsTanksPage } from '../pages/BuildingsTanksPage';
import { PumpControlPage } from '../pages/PumpControlPage';
import { BlockDetailPage } from '../pages/BlockDetailPage';

const mockBlocks = [
  {
    id: 'b1-uuid',
    name: 'Academic A',
    code: 'ACAD-A',
    campus_id: 'c1-uuid',
    category: 'academic',
    floors: 4,
    occupancy_estimate: 800,
    status: 'operational',
    description: 'Lecture halls & dean office',
    is_demo: true,
    tanks_count: 2,
    pumps_count: 1,
    meters_count: 1,
    sensors_count: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const mockTanks = [
  {
    id: 't1-uuid',
    name: 'Overhead Reservoir 01',
    tank_type: 'overhead',
    capacity_liters: 25000,
    current_volume_liters: 12000,
    current_level_pct: 48,
    min_threshold_pct: 20,
    overflow_threshold_pct: 90,
    block_id: 'b1-uuid',
    block_name: 'Academic A',
    block_code: 'ACAD-A',
    is_operational: true,
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const mockPumps = [
  {
    id: 'p1-uuid',
    name: 'Main Booster Pump 01',
    pump_type: 'booster',
    rated_flow_lpm: 120,
    power_kw: 3.7,
    status: 'stopped',
    is_auto_mode: true,
    block_id: 'b1-uuid',
    block_name: 'Academic A',
    block_code: 'ACAD-A',
    is_demo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const mockBlockDetail = {
  ...mockBlocks[0],
  tanks: mockTanks,
  pumps: mockPumps,
  meters: [],
  sensor_devices: [],
};

describe('Phase 2 Inventory & Equipment UI', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/api/v1/blocks/b1-uuid')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockBlockDetail),
        });
      }
      if (url.includes('/api/v1/blocks')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockBlocks),
        });
      }
      if (url.includes('/api/v1/tanks')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTanks),
        });
      }
      if (url.includes('/api/v1/pumps')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockPumps),
        });
      }
      if (url.includes('/api/v1/devices/meters')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }
      if (url.includes('/api/v1/devices/sensors')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    }) as any;
  });

  it('renders BuildingsTanksPage with loaded demo block and action buttons', async () => {
    render(
      <MemoryRouter>
        <BuildingsTanksPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Buildings & Water Infrastructure Inventory/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Academic A')).toBeInTheDocument();
      expect(screen.getByText('ACAD-A')).toBeInTheDocument();
      expect(screen.getByText('Demo')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Add Block/i })).toBeInTheDocument();
  });

  it('renders PumpControlPage with loaded pumps and supervisory controls', async () => {
    render(
      <MemoryRouter>
        <PumpControlPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Pump Automation & Relay Controllers/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Main Booster Pump 01')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Start Motor/i })).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Register Pump/i })).toBeInTheDocument();
  });

  it('renders BlockDetailPage with associated tanks, pumps and statistics', async () => {
    render(
      <MemoryRouter initialEntries={['/blocks/b1-uuid']}>
        <Routes>
          <Route path="/blocks/:blockId" element={<BlockDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Academic A')).toBeInTheDocument();
      expect(screen.getByText('ACAD-A')).toBeInTheDocument();
      expect(screen.getByText(/Building Infrastructure Profile/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Edit Block/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Add Tank/i })).toBeInTheDocument();
    });
  });
});
