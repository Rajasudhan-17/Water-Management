import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { AppLayout } from '@/layouts/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { CampusMapPage } from '@/pages/CampusMapPage';
import { BuildingsTanksPage } from '@/pages/BuildingsTanksPage';
import { BlockDetailPage } from '@/pages/BlockDetailPage';
import { LiveMonitoringPage } from '@/pages/LiveMonitoringPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { WaterQualityPage } from '@/pages/WaterQualityPage';
import { PumpControlPage } from '@/pages/PumpControlPage';
import { ScenarioManagerPage } from '@/pages/ScenarioManagerPage';
import { ConservationPage } from '@/pages/ConservationPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="map" element={<CampusMapPage />} />
            <Route path="buildings" element={<BuildingsTanksPage />} />
            <Route path="blocks/:blockId" element={<BlockDetailPage />} />
            <Route path="monitoring" element={<LiveMonitoringPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="water-quality" element={<WaterQualityPage />} />
            <Route path="pumps" element={<PumpControlPage />} />
            <Route path="scenarios" element={<ScenarioManagerPage />} />
            <Route path="conservation" element={<ConservationPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
