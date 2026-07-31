import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse p-4 sm:p-6">
      {/* Header skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-4 w-28 rounded-md bg-slate-200" />
          <div className="h-8 w-64 rounded-md bg-slate-200" />
        </div>
        <div className="h-10 w-32 rounded-xl bg-slate-200" />
      </div>

      {/* Grid Cards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex justify-between">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-8 w-8 rounded-lg bg-slate-200" />
            </div>
            <div className="mt-4 h-8 w-24 rounded bg-slate-200" />
          </div>
        ))}
      </div>

      {/* Main content sections skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-80 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-2 space-y-4">
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-3/4 rounded bg-slate-100" />
          <div className="h-48 w-full rounded-xl bg-slate-100" />
        </div>
        <div className="h-80 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="h-5 w-32 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-40 w-full rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
};
