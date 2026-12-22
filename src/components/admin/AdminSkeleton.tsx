import React from 'react';

export function AdminSkeleton() {
  return (
    <div className="min-h-screen bg-[#0B0A09] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-52 rounded-xl bg-[#161311]" />
          <div className="h-10 w-32 rounded-xl bg-[#161311]" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#D4A017]/15 bg-[#161311]" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 rounded-2xl border border-[#D4A017]/15 bg-[#161311]" />
          <div className="h-64 rounded-2xl border border-[#D4A017]/15 bg-[#161311]" />
        </div>
      </div>
    </div>
  );
}
