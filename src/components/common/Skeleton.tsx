import React from 'react';

export const SkeletonBox: React.FC<{ className?: string }> = ({ className = 'h-6 w-full' }) => (
  <div className={`skeleton-shimmer rounded-lg ${className}`} />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((idx) => (
        <div key={idx} className="glass-card rounded-2xl p-5 space-y-3">
          <SkeletonBox className="h-4 w-28" />
          <SkeletonBox className="h-7 w-40" />
          <SkeletonBox className="h-3 w-24" />
        </div>
      ))}
    </div>
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <SkeletonBox className="h-6 w-52" />
      <SkeletonBox className="h-56 w-full" />
    </div>
  </div>
);
