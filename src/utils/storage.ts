import { Apprentice, TrafficLightStatus, ViewMode } from '../types';

const STORAGE_KEYS = {
  APPRENTICES: 'stl_classroom_apprentices_v1',
  SELECTED_ID: 'stl_classroom_selected_id_v1',
  SOUND_ENABLED: 'stl_classroom_sound_enabled_v1',
  VIEW_MODE: 'stl_classroom_view_mode_v1',
} as const;

export interface PersistedClassroomState {
  apprentices: Apprentice[];
  selectedApprenticeId: string | null;
  soundEnabled: boolean;
  viewMode: ViewMode;
}

function isValidStatus(value: unknown): value is TrafficLightStatus {
  return value === 'green' || value === 'orange' || value === 'red';
}

export function loadClassroomState(): PersistedClassroomState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      apprentices: [],
      selectedApprenticeId: null,
      soundEnabled: true,
      viewMode: 'setup',
    };
  }

  let apprentices: Apprentice[] = [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.APPRENTICES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        apprentices = parsed
          .filter(
            (item): item is Record<string, unknown> =>
              typeof item === 'object' &&
              item !== null &&
              typeof item.id === 'string' &&
              typeof item.name === 'string' &&
              item.name.trim().length > 0
          )
          .map((item) => {
            const status: TrafficLightStatus = isValidStatus(item.status) ? item.status : 'green';
            const rawPoints =
              typeof item.points === 'number' && Number.isFinite(item.points)
                ? Math.max(0, Math.floor(item.points))
                : 0;
            return {
              id: item.id as string,
              name: (item.name as string).trim(),
              status,
              points: status === 'red' ? rawPoints : 0,
            };
          });
      }
    }
  } catch {
    apprentices = [];
  }

  let selectedApprenticeId: string | null = null;
  try {
    const storedSelected = window.localStorage.getItem(STORAGE_KEYS.SELECTED_ID);
    if (storedSelected && apprentices.some((a) => a.id === storedSelected)) {
      selectedApprenticeId = storedSelected;
    } else if (apprentices.length > 0) {
      selectedApprenticeId = apprentices[0].id;
    }
  } catch {
    selectedApprenticeId = apprentices.length > 0 ? apprentices[0].id : null;
  }

  let soundEnabled = true;
  try {
    const storedSound = window.localStorage.getItem(STORAGE_KEYS.SOUND_ENABLED);
    if (storedSound === 'false') {
      soundEnabled = false;
    }
  } catch {
    soundEnabled = true;
  }

  let viewMode: ViewMode = 'setup';
  try {
    const storedView = window.localStorage.getItem(STORAGE_KEYS.VIEW_MODE);
    if (storedView === 'dashboard' && apprentices.length > 0) {
      viewMode = 'dashboard';
    }
  } catch {
    viewMode = 'setup';
  }

  return {
    apprentices,
    selectedApprenticeId,
    soundEnabled,
    viewMode,
  };
}

export function saveApprentices(apprentices: Apprentice[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.APPRENTICES, JSON.stringify(apprentices));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveSelectedApprenticeId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(STORAGE_KEYS.SELECTED_ID, id);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.SELECTED_ID);
    }
  } catch {
    // Ignore storage errors gracefully
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SOUND_ENABLED, String(enabled));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function saveViewMode(viewMode: ViewMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.VIEW_MODE, viewMode);
  } catch {
    // Ignore storage errors gracefully
  }
}

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const STATUS_LABELS: Record<TrafficLightStatus, string> = {
  green: 'GREEN',
  orange: 'ORANGE',
  red: 'RED',
};

export function exportResultsToCsv(apprentices: Apprentice[]): void {
  const headers = ['Apprentice Name', 'Traffic Light Status', 'Numerical Positive Points'];
  const rows = apprentices.map((a) => [
    escapeCsvField(a.name),
    escapeCsvField(STATUS_LABELS[a.status]),
    escapeCsvField(a.points),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  // Prefix UTF-8 BOM so Spanish accents and special characters render cleanly in Excel
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `smart-traffic-light-results-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
