import React, { useMemo, useState } from 'react';
import {
  Check,
  Pencil,
  Play,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Apprentice, createApprenticeId, normalizeNameKey } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ApprenticeSetupProps {
  apprentices: Apprentice[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAddApprentices: (names: string[]) => { addedCount: number; duplicateCount: number };
  onUpdateApprenticeName: (id: string, newName: string) => { ok: boolean; error?: string };
  onDeleteApprentice: (id: string) => void;
  onClearAllApprentices: () => void;
  onStartClass: () => void;
}

const STATUS_TEXT: Record<Apprentice['status'], { label: string; colorClass: string }> = {
  green: { label: 'Green', colorClass: 'text-emerald-400' },
  orange: { label: 'Orange', colorClass: 'text-orange-400' },
  red: { label: 'Red', colorClass: 'text-red-400' },
};

export const ApprenticeSetup: React.FC<ApprenticeSetupProps> = ({
  apprentices,
  soundEnabled,
  onToggleSound,
  onAddApprentices,
  onUpdateApprenticeName,
  onDeleteApprentice,
  onClearAllApprentices,
  onStartClass,
}) => {
  const [bulkText, setBulkText] = useState('');
  const [manualName, setManualName] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);
  const [rosterFilter, setRosterFilter] = useState('');

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Confirm clear all dialog
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  const parsedBulkLines = useMemo(() => {
    return bulkText
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/\s+/g, ' '))
      .filter((line) => line.length > 0);
  }, [bulkText]);

  const filteredRoster = useMemo(() => {
    const q = rosterFilter.trim().toLocaleLowerCase();
    if (!q) return apprentices;
    return apprentices.filter((a) => a.name.toLocaleLowerCase().includes(q));
  }, [apprentices, rosterFilter]);

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedBulkLines.length === 0) {
      setFeedback({ type: 'error', message: 'Paste at least one apprentice name first.' });
      return;
    }

    const { addedCount, duplicateCount } = onAddApprentices(parsedBulkLines);
    setBulkText('');

    if (addedCount > 0 && duplicateCount > 0) {
      setFeedback({
        type: 'success',
        message: `Added ${addedCount} ${addedCount === 1 ? 'apprentice' : 'apprentices'} · Skipped ${duplicateCount} ${duplicateCount === 1 ? 'duplicate' : 'duplicates'}.`,
      });
    } else if (addedCount > 0) {
      setFeedback({
        type: 'success',
        message: `Added ${addedCount} ${addedCount === 1 ? 'apprentice' : 'apprentices'} with green light and 0 points.`,
      });
    } else {
      setFeedback({
        type: 'info',
        message: `All ${duplicateCount} pasted ${duplicateCount === 1 ? 'name was' : 'names were'} already registered.`,
      });
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualName.trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      setFeedback({ type: 'error', message: 'Enter an apprentice name to add.' });
      return;
    }

    const { addedCount } = onAddApprentices([cleaned]);
    if (addedCount === 0) {
      setFeedback({
        type: 'info',
        message: `"${cleaned}" is already in the class roster.`,
      });
      return;
    }

    setManualName('');
    setFeedback({
      type: 'success',
      message: `Added "${cleaned}" to the roster.`,
    });
  };

  const startEditing = (apprentice: Apprentice) => {
    setEditingId(apprentice.id);
    setEditingValue(apprentice.name);
    setEditError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue('');
    setEditError(null);
  };

  const saveEditing = (id: string) => {
    const result = onUpdateApprenticeName(id, editingValue);
    if (!result.ok) {
      setEditError(result.error || 'Could not update name.');
      return;
    }
    setEditingId(null);
    setEditingValue('');
    setEditError(null);
  };

  return (
    <div
      className="min-h-screen flex flex-col text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(30, 41, 59, 0.45) 0%, #070b14 70%)',
      }}
    >
      {/* Top Bar */}
      <header className="w-full border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <div className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
            Smart Traffic Light
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
            </button>

            <button
              type="button"
              onClick={onStartClass}
              disabled={apprentices.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold tracking-wide text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Play className="h-4 w-4 fill-current" />
              START CLASS
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 text-balance">
              Classroom Points Manager
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              Register your apprentices by pasting a list or adding names individually. Every new apprentice starts with a green traffic light and zero points.
            </p>
          </div>
          <div className="text-sm text-slate-400 tabular-nums shrink-0">
            <span>{apprentices.length} registered</span>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : feedback.type === 'error'
                ? 'border-red-500/30 bg-red-500/10 text-red-300'
                : 'border-slate-700 bg-slate-900 text-slate-300'
            }`}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="rounded p-1 hover:bg-white/10 transition-colors"
              aria-label="Dismiss message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Paste Multiple Names + Manual Add */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Paste Multiple Names */}
            <form
              onSubmit={handleBulkImport}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <label
                  htmlFor="bulk-names-textarea"
                  className="font-display text-base font-semibold text-slate-100"
                >
                  Paste Multiple Names
                </label>
                <span className="text-xs text-slate-400 tabular-nums">
                  {parsedBulkLines.length} {parsedBulkLines.length === 1 ? 'name' : 'names'} ready
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">
                Enter one apprentice name per line. Empty lines and duplicate registrations are automatically filtered out.
              </p>

              <textarea
                id="bulk-names-textarea"
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                rows={8}
                placeholder={'María José Rodríguez\nAndrés Felipe Peña\nValentina Gómez\nSantiago Morales'}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none custom-scrollbar resize-y"
              />

              <div className="mt-4 flex items-center justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <UserPlus className="h-4 w-4" />
                  Add Listed Apprentices
                </button>
              </div>
            </form>

            {/* Add Single Apprentice */}
            <form
              onSubmit={handleManualAdd}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl"
            >
              <label
                htmlFor="single-apprentice-input"
                className="block font-display text-base font-semibold text-slate-100 mb-1.5"
              >
                Add Individual Apprentice
              </label>
              <p className="text-xs text-slate-400 mb-3">
                Register one apprentice manually at any time.
              </p>
              <div className="flex items-center gap-2.5">
                <input
                  id="single-apprentice-input"
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Full name..."
                  className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Registered Apprentices List */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-slate-400" />
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Registered Apprentices
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  · {apprentices.length}
                </span>
              </div>

              {apprentices.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsClearDialogOpen(true)}
                  className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Clear All
                </button>
              )}
            </div>

            {apprentices.length > 6 && (
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={rosterFilter}
                  onChange={(e) => setRosterFilter(e.target.value)}
                  placeholder="Search registered apprentices..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-950/70 pl-9 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-slate-600 focus:outline-none"
                />
              </div>
            )}

            <div className="mt-4 max-h-[430px] overflow-y-auto custom-scrollbar divide-y divide-slate-800/70">
              {apprentices.length === 0 ? (
                <div className="py-14 text-center">
                  <p className="text-sm font-medium text-slate-300">
                    No apprentices registered yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Paste a class list or add an apprentice on the left to generate traffic lights.
                  </p>
                </div>
              ) : filteredRoster.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No apprentices match "{rosterFilter}".
                </div>
              ) : (
                filteredRoster.map((apprentice, idx) => {
                  const isEditing = editingId === apprentice.id;
                  const statusInfo = STATUS_TEXT[apprentice.status];
                  const originalIndex = apprentices.findIndex((a) => a.id === apprentice.id);

                  return (
                    <div
                      key={apprentice.id}
                      className="flex items-center justify-between gap-3 py-3 px-1"
                    >
                      {isEditing ? (
                        <div className="flex-1 flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingValue}
                              onChange={(e) => {
                                setEditingValue(e.target.value);
                                setEditError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  saveEditing(apprentice.id);
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  cancelEditing();
                                }
                              }}
                              autoFocus
                              className="min-w-0 flex-1 rounded-lg border border-emerald-500/60 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 focus:outline-none"
                              aria-label={`Edit name for ${apprentice.name}`}
                            />
                            <button
                              type="button"
                              onClick={() => saveEditing(apprentice.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors shrink-0"
                              aria-label="Save name"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors shrink-0"
                              aria-label="Cancel edit"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          {editError && (
                            <span className="text-xs text-red-400">{editError}</span>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="w-7 text-xs font-mono text-slate-500 tabular-nums shrink-0">
                              {originalIndex !== -1 ? originalIndex + 1 : idx + 1}
                            </span>
                            <span className="truncate text-sm font-medium text-slate-100">
                              {apprentice.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-xs font-medium ${statusInfo.colorClass}`}>
                              {statusInfo.label}
                              {apprentice.points > 0 ? ` · ${apprentice.points}` : ''}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => startEditing(apprentice)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                                title="Edit name"
                                aria-label={`Edit ${apprentice.name}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteApprentice(apprentice.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-500/15 hover:text-red-400 transition-colors"
                                title="Delete apprentice"
                                aria-label={`Delete ${apprentice.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {apprentices.length > 0 && (
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-400">
                  All changes are automatically saved locally.
                </span>
                <button
                  type="button"
                  onClick={onStartClass}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold tracking-wide text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Play className="h-4 w-4 fill-current" />
                  START CLASS
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmDialog
        isOpen={isClearDialogOpen}
        title="Clear All Apprentices"
        message="Are you sure you want to remove all registered apprentices and their scores? This action cannot be undone."
        confirmLabel="Clear Roster"
        variant="danger"
        onConfirm={() => {
          onClearAllApprentices();
          setIsClearDialogOpen(false);
          setFeedback({ type: 'info', message: 'All apprentices have been removed.' });
        }}
        onCancel={() => setIsClearDialogOpen(false)}
      />
    </div>
  );
};

// Re-export helpers for convenience if needed elsewhere
export { createApprenticeId, normalizeNameKey };
