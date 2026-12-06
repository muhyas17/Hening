import {
  MOOD_PRESETS,
  type BreathingPattern,
  type ColorMode,
  type FluidSettings,
  type SessionDurationMinutes,
} from '@/lib/fluid-presets';
import type { SoundscapeMode } from '@/lib/ambient-audio';

const STORAGE_KEY = 'hening_sanctuary_v2';

export interface SavedPalette {
  id: string;
  name: string;
  colors: [string, string, string];
  colorMode?: ColorMode;
  theme: 'dark' | 'light';
}

export interface PersistedSanctuaryState {
  activePresetId: string;
  settings: FluidSettings;
  savedPalettes: SavedPalette[];
  soundMode: SoundscapeMode;
  soundVolume: number;
  hapticsEnabled: boolean;
  breathingPatternId: BreathingPattern['id'];
  sessionDurationMinutes: SessionDurationMinutes;
}

export const DEFAULT_PERSISTED_STATE: PersistedSanctuaryState = {
  activePresetId: MOOD_PRESETS[0].id,
  settings: { ...MOOD_PRESETS[0].settings },
  savedPalettes: [],
  soundMode: 'off',
  soundVolume: 0.45,
  hapticsEnabled: true,
  breathingPatternId: 'calm',
  sessionDurationMinutes: 5,
};

let cachedSnapshot: PersistedSanctuaryState | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function resolveColorMode(raw?: Partial<FluidSettings>): ColorMode {
  if (
    raw?.colorMode === 'single' ||
    raw?.colorMode === 'multi' ||
    raw?.colorMode === 'rainbow'
  ) {
    return raw.colorMode;
  }
  return raw?.rainbow ? 'rainbow' : 'multi';
}

function readFromStorage(): PersistedSanctuaryState {
  if (typeof window === 'undefined') return DEFAULT_PERSISTED_STATE;
  if (cachedSnapshot) return cachedSnapshot;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedSnapshot = DEFAULT_PERSISTED_STATE;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedSanctuaryState>;
    const resolvedMode = resolveColorMode(parsed.settings);
    const mergedSettings: FluidSettings = {
      ...DEFAULT_PERSISTED_STATE.settings,
      ...(parsed.settings ?? {}),
      colorMode: resolvedMode,
      rainbow: resolvedMode === 'rainbow',
      colors:
        Array.isArray(parsed.settings?.colors) && parsed.settings.colors.length === 3
          ? [
              String(parsed.settings.colors[0]),
              String(parsed.settings.colors[1]),
              String(parsed.settings.colors[2]),
            ]
          : DEFAULT_PERSISTED_STATE.settings.colors,
    };

    cachedSnapshot = {
      activePresetId:
        typeof parsed.activePresetId === 'string'
          ? parsed.activePresetId
          : DEFAULT_PERSISTED_STATE.activePresetId,
      settings: mergedSettings,
      savedPalettes: Array.isArray(parsed.savedPalettes)
        ? parsed.savedPalettes.filter(
            (p): p is SavedPalette =>
              Boolean(
                p &&
                  typeof p.id === 'string' &&
                  typeof p.name === 'string' &&
                  Array.isArray(p.colors) &&
                  p.colors.length === 3
              )
          )
        : [],
      soundMode: parsed.soundMode ?? DEFAULT_PERSISTED_STATE.soundMode,
      soundVolume:
        typeof parsed.soundVolume === 'number'
          ? Math.max(0.05, Math.min(1, parsed.soundVolume))
          : DEFAULT_PERSISTED_STATE.soundVolume,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_PERSISTED_STATE.hapticsEnabled,
      breathingPatternId:
        parsed.breathingPatternId ?? DEFAULT_PERSISTED_STATE.breathingPatternId,
      sessionDurationMinutes:
        parsed.sessionDurationMinutes === 3 ||
        parsed.sessionDurationMinutes === 5 ||
        parsed.sessionDurationMinutes === 10
          ? parsed.sessionDurationMinutes
          : DEFAULT_PERSISTED_STATE.sessionDurationMinutes,
    };
  } catch {
    cachedSnapshot = DEFAULT_PERSISTED_STATE;
  }
  return cachedSnapshot;
}

export function subscribeSanctuaryStorage(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function getSanctuarySnapshot(): PersistedSanctuaryState {
  return readFromStorage();
}

export function getSanctuaryServerSnapshot(): PersistedSanctuaryState {
  return DEFAULT_PERSISTED_STATE;
}

export function updatePersistedSanctuaryState(
  updater: (prev: PersistedSanctuaryState) => PersistedSanctuaryState
) {
  const current = readFromStorage();
  const next = updater(current);
  cachedSnapshot = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  notify();
}
