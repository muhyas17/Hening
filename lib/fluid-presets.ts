import type {
  SplashQuality,
  SplashTheme,
  SymmetryMode,
} from '@/components/SplashCursor';

export interface FluidSettings {
  colors: [string, string, string];
  rainbow: boolean;
  colorSpeed: number;
  intensity: number;
  size: number;
  force: number;
  swirl: number;
  trail: number;
  momentum: number;
  shading: number;
  glow: number;
  quality: SplashQuality;
  clickSplash: boolean;
  theme: SplashTheme;
  paintMode: boolean;
  symmetry: SymmetryMode;
}

export interface MoodPreset {
  id: string;
  name: string;
  subtitle: string;
  swatch: [string, string, string];
  settings: FluidSettings;
  isCustomSaved?: boolean;
}

export const MOOD_PRESETS: MoodPreset[] = [
  {
    id: 'aurora',
    name: 'Aurora Tenang',
    subtitle: 'Biru laut & pirus lembut',
    swatch: ['#4f8cff', '#2dd4bf', '#a78bfa'],
    settings: {
      colors: ['#4f8cff', '#2dd4bf', '#a78bfa'],
      rainbow: false,
      colorSpeed: 0.45,
      intensity: 0.72,
      size: 1.6,
      force: 0.8,
      swirl: 18,
      trail: 2.5,
      momentum: 1.15,
      shading: 0.4,
      glow: 0.2,
      quality: 'high',
      clickSplash: true,
      theme: 'dark',
      paintMode: false,
      symmetry: 'off',
    },
  },
  {
    id: 'senja',
    name: 'Senja Hangat',
    subtitle: 'Kuning amber & koral sore',
    swatch: ['#f59e0b', '#fb7185', '#fde68a'],
    settings: {
      colors: ['#f59e0b', '#fb7185', '#fde68a'],
      rainbow: false,
      colorSpeed: 0.35,
      intensity: 0.68,
      size: 1.75,
      force: 0.72,
      swirl: 12,
      trail: 2.8,
      momentum: 1.35,
      shading: 0.45,
      glow: 0.28,
      quality: 'high',
      clickSplash: true,
      theme: 'dark',
      paintMode: false,
      symmetry: 'off',
    },
  },
  {
    id: 'hutan',
    name: 'Hutan Kabut',
    subtitle: 'Hijau lumut & embun pagi',
    swatch: ['#10b981', '#5eead4', '#3b82f6'],
    settings: {
      colors: ['#10b981', '#5eead4', '#3b82f6'],
      rainbow: false,
      colorSpeed: 0.3,
      intensity: 0.65,
      size: 1.85,
      force: 0.62,
      swirl: 10,
      trail: 3.1,
      momentum: 1.45,
      shading: 0.35,
      glow: 0.15,
      quality: 'high',
      clickSplash: true,
      theme: 'dark',
      paintMode: false,
      symmetry: 'off',
    },
  },
  {
    id: 'prisma',
    name: 'Spektrum Bebas',
    subtitle: 'Aliran pelangi dinamis',
    swatch: ['#f43f5e', '#22d3ee', '#facc15'],
    settings: {
      colors: ['#f43f5e', '#22d3ee', '#facc15'],
      rainbow: true,
      colorSpeed: 0.85,
      intensity: 0.78,
      size: 1.5,
      force: 0.9,
      swirl: 20,
      trail: 2.3,
      momentum: 1.1,
      shading: 0.5,
      glow: 0.25,
      quality: 'high',
      clickSplash: true,
      theme: 'dark',
      paintMode: false,
      symmetry: 'off',
    },
  },
  {
    id: 'kertas',
    name: 'Tinta Kertas',
    subtitle: 'Cat air di atas kertas cerah',
    swatch: ['#1d4ed8', '#0f766e', '#7c3aed'],
    settings: {
      colors: ['#1d4ed8', '#0f766e', '#7c3aed'],
      rainbow: false,
      colorSpeed: 0.4,
      intensity: 0.85,
      size: 1.55,
      force: 0.75,
      swirl: 14,
      trail: 2.6,
      momentum: 1.2,
      shading: 0.35,
      glow: 0,
      quality: 'high',
      clickSplash: true,
      theme: 'light',
      paintMode: false,
      symmetry: 'off',
    },
  },
];

export interface BreathingPattern {
  id: 'box' | 'relax' | 'calm';
  name: string;
  description: string;
  phases: Array<{
    key: 'inhale' | 'hold' | 'exhale' | 'rest';
    label: string;
    durationSec: number;
  }>;
}

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'calm',
    name: 'Napas Tenang 5-5',
    description: 'Ritme seimbang untuk meredakan ketegangan',
    phases: [
      { key: 'inhale', label: 'Tarik napas perlahan', durationSec: 5 },
      { key: 'exhale', label: 'Hembuskan perlahan', durationSec: 5 },
    ],
  },
  {
    id: 'box',
    name: 'Box Breathing 4-4-4-4',
    description: 'Fokus dan menstabilkan detak jantung',
    phases: [
      { key: 'inhale', label: 'Tarik napas', durationSec: 4 },
      { key: 'hold', label: 'Tahan sejenak', durationSec: 4 },
      { key: 'exhale', label: 'Hembuskan perlahan', durationSec: 4 },
      { key: 'rest', label: 'Diam tenang', durationSec: 4 },
    ],
  },
  {
    id: 'relax',
    name: 'Relaksasi 4-7-8',
    description: 'Membantu melepas cemas dan lebih rileks',
    phases: [
      { key: 'inhale', label: 'Tarik napas', durationSec: 4 },
      { key: 'hold', label: 'Tahan napas', durationSec: 7 },
      { key: 'exhale', label: 'Hembuskan panjang', durationSec: 8 },
    ],
  },
];

export const SESSION_DURATIONS = [3, 5, 10] as const;
export type SessionDurationMinutes = (typeof SESSION_DURATIONS)[number];
