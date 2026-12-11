import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Flame,
  Droplet,
  Waves,
  ZapOff,
  Activity,
  WifiOff,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';

interface ScenarioDef {
  id: string;
  name: string;
  severity: 'NORMAL' | 'WARNING' | 'CRITICAL';
  icon: any;
  target: string;
  expectedAlert: string;
  description: string;
  physicsImpact: string;
  color: string;
  buttonColor: string;
}

const SCENARIOS: ScenarioDef[] = [
  {
    id: 'NORMAL',
    name: 'Normal Operation',
    severity: 'NORMAL',
    icon: CheckCircle2,
    target: 'Campus-wide',
    expectedAlert: 'All faults resolved / Nominal',
    description: 'Restore baseline campus operating conditions with nominal flows, levels, and pressure.',
    physicsImpact: 'Inflow: 190 LPM | Pressure: 3.2 bar | Tank Levels: 35-85% auto-cycling',
    color: 'border-emerald-200 bg-emerald-50/40 text-emerald-900',
    buttonColor: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  {
    id: 'PIPE_BURST',
    name: 'Catastrophic Pipe Burst',
    severity: 'CRITICAL',
    icon: Flame,
    target: 'North Ring Main (Science/Labs)',
    expectedAlert: 'PIPE_BURST (Critical)',
    description: 'Simulates a major pipe fracture causing abnormal flow surge coupled with sudden pressure collapse.',
    physicsImpact: 'Flow spikes to 285 LPM | Pressure collapses to 1.15 bar',
    color: 'border-rose-200 bg-rose-50/40 text-rose-900',
    buttonColor: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
  {
    id: 'LEAK',
    name: 'Underground Pipe Leakage',
    severity: 'WARNING',
    icon: Droplet,
    target: 'Boys\' Hostel Distribution Loop',
    expectedAlert: 'SUSTAINED_LEAKAGE (Warning)',
    description: 'Simulates continuous undetected underground leakage sustaining abnormal flow during off-peak hours.',
    physicsImpact: 'Continuous flow: 98.5 LPM | Pressure dampened to 2.05 bar',
    color: 'border-amber-200 bg-amber-50/40 text-amber-900',
    buttonColor: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  {
    id: 'OVERFLOW_RISK',
    name: 'Reservoir Overflow Risk',
    severity: 'CRITICAL',
    icon: Waves,
    target: 'Canteen Kitchen Supply Tank',
    expectedAlert: 'OVERFLOW_RISK (Critical)',
    description: 'Simulates inlet solenoid valve stuck open, pushing tank level past 95% overflow safety limit.',
    physicsImpact: 'Tank Level forced to 97.2% | High inflow with overflow alert',
    color: 'border-blue-200 bg-blue-50/40 text-blue-900',
    buttonColor: 'bg-blue-600 hover:bg-blue-700 text-white',
  },
  {
    id: 'DRY_RUN',
    name: 'Pump Dry-Run Risk',
    severity: 'CRITICAL',
    icon: ZapOff,
    target: 'Administration Booster Pump',
    expectedAlert: 'PUMP_DRY_RUN (Critical)',
    description: 'Simulates booster pump running while source suction tank is depleted below safe priming head.',
    physicsImpact: 'Pump energized (14.5 A) | Source tank depleted to 7.5%',
    color: 'border-red-200 bg-red-50/40 text-red-900',
    buttonColor: 'bg-red-600 hover:bg-red-700 text-white',
  },
  {
    id: 'POOR_QUALITY',
    name: 'Water Quality Degradation',
    severity: 'CRITICAL',
    icon: Activity,
    target: 'Central Sump Reservoir Probes',
    expectedAlert: 'ABNORMAL_WATER_QUALITY (Critical)',
    description: 'Simulates contamination event with sudden acidic pH shift, elevated TDS, and high turbidity.',
    physicsImpact: 'pH drops to 5.75 | TDS surges to 635 ppm | Turbidity: 8.4 NTU',
    color: 'border-purple-200 bg-purple-50/40 text-purple-900',
    buttonColor: 'bg-purple-600 hover:bg-purple-700 text-white',
  },
  {
    id: 'SENSOR_OFFLINE',
    name: 'Sensor Transmitter Offline',
    severity: 'WARNING',
    icon: WifiOff,
    target: 'Library Level Transmitter',
    expectedAlert: 'SENSOR_OFFLINE (Warning)',
    description: 'Simulates battery depletion and telemetry silence on remote ultrasonic probe.',
    physicsImpact: 'Transmitter battery: 0% | MQTT telemetry packets cease',
    color: 'border-slate-200 bg-slate-50/60 text-slate-900',
    buttonColor: 'bg-slate-700 hover:bg-slate-800 text-white',
  },
];

export const ScenarioManagerPage: React.FC = () => {
  const { role, canControlPumps } = useAuth();
  const [activeScenario, setActiveScenario] = useState<string>('NORMAL');
  const [loadingScenario, setLoadingScenario] = useState<string | null>(null);
  const [lastActionResult, setLastActionResult] = useState<any>(null);

  const fetchActiveScenario = async () => {
    try {
      const res = await apiClient.get('/scenarios/active');
      if (res.data?.scenario_name) {
        setActiveScenario(res.data.scenario_name);
      }
    } catch (e) {
      console.warn('Error fetching active scenario:', e);
    }
  };

  useEffect(() => {
    fetchActiveScenario();
  }, []);

  const handleTriggerScenario = async (scenarioId: string) => {
    setLoadingScenario(scenarioId);
    try {
      const res = await apiClient.post('/scenarios/trigger', { scenario: scenarioId });
      setActiveScenario(scenarioId);
      setLastActionResult({
        scenario: scenarioId,
        timestamp: new Date().toLocaleTimeString(),
        detail: res.data?.detail || `Scenario ${scenarioId} successfully triggered.`,
      });
    } catch (err: any) {
      alert(`Could not trigger scenario: ${err?.response?.data?.error?.message || err?.message || 'Access denied'}`);
    } finally {
      setLoadingScenario(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Scenario & Fault Injection Manager
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Simulate operational faults and anomalies across MQTT broker, digital twin, and alert rules engine.
          </p>
        </div>

        {/* Current State Badge */}
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-xs self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-600">Active Scenario:</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            activeScenario === 'NORMAL'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-rose-100 text-rose-800'
          }`}>
            {activeScenario}
          </span>
          <button
            onClick={fetchActiveScenario}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50"
            title="Refresh status"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Safety & Environment Banner */}
      <div className="flex items-start gap-3 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs">
        <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold">Simulated Environment Controls Only</p>
          <p className="text-blue-700 leading-relaxed">
            All actions executed here modulate the Python sensor simulator, publish live MQTT messages to{' '}
            <code className="bg-blue-100/80 px-1 py-0.5 rounded font-mono text-[11px]">campus/water/scenario</code>,
            and trigger automated fault detection rules. No physical water hardware is actuated.
          </p>
        </div>
      </div>

      {/* Active Trigger Result Toast */}
      {lastActionResult && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 text-white text-xs shadow-md animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              [{lastActionResult.timestamp}] <strong>{lastActionResult.scenario}</strong>: {lastActionResult.detail}
            </span>
          </div>
          <Link
            to="/alerts"
            className="flex items-center gap-1 text-brand-300 hover:text-brand-200 font-semibold text-[11px] underline ml-3 shrink-0"
          >
            View Alert Center <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCENARIOS.map((scen) => {
          const Icon = scen.icon;
          const isCurrent = activeScenario === scen.id;
          const isLoading = loadingScenario === scen.id;

          return (
            <div
              key={scen.id}
              className={`flex flex-col justify-between p-4 rounded-2xl border transition-all duration-150 ${
                isCurrent
                  ? 'border-brand-500 bg-white ring-2 ring-brand-400/20 shadow-md'
                  : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl border ${scen.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{scen.name}</h3>
                      <p className="text-[11px] text-slate-500">{scen.target}</p>
                    </div>
                  </div>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                      ACTIVE
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {scen.description}
                </p>

                {/* Physics Impact */}
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-700 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Telemetry Impact:
                  </div>
                  <div className="font-mono text-[11px] text-slate-800">{scen.physicsImpact}</div>
                  <div className="text-[10px] text-slate-500">
                    Expected Alert: <strong className="text-slate-700">{scen.expectedAlert}</strong>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 mt-2 border-t border-slate-100">
                <button
                  disabled={isLoading || isCurrent || (!canControlPumps && role === 'viewer')}
                  onClick={() => handleTriggerScenario(scen.id)}
                  className={`w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold rounded-xl transition-all shadow-xs ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-400 cursor-default'
                      : scen.buttonColor
                  } disabled:opacity-50`}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Actuating Scenario...
                    </>
                  ) : isCurrent ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Currently Running
                    </>
                  ) : (
                    <>
                      <FlaskConical className="w-3.5 h-3.5" />
                      Simulate Scenario
                    </>
                  )}
                </button>
                {!canControlPumps && role === 'viewer' && (
                  <p className="text-[10px] text-center text-slate-400 mt-1">
                    (Viewer mode: switch persona in Topbar to actuate)
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
