import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApprenticeSetup } from './components/ApprenticeSetup';
import { ClassSummaryModal } from './components/ClassSummaryModal';
import { ClassroomDashboard } from './components/ClassroomDashboard';
import { ConfirmDialog } from './components/ConfirmDialog';
import {
  Apprentice,
  ViewMode,
  applyNegativeStep,
  applyPositiveStep,
  createApprenticeId,
  normalizeNameKey,
} from './types';
import { soundEngine } from './utils/audio';
import {
  exportResultsToCsv,
  loadClassroomState,
  saveApprentices,
  saveSelectedApprenticeId,
  saveSoundEnabled,
  saveViewMode,
} from './utils/storage';

type ConfirmModalState =
  | { type: 'resetSelected'; apprenticeId: string; apprenticeName: string }
  | { type: 'resetAll' }
  | null;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export default function App() {
  const initial = useMemo(() => loadClassroomState(), []);

  const [apprentices, setApprentices] = useState<Apprentice[]>(initial.apprentices);
  const [selectedApprenticeId, setSelectedApprenticeId] = useState<string | null>(
    initial.selectedApprenticeId
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [viewMode, setViewMode] = useState<ViewMode>(initial.viewMode);

  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>(null);

  // Persist state changes to localStorage
  useEffect(() => {
    saveApprentices(apprentices);
  }, [apprentices]);

  useEffect(() => {
    saveSelectedApprenticeId(selectedApprenticeId);
  }, [selectedApprenticeId]);

  useEffect(() => {
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    saveViewMode(viewMode);
  }, [viewMode]);

  // Keep selectedApprenticeId valid if roster changes
  const selectedApprentice = useMemo(() => {
    if (apprentices.length === 0) return null;
    return apprentices.find((a) => a.id === selectedApprenticeId) ?? apprentices[0];
  }, [apprentices, selectedApprenticeId]);

  useEffect(() => {
    if (apprentices.length === 0) {
      if (selectedApprenticeId !== null) setSelectedApprenticeId(null);
      if (viewMode === 'dashboard') setViewMode('setup');
    } else if (!apprentices.some((a) => a.id === selectedApprenticeId)) {
      setSelectedApprenticeId(apprentices[0].id);
    }
  }, [apprentices, selectedApprenticeId, viewMode]);

  // Keep latest values in a ref for the single global keyboard listener
  const latestRef = useRef({
    apprentices,
    selectedApprentice,
    soundEnabled,
    viewMode,
    isSummaryOpen,
    confirmModal,
  });
  latestRef.current = {
    apprentices,
    selectedApprentice,
    soundEnabled,
    viewMode,
    isSummaryOpen,
    confirmModal,
  };

  // Single global keyboard shortcut handler (ArrowLeft, ArrowRight, N, C)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const {
        apprentices: currentList,
        selectedApprentice: currentSelected,
        soundEnabled: isSoundOn,
        viewMode: currentView,
        isSummaryOpen: summaryOpen,
        confirmModal: activeConfirm,
      } = latestRef.current;

      if (currentView !== 'dashboard') return;
      if (summaryOpen || activeConfirm !== null) return;
      if (currentList.length === 0 || !currentSelected) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;

      const key = e.key;

      if (key === 'ArrowRight') {
        e.preventDefault();
        const currentIndex = currentList.findIndex((a) => a.id === currentSelected.id);
        const nextIndex = (currentIndex + 1) % currentList.length;
        setSelectedApprenticeId(currentList[nextIndex].id);
        return;
      }

      if (key === 'ArrowLeft') {
        e.preventDefault();
        const currentIndex = currentList.findIndex((a) => a.id === currentSelected.id);
        const prevIndex = (currentIndex - 1 + currentList.length) % currentList.length;
        setSelectedApprenticeId(currentList[prevIndex].id);
        return;
      }

      if (key === 'n' || key === 'N') {
        e.preventDefault();
        const { next, changed } = applyPositiveStep(currentSelected);
        if (changed) {
          setApprentices((prev) =>
            prev.map((item) => (item.id === currentSelected.id ? next : item))
          );
          if (isSoundOn) {
            soundEngine.playPositive();
          }
        }
        return;
      }

      if (key === 'c' || key === 'C') {
        e.preventDefault();
        const { next, changed } = applyNegativeStep(currentSelected);
        if (changed) {
          setApprentices((prev) =>
            prev.map((item) => (item.id === currentSelected.id ? next : item))
          );
          if (isSoundOn) {
            soundEngine.playNegative();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleAddApprentices = useCallback(
    (rawNames: string[]) => {
      const existingKeys = new Set(apprentices.map((a) => normalizeNameKey(a.name)));
      const newApprentices: Apprentice[] = [];
      let duplicateCount = 0;

      for (const raw of rawNames) {
        const cleaned = raw.trim().replace(/\s+/g, ' ');
        if (!cleaned) continue;
        const key = normalizeNameKey(cleaned);
        if (existingKeys.has(key)) {
          duplicateCount += 1;
          continue;
        }
        existingKeys.add(key);
        newApprentices.push({
          id: createApprenticeId(),
          name: cleaned,
          status: 'green',
          points: 0,
        });
      }

      if (newApprentices.length > 0) {
        setApprentices((prev) => [...prev, ...newApprentices]);
        setSelectedApprenticeId((prevId) => prevId ?? newApprentices[0].id);
      }

      return {
        addedCount: newApprentices.length,
        duplicateCount,
      };
    },
    [apprentices]
  );

  const handleUpdateApprenticeName = useCallback(
    (id: string, rawNewName: string): { ok: boolean; error?: string } => {
      const cleaned = rawNewName.trim().replace(/\s+/g, ' ');
      if (!cleaned) {
        return { ok: false, error: 'Name cannot be empty.' };
      }

      const newKey = normalizeNameKey(cleaned);
      const duplicate = apprentices.some(
        (a) => a.id !== id && normalizeNameKey(a.name) === newKey
      );
      if (duplicate) {
        return { ok: false, error: 'Another apprentice already has this name.' };
      }

      setApprentices((prev) =>
        prev.map((a) => (a.id === id ? { ...a, name: cleaned } : a))
      );
      return { ok: true };
    },
    [apprentices]
  );

  const handleDeleteApprentice = useCallback(
    (id: string) => {
      setApprentices((prev) => {
        const index = prev.findIndex((a) => a.id === id);
        const filtered = prev.filter((a) => a.id !== id);
        if (selectedApprenticeId === id) {
          if (filtered.length === 0) {
            setSelectedApprenticeId(null);
          } else {
            const nextIndex = Math.min(index, filtered.length - 1);
            setSelectedApprenticeId(filtered[nextIndex].id);
          }
        }
        return filtered;
      });
    },
    [selectedApprenticeId]
  );

  const handleClearAllApprentices = useCallback(() => {
    setApprentices([]);
    setSelectedApprenticeId(null);
    setViewMode('setup');
  }, []);

  const handleStartClass = useCallback(() => {
    if (apprentices.length === 0) return;
    if (!selectedApprenticeId || !apprentices.some((a) => a.id === selectedApprenticeId)) {
      setSelectedApprenticeId(apprentices[0].id);
    }
    setViewMode('dashboard');
  }, [apprentices, selectedApprenticeId]);

  const handleExportCsv = useCallback(() => {
    exportResultsToCsv(apprentices);
  }, [apprentices]);

  const handleConfirmReset = useCallback(() => {
    if (!confirmModal) return;
    if (confirmModal.type === 'resetSelected') {
      const targetId = confirmModal.apprenticeId;
      setApprentices((prev) =>
        prev.map((a) => (a.id === targetId ? { ...a, status: 'green', points: 0 } : a))
      );
    } else if (confirmModal.type === 'resetAll') {
      setApprentices((prev) => prev.map((a) => ({ ...a, status: 'green', points: 0 })));
    }
    setConfirmModal(null);
  }, [confirmModal]);

  if (viewMode === 'setup' || !selectedApprentice) {
    return (
      <ApprenticeSetup
        apprentices={apprentices}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onAddApprentices={handleAddApprentices}
        onUpdateApprenticeName={handleUpdateApprenticeName}
        onDeleteApprentice={handleDeleteApprentice}
        onClearAllApprentices={handleClearAllApprentices}
        onStartClass={handleStartClass}
      />
    );
  }

  return (
    <>
      <ClassroomDashboard
        apprentices={apprentices}
        selectedApprentice={selectedApprentice}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onSelectApprentice={setSelectedApprenticeId}
        onOpenSummary={() => setIsSummaryOpen(true)}
        onEditApprentices={() => setViewMode('setup')}
        onExportCsv={handleExportCsv}
        onRequestResetSelected={() =>
          setConfirmModal({
            type: 'resetSelected',
            apprenticeId: selectedApprentice.id,
            apprenticeName: selectedApprentice.name,
          })
        }
        onRequestResetAll={() => setConfirmModal({ type: 'resetAll' })}
      />

      <ClassSummaryModal
        isOpen={isSummaryOpen}
        apprentices={apprentices}
        onClose={() => setIsSummaryOpen(false)}
        onExportCsv={handleExportCsv}
        onSelectApprentice={(id) => setSelectedApprenticeId(id)}
      />

      <ConfirmDialog
        isOpen={confirmModal !== null}
        title={
          confirmModal?.type === 'resetSelected'
            ? 'Reset Selected Apprentice'
            : 'Reset All Points'
        }
        message={
          confirmModal?.type === 'resetSelected'
            ? `Reset ${confirmModal.apprenticeName} back to a green traffic light and 0 points? Their name will be preserved.`
            : "Are you sure you want to reset all apprentices' points?"
        }
        confirmLabel={
          confirmModal?.type === 'resetSelected' ? 'Reset Apprentice' : 'YES, RESET ALL'
        }
        cancelLabel={confirmModal?.type === 'resetSelected' ? 'Cancel' : 'CANCEL'}
        variant={confirmModal?.type === 'resetAll' ? 'danger' : 'warning'}
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmModal(null)}
      />
    </>
  );
}
