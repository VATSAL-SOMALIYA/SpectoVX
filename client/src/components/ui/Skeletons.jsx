import React from 'react';

export function WidgetSkeleton({ className = '' }) {
  return (
    <div className={`glass-card rounded-2xl p-5 animate-pulse ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 w-32 bg-white/10 rounded-lg" />
        <div className="h-6 w-14 bg-violet-500/20 rounded-full" />
      </div>
      <div className="h-8 w-24 bg-white/15 rounded-lg mb-3" />
      <div className="h-24 w-full bg-white/5 rounded-xl" />
    </div>
  );
}

export function DashboardSkeletonGrid() {
  return (
    <div className="grid grid-cols-12 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <WidgetSkeleton
          key={i}
          className={i < 4 ? 'col-span-12 sm:col-span-6 xl:col-span-3' : 'col-span-12 xl:col-span-6'}
        />
      ))}
    </div>
  );
}
