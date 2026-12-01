import React, { useEffect, useMemo, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import { Apprentice, TrafficLightStatus } from '../types';

interface ClassSummaryModalProps {
  isOpen: boolean;
  apprentices: Apprentice[];
  onClose: () => void;
  onExportCsv: () => void;
  onSelectApprentice: (id: string) => void;
}

const STATUS_DISPLAY: Record<TrafficLightStatus, { label: string; textClass: string }> = {
  green: { label: 'Green', textClass: 'text-emerald-400' },
  orange: { label: 'Orange', textClass: 'text-orange-400' },
  red: { label: 'Red', textClass: 'text-red-400' },
};

export const ClassSummaryModal: React.FC<ClassSummaryModalProps> = ({
  isOpen,
  apprentices,
  onClose,
  onExportCsv,
  onSelectApprentice,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const stats = useMemo(() => {
    let green = 0;
    let orange = 0;
    let red = 0;
    let totalPoints = 0;

    for (const a of apprentices) {
      if (a.status === 'green') green += 1;
      else if (a.status === 'orange') orange += 1;
      else if (a.status === 'red') red += 1;
      totalPoints += a.points;
    }

    return {
      total: apprentices.length,
      green,
      orange,
      red,
      totalPoints,
    };
  }, [apprentices]);

  const filteredApprentices = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase();
    if (!q) return apprentices;
    return apprentices.filter((a) => a.name.toLocaleLowerCase().includes(q));
  }, [apprentices, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="class-summary-title"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-4xl max-h-[88vh] rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800">
          <div>
            <h2
              id="class-summary-title"
              className="font-display text-xl font-semibold text-slate-100"
            >
              Class Summary
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Participation overview and current apprentice standings
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
              aria-label="Close summary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 5 Core Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-6 border-b border-slate-800/80 bg-slate-950/40">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="text-xs font-medium text-slate-400">Total Apprentices</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
              {stats.total}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="text-xs font-medium text-emerald-400">Green Status</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
              {stats.green}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="text-xs font-medium text-orange-400">Orange Status</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
              {stats.orange}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="text-xs font-medium text-red-400">Red Status</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
              {stats.red}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-800 bg-slate-900/90 p-3.5">
            <div className="text-xs font-medium text-slate-400">Total Points</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
              {stats.totalPoints}
            </div>
          </div>
        </div>

        {/* Search & Table */}
        <div className="px-6 pt-4 pb-3 border-b border-slate-800/60">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter apprentices by name..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950/70 pl-9 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-2">
          {filteredApprentices.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No apprentices match your filter.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                  <th className="py-3 pr-4 w-12">#</th>
                  <th className="py-3 pr-4">Apprentice Name</th>
                  <th className="py-3 pr-4 w-32">Traffic Light</th>
                  <th className="py-3 text-right w-36">Numerical Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredApprentices.map((apprentice, idx) => {
                  const statusMeta = STATUS_DISPLAY[apprentice.status];
                  return (
                    <tr
                      key={apprentice.id}
                      onClick={() => {
                        onSelectApprentice(apprentice.id);
                        onClose();
                      }}
                      className="cursor-pointer hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pr-4 font-mono text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-100">
                        {apprentice.name}
                      </td>
                      <td className={`py-3 pr-4 font-semibold ${statusMeta.textClass}`}>
                        {statusMeta.label}
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-slate-100 tabular-nums">
                        {apprentice.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
