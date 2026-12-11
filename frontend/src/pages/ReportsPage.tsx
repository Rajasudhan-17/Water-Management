import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  FileCheck,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '@/services/apiClient';

interface ReportMeta {
  id: string;
  title: string;
  type: string;
  frequency: string;
  description: string;
  export_formats: string[];
}

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<ReportMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/reports/list');
      setReports(res.data || []);
    } catch (e) {
      console.error('Failed to load reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleViewReport = async (reportId: string) => {
    setSelectedReportId(reportId);
    setDataLoading(true);
    try {
      const res = await apiClient.get(`/reports/generate/${reportId}`);
      setReportData(res.data);
    } catch (e) {
      console.error('Failed to generate report:', e);
    } finally {
      setDataLoading(false);
    }
  };

  const handleDownloadCsv = (reportId: string) => {
    window.open(`${apiClient.defaults.baseURL || '/api/v1'}/reports/export/${reportId}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Compliance, Auditing & Institutional Reports
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Water balance audits, hydraulic leak logs, sustainability benchmarks, and statutory filings.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Registry
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((rep) => {
          const isSelected = selectedReportId === rep.id;
          return (
            <div
              key={rep.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-brand-500 bg-white ring-2 ring-brand-400/20 shadow-md'
                  : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase tracking-wider">
                    {rep.frequency}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{rep.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{rep.description}</p>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleViewReport(rep.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Inspect Dataset
                </button>

                <button
                  onClick={() => handleDownloadCsv(rep.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inspected Report Dataset Preview */}
      {selectedReportId && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Dataset Preview: {reports.find((r) => r.id === selectedReportId)?.title}
              </h3>
              <p className="text-xs text-slate-500">Live aggregated dataset generated from PostgreSQL persistent records.</p>
            </div>
            <button
              onClick={() => setSelectedReportId(null)}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕ Close
            </button>
          </div>

          {dataLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Compiling report data...</div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto max-h-80">
              <pre>{JSON.stringify(reportData, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
