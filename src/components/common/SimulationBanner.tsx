import React from 'react';
import { Info } from 'lucide-react';

interface SimulationBannerProps {
  compact?: boolean;
  label?: string;
}

export const SimulationBanner: React.FC<SimulationBannerProps> = ({
  compact = false,
  label = 'Preview & Simulation Mode — All scan telemetry, threat detections, and test checkouts are simulated and do not provide real malware protection or process real charges.',
}) => {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl border border-blue-500/30 bg-blue-950/40 text-blue-200 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
      }`}
    >
      <Info className="h-4 w-4 shrink-0 text-blue-400" />
      <p className="leading-snug">{label}</p>
    </div>
  );
};
