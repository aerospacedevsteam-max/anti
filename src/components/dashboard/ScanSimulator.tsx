import React, { useEffect, useRef, useState } from 'react';
import {
  Zap,
  Shield,
  FolderSearch,
  Play,
  Square,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileCheck,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DemoThreat, ScanRecord, ScanType } from '../../types';
import { DEMO_FOLDERS, SAMPLE_DEMO_THREATS } from '../../data/mockData';
import { useAuth } from '../../contexts/AuthContext';
import { useSecurity } from '../../contexts/SecurityContext';
import { useToast } from '../../contexts/ToastContext';

interface ScanSimulatorProps {
  activeScanType: ScanType | null;
  onSelectScanType: (type: ScanType | null) => void;
  onScanStateChange?: (isScanning: boolean) => void;
}

const FULL_SCAN_STAGES = [
  'Stage 1/4: Inspecting active memory & running processes...',
  'Stage 2/4: Checking startup entries & system registry...',
  'Stage 3/4: Analyzing core system directories & archives...',
  'Stage 4/4: Running cloud heuristic signature verification...',
];

const QUICK_SCAN_STAGES = [
  'Checking active processes & memory...',
  'Inspecting critical startup folders...',
  'Verifying cloud signature checksums...',
];

export const ScanSimulator: React.FC<ScanSimulatorProps> = ({
  activeScanType,
  onSelectScanType,
  onScanStateChange,
}) => {
  const { user } = useAuth();
  const { addScanRecord, updateThreatStatus } = useSecurity();
  const { addToast } = useToast();

  const [selectedFolders, setSelectedFolders] = useState<string[]>([
    'downloads',
    'browser-cache',
  ]);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [currentFileLabel, setCurrentFileLabel] = useState('');
  const [latestResult, setLatestResult] = useState<ScanRecord | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    onScanStateChange?.(isScanning);
  }, [isScanning, onScanStateChange]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const toggleFolder = (id: string) => {
    setSelectedFolders((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const getDurationForType = (type: ScanType) => {
    if (type === 'Quick Scan') return 10;
    if (type === 'Full Scan') return 20;
    return Math.max(6, Math.min(14, selectedFolders.length * 3));
  };

  const finishScan = (type: ScanType, durationSec: number) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const totalFiles =
      type === 'Quick Scan'
        ? 18420 + Math.floor(Math.random() * 1400)
        : type === 'Full Scan'
        ? 142500 + Math.floor(Math.random() * 12000)
        : selectedFolders.reduce((sum, fid) => {
            const folder = DEMO_FOLDERS.find((f) => f.id === fid);
            return sum + (folder?.fileCount || 1200);
          }, 0);

    let findings: DemoThreat[] = [];
    if (type === 'Full Scan') {
      findings = [
        { ...SAMPLE_DEMO_THREATS[1], id: `thr-${Date.now()}-1`, status: 'Detected' },
        { ...SAMPLE_DEMO_THREATS[2], id: `thr-${Date.now()}-2`, status: 'Detected' },
      ];
    } else if (type === 'Custom Scan' && selectedFolders.includes('downloads')) {
      findings = [
        { ...SAMPLE_DEMO_THREATS[0], id: `thr-${Date.now()}-1`, status: 'Detected' },
      ];
    } else if (type === 'Quick Scan') {
      findings = [
        { ...SAMPLE_DEMO_THREATS[3], id: `thr-${Date.now()}-1`, status: 'Detected' },
      ];
    }

    const threatsDetected = findings.length;
    const targetPaths =
      type === 'Custom Scan'
        ? selectedFolders.map(
            (id) => DEMO_FOLDERS.find((f) => f.id === id)?.label || id
          )
        : type === 'Full Scan'
        ? ['Full System']
        : ['Memory', 'Startup', 'Critical Folders'];

    const record: ScanRecord = {
      id: `scan-${Date.now()}`,
      userId: user?.id || 'member',
      scanType: type,
      filesScanned: totalFiles,
      threatsDetected,
      safeFiles: totalFiles - threatsDetected,
      durationSeconds: durationSec,
      scanStatus: threatsDetected > 0 ? 'threats_found' : 'completed',
      targetPaths,
      threats: findings,
      isSimulated: true,
      createdAt: new Date().toISOString(),
    };

    setIsScanning(false);
    setProgress(100);
    setLatestResult(record);
    addScanRecord(record);

    addToast({
      title: `${type} Finished`,
      description: `Checked ${totalFiles.toLocaleString()} items in ${durationSec}s.`,
      variant: threatsDetected > 0 ? 'warning' : 'success',
    });
  };

  const startScan = (type: ScanType) => {
    if (isScanning) return;
    if (type === 'Custom Scan' && selectedFolders.length === 0) {
      addToast({
        title: 'Select at least one folder',
        description: 'Choose one or more folders to run a Custom Scan.',
        variant: 'warning',
      });
      return;
    }

    onSelectScanType(type);
    setLatestResult(null);
    setIsScanning(true);
    setProgress(0);
    setElapsedSeconds(0);

    const totalDuration = getDurationForType(type);
    const startedAt = Date.now();
    const totalMs = totalDuration * 1000;

    const scanPaths = [
      'C:\\Windows\\System32\\drivers\\shieldx_core.sys',
      'C:\\Users\\Aarav\\Downloads\\archive_preview.zip',
      'C:\\Users\\Aarav\\AppData\\Local\\BrowserCache\\session_cache.dat',
      'C:\\Program Files\\ShieldX\\signatures_v2026.db',
      'E:\\PortableBackup\\quarterly_report.pdf',
    ];

    timerRef.current = window.setInterval(() => {
      const elapsedMs = Date.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsedMs / totalMs) * 100));
      setProgress(pct);
      setElapsedSeconds(Math.min(totalDuration, Math.floor(elapsedMs / 1000)));
      setCurrentFileLabel(
        scanPaths[Math.floor((elapsedMs / 350) % scanPaths.length)]
      );

      if (elapsedMs >= totalMs) {
        finishScan(type, totalDuration);
      }
    }, 150);
  };

  const cancelScan = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsScanning(false);
    setProgress(0);
    addToast({
      title: 'Scan stopped',
      description: 'The active scan was cancelled before completion.',
      variant: 'info',
    });
  };

  const activeStageText = () => {
    if (!activeScanType) return '';
    if (activeScanType === 'Full Scan') {
      const idx = Math.min(
        FULL_SCAN_STAGES.length - 1,
        Math.floor((progress / 100) * FULL_SCAN_STAGES.length)
      );
      return FULL_SCAN_STAGES[idx];
    }
    if (activeScanType === 'Quick Scan') {
      const idx = Math.min(
        QUICK_SCAN_STAGES.length - 1,
        Math.floor((progress / 100) * QUICK_SCAN_STAGES.length)
      );
      return QUICK_SCAN_STAGES[idx];
    }
    return `Scanning ${selectedFolders.length} selected folder(s)...`;
  };

  const handleThreatAction = (
    threatId: string,
    status: 'Quarantined' | 'Ignored'
  ) => {
    if (!latestResult) return;
    updateThreatStatus(latestResult.id, threatId, status);
    setLatestResult((prev) =>
      prev
        ? {
            ...prev,
            threats: prev.threats.map((t) =>
              t.id === threatId ? { ...t, status } : t
            ),
          }
        : null
    );
    addToast({
      title: `Item status updated: ${status}`,
      variant: status === 'Quarantined' ? 'success' : 'info',
    });
  };

  const scanTypeCards: Array<{
    type: ScanType;
    durationLabel: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      type: 'Quick Scan',
      durationLabel: '~10 sec',
      desc: 'Inspects active memory, startup entries, and high-risk folders.',
      icon: Zap,
    },
    {
      type: 'Full Scan',
      durationLabel: '4-Stage Deep',
      desc: 'Comprehensive multi-stage inspection across your entire system.',
      icon: Shield,
    },
    {
      type: 'Custom Scan',
      durationLabel: 'Folder Selector',
      desc: 'Select specific directories or external drives to scan.',
      icon: FolderSearch,
    },
  ];

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">Threat Scanner</h2>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Cloud Engine Ready
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Select a scan profile below to inspect files and review threat quarantine
            actions.
          </p>
        </div>
      </div>

      {/* Mode Selection Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {scanTypeCards.map((item) => {
          const Icon = item.icon;
          const isSelected = activeScanType === item.type;
          return (
            <div
              key={item.type}
              onClick={() => !isScanning && onSelectScanType(item.type)}
              className={`cursor-pointer rounded-2xl border p-4 transition ${
                isSelected
                  ? 'border-blue-500 bg-blue-950/35 shadow-lg shadow-blue-600/10'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono text-slate-300">
                  {item.durationLabel}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{item.type}</h3>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              <button
                type="button"
                disabled={isScanning}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.type === 'Custom Scan') {
                    onSelectScanType('Custom Scan');
                  } else {
                    startScan(item.type);
                  }
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-3 py-2 text-xs font-semibold text-white transition"
              >
                <Play className="h-3.5 w-3.5" />
                {item.type === 'Custom Scan' ? 'Configure Folders' : `Start ${item.type}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Folder Selector */}
      {activeScanType === 'Custom Scan' && !isScanning && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                Select Folders for Custom Scan
              </h3>
              <p className="text-xs text-slate-400">
                Choose the directories and mounted drives to include in this scan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startScan('Custom Scan')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition"
            >
              <Play className="h-3.5 w-3.5" />
              Run Custom Scan ({selectedFolders.length} selected)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {DEMO_FOLDERS.map((folder) => {
              const checked = selectedFolders.includes(folder.id);
              return (
                <label
                  key={folder.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    checked
                      ? 'border-blue-500/50 bg-blue-950/30'
                      : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFolder(folder.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{folder.label}</p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      {folder.path}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      ~{folder.fileCount.toLocaleString()} items
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Scan Progress */}
      {isScanning && activeScanType && (
        <div className="rounded-2xl border border-blue-500/40 bg-gradient-to-br from-blue-950/50 to-slate-900/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
                <Sparkles className="h-5 w-5 animate-radar" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">
                    Running {activeScanType}
                  </h3>
                  <span className="font-mono text-xs font-bold text-blue-300">
                    {progress}%
                  </span>
                </div>
                <p className="text-xs text-sky-300 mt-0.5">{activeStageText()}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-300">
                <Clock className="h-3.5 w-3.5 text-blue-400" />
                {elapsedSeconds}s / {getDurationForType(activeScanType)}s
              </span>
              <button
                type="button"
                onClick={cancelScan}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
              >
                <Square className="h-3 w-3" />
                Stop
              </button>
            </div>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-emerald-400 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-[11px] font-mono text-slate-400 truncate">
            Scanning: {currentFileLabel}
          </p>
        </div>
      )}

      {/* Scan Completion Results */}
      {latestResult && !isScanning && (
        <div className="rounded-2xl border border-emerald-500/30 bg-[#081529] p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  latestResult.threatsDetected > 0
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                {latestResult.threatsDetected > 0 ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    {latestResult.scanType} Report
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    COMPLETED
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Completed on {new Date(latestResult.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* 5 Summary Fields */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <FileCheck className="h-3.5 w-3.5 text-blue-400" />
                Files Scanned
              </p>
              <p className="mt-1 text-base font-bold text-white">
                {latestResult.filesScanned.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Threats Detected
              </p>
              <p className="mt-1 text-base font-bold text-amber-400">
                {latestResult.threatsDetected}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="text-[11px] text-slate-400">Safe Files</p>
              <p className="mt-1 text-base font-bold text-emerald-400">
                {latestResult.safeFiles.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="text-[11px] text-slate-400">Scan Duration</p>
              <p className="mt-1 text-base font-bold text-white">
                {latestResult.durationSeconds} sec
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <p className="text-[11px] text-slate-400">Completion Time</p>
              <p className="mt-1 text-xs font-mono font-semibold text-slate-200">
                {new Date(latestResult.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {/* Threat List */}
          {latestResult.threats.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Detected Items
              </h4>
              <div className="space-y-2">
                {latestResult.threats.map((threat) => (
                  <div
                    key={threat.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {threat.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            threat.severity === 'High'
                              ? 'bg-rose-500/20 text-rose-300'
                              : threat.severity === 'Medium'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-blue-500/20 text-blue-300'
                          }`}
                        >
                          {threat.severity}
                        </span>
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                          {threat.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-mono text-slate-400 truncate">
                        {threat.path}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleThreatAction(threat.id, 'Quarantined')}
                        className="rounded-lg bg-emerald-600/90 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition"
                      >
                        Quarantine
                      </button>
                      <button
                        type="button"
                        onClick={() => handleThreatAction(threat.id, 'Ignored')}
                        className="rounded-lg border border-slate-700 hover:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 transition"
                      >
                        Ignore
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
