export type TrafficLightStatus = 'green' | 'orange' | 'red';

export type ViewMode = 'setup' | 'dashboard';

export interface Apprentice {
  id: string;
  name: string;
  status: TrafficLightStatus;
  points: number;
}

export interface TransitionResult {
  next: Apprentice;
  changed: boolean;
}

/**
 * Positive scoring sequence (Key N):
 * GREEN -> ORANGE -> RED (0) -> RED (1) -> RED (2) -> ...
 */
export function applyPositiveStep(apprentice: Apprentice): TransitionResult {
  if (apprentice.status === 'green') {
    return {
      next: { ...apprentice, status: 'orange', points: 0 },
      changed: true,
    };
  }
  if (apprentice.status === 'orange') {
    return {
      next: { ...apprentice, status: 'red', points: 0 },
      changed: true,
    };
  }
  return {
    next: { ...apprentice, status: 'red', points: apprentice.points + 1 },
    changed: true,
  };
}

/**
 * Negative scoring sequence (Key C):
 * RED (n > 0) -> RED (n - 1) -> ... -> RED (0) -> ORANGE -> GREEN
 * Pressing C when GREEN produces no change.
 */
export function applyNegativeStep(apprentice: Apprentice): TransitionResult {
  if (apprentice.status === 'red') {
    if (apprentice.points > 0) {
      return {
        next: { ...apprentice, status: 'red', points: apprentice.points - 1 },
        changed: true,
      };
    }
    return {
      next: { ...apprentice, status: 'orange', points: 0 },
      changed: true,
    };
  }
  if (apprentice.status === 'orange') {
    return {
      next: { ...apprentice, status: 'green', points: 0 },
      changed: true,
    };
  }
  return {
    next: apprentice,
    changed: false,
  };
}

export function createApprenticeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `apr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeNameKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}
