import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App Shell and Foundation', () => {
  beforeEach(() => {
    // Mock fetch for health and system info endpoints
    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/health')) {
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
              uptime_seconds: 42.0,
              timestamp: new Date().toISOString(),
            }),
        });
      }
      if (url.includes('/system/info')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({
              name: 'Campus Water Management System',
              version: '1.0.0',
              institution_name: 'Apex Institute of Technology',
              environment: 'development',
              debug_mode: true,
              api_prefix: '/api/v1',
              python_version: '3.12.0',
              database_backend: 'postgresql+asyncpg',
              capabilities: ['campus_water_dashboard'],
              timestamp: new Date().toISOString(),
            }),
        });
      }
      return Promise.reject(new Error('Unknown endpoint'));
    }) as any;
  });

  it('renders Campus Water brand logo and title', () => {
    render(<App />);
    expect(screen.getAllByText(/Campus Water/i)[0]).toBeInTheDocument();
  });

  it('renders all required sidebar navigation links', () => {
    render(<App />);
    const expectedNavItems = [
      'Dashboard',
      'Campus Map',
      'Buildings & Tanks',
      'Live Monitoring',
      'Analytics',
      'Alerts',
      'Water Quality',
      'Pump Control',
      'Conservation',
      'Reports',
      'Settings',
    ];

    expectedNavItems.forEach((item) => {
      expect(screen.getAllByText(item)[0]).toBeInTheDocument();
    });
  });

  it('renders institution name and selector in topbar', () => {
    render(<App />);
    expect(screen.getAllByText(/Apex Institute of Technology/i)[0]).toBeInTheDocument();
  });
});
