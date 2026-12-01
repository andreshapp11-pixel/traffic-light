import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreVertical,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Apprentice } from '../types';
import { TrafficLight3D } from './TrafficLight3D';

interface ClassroomDashboardProps {
  apprentices: Apprentice[];
  selectedApprentice: Apprentice;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectApprentice: (id: string) => void;
  onOpenSummary: () => void;
  onEditApprentices: () => void;
  onExportCsv: () => void;
  onRequestResetSelected: () => void;
  onRequestResetAll: () => void;
}

export const ClassroomDashboard: React.FC<ClassroomDashboardProps> = ({
  apprentices,
  selectedApprentice,
  soundEnabled,
  onToggleSound,
  onSelectApprentice,
  onOpenSummary,
  onEditApprentices,
  onExportCsv,
  onRequestResetSelected,
  onRequestResetAll,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Automatically scroll the navigation strip to keep the selected apprentice visible
  useEffect(() => {
    const selectedEl = cardRefs.current.get(selectedApprentice.id);
    if (selectedEl) {
      selectedEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedApprentice.id]);

  // Close dropdown menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const scrollStripBy = (delta: number) => {
    if (stripRef.current) {
      stripRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  const handleStripWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!stripRef.current) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      stripRef.current.scrollLeft += e.deltaY;
    }
  };

  const ambientGlowColor =
    selectedApprentice.status === 'red'
      ? 'rgba(239, 68, 68, 0.14)'
      : selectedApprentice.status === 'orange'
      ? 'rgba(249, 115, 22, 0.14)'
      : 'rgba(16, 185, 129, 0.12)';

  return (
    <div
      className="h-dvh w-full flex flex-col overflow-hidden text-slate-100"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 42%, rgba(24, 34, 56, 0.6) 0%, #080d18 58%, #04070f 100%)',
      }}
    >
      {/* Slim Discreet Top Header Bar */}
      <header className="relative z-30 flex items-center justify-between gap-8 px-5 sm:px-8 py-2.5 border-b border-slate-800/50 bg-slate-950/45 backdrop-blur-md shrink-0">
        <div className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0">
          Smart Traffic Light
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Discreet Sound ON/OFF control */}
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800/90 bg-slate-900/70 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            title={soundEnabled ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)'}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {/* Secondary Management Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-slate-800/90 bg-slate-900/70 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <MoreVertical className="h-4 w-4 text-slate-400" />
              <span>Menu</span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-800 bg-slate-900/95 backdrop-blur-xl py-1.5 shadow-2xl z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSummary();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors"
                >
                  <BarChart3 className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Class Summary</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onEditApprentices();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors"
                >
                  <Users className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Edit Apprentices</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExportCsv();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors"
                >
                  <Download className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Export Results (CSV)</span>
                </button>

                <div className="my-1.5 border-t border-slate-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestResetSelected();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-amber-300 hover:bg-slate-800/80 transition-colors"
                >
                  <RotateCcw className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Reset Selected Apprentice</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestResetAll();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-400 hover:bg-slate-800/80 transition-colors"
                >
                  <RotateCcw className="h-4 w-4 text-red-400 shrink-0" />
                  <span>Reset All Apprentices</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* A. EXPANSIVE CENTRAL STAGE — ONLY LARGE 3D TRAFFIC LIGHT + FULL APPRENTICE NAME */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col items-center justify-center px-4 sm:px-10 py-2 sm:py-4 overflow-hidden">
        {/* Subtle Ambient Light Aura behind the Traffic Light */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-300"
          style={{
            background: `radial-gradient(circle at 50% 44%, ${ambientGlowColor} 0%, transparent 58%)`,
          }}
        />

        <section
          aria-label="Selected apprentice display"
          className="relative z-10 w-full h-full flex flex-col items-center justify-center"
          style={{ gap: 'clamp(14px, 2.5dvh, 32px)' }}
        >
          <TrafficLight3D
            status={selectedApprentice.status}
            points={selectedApprentice.points}
            size="large"
          />

          <h1
            className="font-display font-bold tracking-tight text-slate-50 text-center text-balance leading-tight max-w-5xl px-4 break-words"
            style={{
              fontSize: 'clamp(1.75rem, min(4.6dvh, 6.5vw), 3.75rem)',
              textShadow: '0 4px 24px rgba(0, 0, 0, 0.65)',
            }}
          >
            {selectedApprentice.name}
          </h1>
        </section>
      </main>

      {/* B. CLASSROOM OVERVIEW + DISCREET "RESET ALL POINTS" BUTTON */}
      <footer className="relative z-20 shrink-0 border-t border-slate-800/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2.5">
          {/* Horizontal Apprentice Navigation Strip */}
          <div className="flex-1 min-w-0 flex items-center">
            {apprentices.length > 4 && (
              <button
                type="button"
                onClick={() => scrollStripBy(-320)}
                className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 mr-2"
                aria-label="Scroll apprentices left"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <div
              ref={stripRef}
              onWheel={handleStripWheel}
              className="flex items-stretch gap-2.5 overflow-x-auto custom-scrollbar py-0.5 px-1 w-full scroll-smooth"
              role="listbox"
              aria-label="Classroom overview"
            >
              {apprentices.map((apprentice) => {
                const isSelected = apprentice.id === selectedApprentice.id;
                return (
                  <button
                    key={apprentice.id}
                    ref={(el) => {
                      if (el) {
                        cardRefs.current.set(apprentice.id, el);
                      } else {
                        cardRefs.current.delete(apprentice.id);
                      }
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onSelectApprentice(apprentice.id)}
                    title={apprentice.name}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-all duration-150 shrink-0 w-44 sm:w-48 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isSelected
                        ? 'bg-slate-800/95 border border-slate-500/70 shadow-lg ring-1 ring-white/10'
                        : 'bg-slate-900/75 border border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                    }`}
                  >
                    <TrafficLight3D
                      status={apprentice.status}
                      points={apprentice.points}
                      size="mini"
                    />

                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                      <span
                        className={`text-xs sm:text-sm font-semibold leading-snug line-clamp-2 break-words ${
                          isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'
                        }`}
                      >
                        {apprentice.name}
                      </span>
                      {apprentice.points > 0 && (
                        <span className="mt-0.5 font-mono text-xs font-bold text-red-400 tabular-nums">
                          {apprentice.points} {apprentice.points === 1 ? 'pt' : 'pts'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {apprentices.length > 4 && (
              <button
                type="button"
                onClick={() => scrollStripBy(320)}
                className="hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 ml-2"
                aria-label="Scroll apprentices right"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Visible Discreet RESET ALL POINTS Button */}
          <div className="flex items-center justify-end sm:border-l sm:border-slate-800/80 sm:pl-3 shrink-0">
            <button
              type="button"
              onClick={onRequestResetAll}
              className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl border border-slate-800 bg-slate-900/90 text-xs font-semibold tracking-wide text-slate-300 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>RESET ALL POINTS</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
