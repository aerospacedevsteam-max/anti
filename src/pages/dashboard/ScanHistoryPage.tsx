import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Trash2,
  History,
  CheckCircle2,
  AlertTriangle,
  Eye,
  X,
} from 'lucide-react';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';
import { ScanRecord } from '../../types';

export const ScanHistoryPage: React.FC = () => {
  const { scanHistory, clearScanHistory, subscription } = useSecurity();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  const filtered = useMemo(() => {
    return scanHistory.filter((item) => {
      const matchesType = typeFilter === 'ALL' || item.scanType === typeFilter;
      const matchesStatus = statusFilter === 'ALL' || item.scanStatus === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.scanType.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.targetPaths || []).some((p) => p.toLowerCase().includes(q));
      return matchesType && matchesStatus && matchesQuery;
    });
  }, [query, scanHistory, statusFilter, typeFilter]);

  const handleClear = () => {
    clearScanHistory();
    addToast({
      title: 'Scan history cleared',
      description: 'Removed past scan records from your log.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-extrabold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Scan History
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Audit your completed Quick, Full, and Custom security scans.{' '}
            {subscription.planName === 'FREE' &&
              '(Free Plan retains up to 5 recent scan logs.)'}
          </p>
        </div>

        {scanHistory.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by scan type, folder path, or ID..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs sm:text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">All Scan Types</option>
          <option value="Quick Scan">Quick Scan</option>
          <option value="Full Scan">Full Scan</option>
          <option value="Custom Scan">Custom Scan</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs sm:text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="completed">Clean (Completed)</option>
          <option value="threats_found">Threats Detected</option>
        </select>
      </div>

      {/* Table / Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center space-y-3">
          <History className="mx-auto h-10 w-10 text-slate-500" />
          <h2 className="text-base font-bold text-white">No matching scan logs found</h2>
          <p className="text-xs text-slate-400">
            Adjust your filters or run a new scan from the Security Dashboard.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition"
          >
            Go to Dashboard Scanner
          </Link>
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3.5">Scan Type</th>
                  <th className="px-4 py-3.5">Files Scanned</th>
                  <th className="px-4 py-3.5">Threats Found</th>
                  <th className="px-4 py-3.5">Duration</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Timestamp</th>
                  <th className="px-4 py-3.5 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/50 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{item.scanType}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                        {(item.targetPaths || []).join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-200">
                      {item.filesScanned.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      <span
                        className={
                          item.threatsDetected > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400'
                        }
                      >
                        {item.threatsDetected}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-300">
                      {item.durationSeconds}s
                    </td>
                    <td className="px-4 py-3.5">
                      {item.threatsDetected > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          Threats Found
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Clean
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedScan(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-blue-500/50 hover:text-white transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-xl rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  {selectedScan.scanType} — Security Report
                </h3>
                <p className="text-xs text-slate-400">
                  {new Date(selectedScan.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-900/80 p-3">
                <span className="text-slate-400">Files Scanned</span>
                <p className="mt-1 text-base font-bold text-white">
                  {selectedScan.filesScanned.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <span className="text-slate-400">Safe Files</span>
                <p className="mt-1 text-base font-bold text-emerald-400">
                  {selectedScan.safeFiles.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <span className="text-slate-400">Threats Detected</span>
                <p className="mt-1 text-base font-bold text-amber-400">
                  {selectedScan.threatsDetected}
                </p>
              </div>
              <div className="rounded-xl bg-slate-900/80 p-3">
                <span className="text-slate-400">Duration</span>
                <p className="mt-1 text-base font-bold text-white">
                  {selectedScan.durationSeconds} seconds
                </p>
              </div>
            </div>

            {selectedScan.threats.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Detected Items
                </p>
                {selectedScan.threats.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{t.name}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-emerald-300">
                        {t.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{t.path}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                No threats detected during this scan run.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
