'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brush,
  Camera,
  Eraser,
  Eye,
  EyeOff,
  Grid2X2,
  Menu,
  Moon,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Timer,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import {
  BREATHING_PATTERNS,
  MOOD_PRESETS,
  SESSION_DURATIONS,
  type BreathingPattern,
  type FluidSettings,
  type SessionDurationMinutes,
} from '@/lib/fluid-presets';
import type { SoundscapeMode } from '@/lib/ambient-audio';
import type { SavedPalette } from '@/lib/storage';
import type { SplashQuality, SymmetryMode } from '@/components/SplashCursor';
import ColorPaletteEditor from '@/components/ColorPaletteEditor';

interface SanctuaryControlsProps {
  isMobile: boolean;
  mobileMenuOpen: boolean;
  onSetMobileMenuOpen: (open: boolean) => void;
  settings: FluidSettings;
  activePresetId: string;
  savedPalettes: SavedPalette[];
  autoFlow: boolean;
  soundMode: SoundscapeMode;
  soundVolume: number;
  hapticsEnabled: boolean;
  breathingActive: boolean;
  breathingPatternId: BreathingPattern['id'];
  sessionDurationMinutes: SessionDurationMinutes;
  sessionRemainingSec: number | null;
  zenMode: boolean;
  onSelectPreset: (presetId: string) => void;
  onUpdateSetting: <K extends keyof FluidSettings>(key: K, value: FluidSettings[K]) => void;
  onUpdateColor: (index: 0 | 1 | 2, hex: string) => void;
  onSaveCustomPalette: (name: string) => void;
  onSelectSavedPalette: (palette: SavedPalette) => void;
  onDeleteSavedPalette: (id: string) => void;
  onResetSettings: () => void;
  onToggleAutoFlow: () => void;
  onTriggerBurst: () => void;
  onClearCanvas: () => void;
  onSaveSnapshot: () => void;
  onChangeSoundMode: (mode: SoundscapeMode) => void;
  onChangeSoundVolume: (vol: number) => void;
  onToggleHaptics: () => void;
  onToggleBreathing: () => void;
  onChangeBreathingPattern: (id: BreathingPattern['id']) => void;
  onChangeSessionDuration: (mins: SessionDurationMinutes) => void;
  onToggleSessionTimer: () => void;
  onToggleZenMode: () => void;
}

const SOUND_OPTIONS: Array<{ id: SoundscapeMode; label: string }> = [
  { id: 'off', label: 'Senyap' },
  { id: 'rain', label: 'Hujan Lembut' },
  { id: 'ocean', label: 'Ombak Tenang' },
  { id: 'harmony', label: 'Nada Meditasi' },
  { id: 'campfire', label: 'Api Unggun' },
  { id: 'wind', label: 'Angin Sepoi' },
];

const SYMMETRY_OPTIONS: Array<{ id: SymmetryMode; label: string }> = [
  { id: 'off', label: 'Mati' },
  { id: 'mirror-x', label: 'Cermin 2×' },
  { id: 'quad', label: 'Kuadran 4×' },
  { id: 'mandala', label: 'Mandala 8×' },
];

const QUALITY_OPTIONS: Array<{ id: SplashQuality; label: string }> = [
  { id: 'low', label: 'Ringan' },
  { id: 'medium', label: 'Sedang' },
  { id: 'high', label: 'Tinggi' },
];

export default function SanctuaryControls({
  isMobile,
  mobileMenuOpen,
  onSetMobileMenuOpen,
  settings,
  activePresetId,
  savedPalettes,
  autoFlow,
  soundMode,
  soundVolume,
  hapticsEnabled,
  breathingActive,
  breathingPatternId,
  sessionDurationMinutes,
  sessionRemainingSec,
  zenMode,
  onSelectPreset,
  onUpdateSetting,
  onUpdateColor,
  onSaveCustomPalette,
  onSelectSavedPalette,
  onDeleteSavedPalette,
  onResetSettings,
  onToggleAutoFlow,
  onTriggerBurst,
  onClearCanvas,
  onSaveSnapshot,
  onChangeSoundMode,
  onChangeSoundVolume,
  onToggleHaptics,
  onToggleBreathing,
  onChangeBreathingPattern,
  onChangeSessionDuration,
  onToggleSessionTimer,
  onToggleZenMode,
}: SanctuaryControlsProps) {
  const [desktopDrawerTab, setDesktopDrawerTab] = useState<'colors' | 'physics' | null>(
    null
  );
  const [mobileTab, setMobileTab] = useState<'colors' | 'fluid' | 'wellness' | 'actions'>(
    'colors'
  );
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [breathMenuOpen, setBreathMenuOpen] = useState(false);

  const isLight = settings.theme === 'light';

  const surfaceClass = isLight
    ? 'bg-[#FBF9F5]/88 border-stone-900/10 text-stone-900 shadow-lg shadow-stone-900/5'
    : 'bg-[#0B0F17]/84 border-white/10 text-slate-100 shadow-2xl shadow-black/50';

  const mutedTextClass = isLight ? 'text-stone-600' : 'text-slate-400';
  const borderClass = isLight ? 'border-stone-900/10' : 'border-white/10';

  const subtleBtnClass = isLight
    ? 'text-stone-700 hover:text-stone-950 hover:bg-stone-900/5'
    : 'text-slate-300 hover:text-white hover:bg-white/10';

  const activeBtnClass = isLight
    ? 'bg-stone-900 text-stone-50'
    : 'bg-teal-400/20 text-teal-200 border border-teal-400/35';

  // ============================================================================
  // MOBILE: Pure Fullscreen + Double-Tap Bottom Sheet + Subtle Corner Fallback
  // ============================================================================
  if (isMobile) {
    return (
      <>
        {!mobileMenuOpen && (
          <div className="fixed bottom-4 right-4 z-30" data-ui-control="true">
            <button
              type="button"
              onClick={() => onSetMobileMenuOpen(true)}
              aria-label="Buka menu kontrol"
              className={`flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-md transition-opacity duration-200 cursor-pointer ${surfaceClass} opacity-45 active:opacity-100`}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        )}

        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Tap outside backdrop to close */}
              <motion.div
                data-ui-control="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => onSetMobileMenuOpen(false)}
                className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px]"
              />

              {/* Mobile Ergonomic Bottom Sheet */}
              <motion.section
                data-ui-control="true"
                aria-label="Menu kontrol mobile"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className={`fixed bottom-0 inset-x-0 z-40 rounded-t-3xl border-t backdrop-blur-xl max-h-[76dvh] flex flex-col ${surfaceClass}`}
              >
                {/* Grab Handle & Header */}
                <div className="pt-2.5 pb-3 px-5 border-b border-current/10 shrink-0">
                  <div
                    className={`w-10 h-1.5 rounded-full mx-auto mb-3 ${
                      isLight ? 'bg-stone-300' : 'bg-white/20'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-base font-semibold tracking-tight">Hening</span>
                    <button
                      type="button"
                      onClick={() => onSetMobileMenuOpen(false)}
                      className={`flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium cursor-pointer ${subtleBtnClass}`}
                    >
                      <span>Layar Penuh</span>
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Mobile Category Tabs */}
                  <div
                    className={`grid grid-cols-4 gap-1 p-1 mt-2.5 rounded-xl ${
                      isLight ? 'bg-stone-900/5' : 'bg-white/5'
                    }`}
                  >
                    {(
                      [
                        { id: 'colors', label: 'Warna' },
                        { id: 'fluid', label: 'Fluida' },
                        { id: 'wellness', label: 'Napas' },
                        { id: 'actions', label: 'Aksi' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMobileTab(tab.id)}
                        className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          mobileTab === tab.id ? activeBtnClass : subtleBtnClass
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto px-5 py-4 pb-7 space-y-5">
                  {mobileTab === 'colors' && (
                    <>
                      <ColorPaletteEditor
                        settings={settings}
                        activePresetId={activePresetId}
                        savedPalettes={savedPalettes}
                        isLight={isLight}
                        onSelectPreset={onSelectPreset}
                        onUpdateColor={onUpdateColor}
                        onToggleRainbow={() =>
                          onUpdateSetting('rainbow', !settings.rainbow)
                        }
                        onSaveCustomPalette={onSaveCustomPalette}
                        onSelectSavedPalette={onSelectSavedPalette}
                        onDeleteSavedPalette={onDeleteSavedPalette}
                      />
                      <div className={`pt-3.5 border-t ${borderClass}`}>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSetting('theme', isLight ? 'dark' : 'light')
                          }
                          className={`flex items-center justify-between w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-medium cursor-pointer ${borderClass} ${subtleBtnClass}`}
                        >
                          <span>Tema Latar Kanvas</span>
                          <span className="flex items-center gap-1.5">
                            {isLight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            {isLight ? 'Kertas Terang' : 'Malam Gelap'}
                          </span>
                        </button>
                      </div>
                    </>
                  )}

                  {mobileTab === 'fluid' && (
                    <div className="space-y-4">
                      {/* Symmetry Selector */}
                      <div>
                        <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                          Efek Simetri Cermin
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {SYMMETRY_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateSetting('symmetry', opt.id)}
                              className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                                settings.symmetry === opt.id
                                  ? activeBtnClass
                                  : `${borderClass} ${subtleBtnClass}`
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Paint Mode & Auto-Flow Toggles */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSetting('paintMode', !settings.paintMode)
                          }
                          className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                            settings.paintMode
                              ? activeBtnClass
                              : `${borderClass} ${subtleBtnClass}`
                          }`}
                        >
                          <Brush className="w-4 h-4" />
                          <span>Mode Lukis</span>
                        </button>

                        <button
                          type="button"
                          onClick={onToggleAutoFlow}
                          className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                            autoFlow
                              ? activeBtnClass
                              : `${borderClass} ${subtleBtnClass}`
                          }`}
                        >
                          <Waves className="w-4 h-4" />
                          <span>Mengalir</span>
                        </button>
                      </div>

                      {/* Physics Sliders */}
                      <div className={`pt-3.5 border-t ${borderClass} space-y-3.5`}>
                        <SliderRow
                          label="Ukuran Sapuan"
                          value={settings.size}
                          min={0.3}
                          max={3.0}
                          step={0.05}
                          isLight={isLight}
                          onChange={(v) => onUpdateSetting('size', v)}
                        />
                        <SliderRow
                          label="Kekuatan Dorongan"
                          value={settings.force}
                          min={0.1}
                          max={2.5}
                          step={0.05}
                          isLight={isLight}
                          onChange={(v) => onUpdateSetting('force', v)}
                        />
                        <SliderRow
                          label="Pusaran (Swirl)"
                          value={settings.swirl}
                          min={0}
                          max={35}
                          step={1}
                          decimals={0}
                          isLight={isLight}
                          onChange={(v) => onUpdateSetting('swirl', v)}
                        />
                        <SliderRow
                          label="Panjang Jejak"
                          value={settings.trail}
                          min={0.3}
                          max={5.0}
                          step={0.1}
                          isLight={isLight}
                          onChange={(v) => onUpdateSetting('trail', v)}
                        />
                        <SliderRow
                          label="Kilau Cahaya"
                          value={settings.glow}
                          min={0}
                          max={1}
                          step={0.05}
                          isLight={isLight}
                          onChange={(v) => onUpdateSetting('glow', v)}
                        />
                      </div>

                      {/* Quality & Reset */}
                      <div className={`pt-3.5 border-t ${borderClass} space-y-3`}>
                        <div>
                          <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                            Kualitas Simulasi
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {QUALITY_OPTIONS.map((q) => (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() => onUpdateSetting('quality', q.id)}
                                className={`min-h-[44px] rounded-xl border text-xs font-medium cursor-pointer ${
                                  settings.quality === q.id
                                    ? activeBtnClass
                                    : `${borderClass} ${subtleBtnClass}`
                                }`}
                              >
                                {q.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={onResetSettings}
                          className={`flex items-center justify-center gap-2 w-full min-h-[44px] rounded-xl border text-xs font-medium cursor-pointer ${borderClass} ${subtleBtnClass}`}
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Reset Setelan Fluida</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {mobileTab === 'wellness' && (
                    <div className="space-y-4">
                      {/* Soundscapes */}
                      <div>
                        <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                          Suara Alam & Meditasi
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {SOUND_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onChangeSoundMode(opt.id)}
                              className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium text-left cursor-pointer ${
                                soundMode === opt.id
                                  ? activeBtnClass
                                  : `${borderClass} ${subtleBtnClass}`
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        {soundMode !== 'off' && (
                          <div className="mt-3">
                            <SliderRow
                              label="Volume Suara"
                              value={soundVolume}
                              min={0.05}
                              max={1}
                              step={0.01}
                              isLight={isLight}
                              onChange={onChangeSoundVolume}
                            />
                          </div>
                        )}
                      </div>

                      {/* Calm Session Timer */}
                      <div className={`pt-3.5 border-t ${borderClass}`}>
                        <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                          Timer Sesi Tenang
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
                          {SESSION_DURATIONS.map((mins) => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => onChangeSessionDuration(mins)}
                              className={`min-h-[44px] rounded-xl border text-xs font-mono tabular-nums font-medium cursor-pointer ${
                                sessionDurationMinutes === mins
                                  ? activeBtnClass
                                  : `${borderClass} ${subtleBtnClass}`
                              }`}
                            >
                              {mins} mnt
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={onToggleSessionTimer}
                          className={`w-full min-h-[44px] rounded-xl text-xs font-semibold cursor-pointer ${
                            sessionRemainingSec !== null
                              ? isLight
                                ? 'bg-stone-200 text-stone-900'
                                : 'bg-white/10 text-white'
                              : isLight
                                ? 'bg-stone-900 text-white'
                                : 'bg-teal-500 text-slate-950'
                          }`}
                        >
                          {sessionRemainingSec !== null
                            ? 'Hentikan Timer Sesi'
                            : `Mulai Sesi ${sessionDurationMinutes} Menit`}
                        </button>
                      </div>

                      {/* Breathing Patterns */}
                      <div className={`pt-3.5 border-t ${borderClass}`}>
                        <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                          Panduan Pernapasan
                        </span>
                        <div className="space-y-1.5 mb-2.5">
                          {BREATHING_PATTERNS.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                onChangeBreathingPattern(p.id);
                                if (!breathingActive) onToggleBreathing();
                              }}
                              className={`flex flex-col items-start w-full min-h-[44px] px-3 py-2 rounded-xl border text-left cursor-pointer ${
                                breathingPatternId === p.id && breathingActive
                                  ? activeBtnClass
                                  : `${borderClass} ${subtleBtnClass}`
                              }`}
                            >
                              <span className="text-xs font-semibold">{p.name}</span>
                              <span className={`text-[11px] ${mutedTextClass}`}>
                                {p.description}
                              </span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={onToggleBreathing}
                          className={`w-full min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer ${borderClass} ${subtleBtnClass}`}
                        >
                          {breathingActive ? 'Matikan Panduan Napas' : 'Aktifkan Panduan Napas'}
                        </button>
                      </div>

                      {/* Haptics Toggle */}
                      <div className={`pt-3.5 border-t ${borderClass}`}>
                        <button
                          type="button"
                          onClick={onToggleHaptics}
                          className={`flex items-center justify-between w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            hapticsEnabled
                              ? activeBtnClass
                              : `${borderClass} ${subtleBtnClass}`
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Smartphone className="w-4 h-4" />
                            Getaran Haptik Sentuhan
                          </span>
                          <span>{hapticsEnabled ? 'Aktif' : 'Mati'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {mobileTab === 'actions' && (
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onTriggerBurst();
                          onSetMobileMenuOpen(false);
                        }}
                        className={`flex items-center gap-3 min-h-[48px] px-4 rounded-xl border text-xs font-semibold cursor-pointer ${borderClass} ${subtleBtnClass}`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Buat Percikan Warna di Tengah</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSaveSnapshot();
                          onSetMobileMenuOpen(false);
                        }}
                        className={`flex items-center gap-3 min-h-[48px] px-4 rounded-xl border text-xs font-semibold cursor-pointer ${borderClass} ${subtleBtnClass}`}
                      >
                        <Camera className="w-4 h-4" />
                        <span>Simpan Karya Sebagai PNG</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClearCanvas();
                          onSetMobileMenuOpen(false);
                        }}
                        className={`flex items-center gap-3 min-h-[48px] px-4 rounded-xl border text-xs font-semibold cursor-pointer ${borderClass} ${subtleBtnClass}`}
                      >
                        <Eraser className="w-4 h-4" />
                        <span>Bersihkan Kanvas</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.section>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  // ============================================================================
  // DESKTOP: Clean Floating Header + Compact Bottom Dock + Tabbed Side Drawer
  // ============================================================================
  if (zenMode) {
    return (
      <div className="fixed top-4 right-4 z-40" data-ui-control="true">
        <button
          type="button"
          onClick={onToggleZenMode}
          aria-label="Tampilkan kontrol"
          className={`flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border backdrop-blur-md text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${surfaceClass} opacity-65 hover:opacity-100`}
        >
          <Eye className="w-4 h-4" />
          <span>Tampilkan Kontrol</span>
        </button>
      </div>
    );
  }

  const nextSymmetry = (): SymmetryMode => {
    const order: SymmetryMode[] = ['off', 'mirror-x', 'quad', 'mandala'];
    const idx = order.indexOf(settings.symmetry);
    return order[(idx + 1) % order.length];
  };

  return (
    <>
      {/* Top Minimal Header */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-4 px-6 py-4">
        <div data-ui-control="true" className="pointer-events-auto flex items-center">
          <span
            className={`text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 select-none ${
              isLight ? 'text-stone-900' : 'text-white/95'
            }`}
          >
            Hening
          </span>
        </div>

        <div data-ui-control="true" className="pointer-events-auto flex items-center gap-2">
          {/* Soundscape Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setSoundMenuOpen((v) => !v);
                setBreathMenuOpen(false);
              }}
              className={`flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border backdrop-blur-md text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
                soundMode !== 'off' ? activeBtnClass : surfaceClass
              }`}
            >
              {soundMode === 'off' ? (
                <VolumeX className="w-4 h-4 shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                {SOUND_OPTIONS.find((s) => s.id === soundMode)?.label ?? 'Suara'}
              </span>
            </button>

            <AnimatePresence>
              {soundMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute right-0 mt-2 w-64 rounded-2xl border backdrop-blur-xl p-3 ${surfaceClass}`}
                >
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-xs font-semibold">Suara Latar</span>
                    <button
                      type="button"
                      onClick={() => setSoundMenuOpen(false)}
                      aria-label="Tutup menu suara"
                      className={`p-1 rounded-lg ${subtleBtnClass} cursor-pointer`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {SOUND_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => onChangeSoundMode(option.id)}
                        className={`flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                          soundMode === option.id ? activeBtnClass : subtleBtnClass
                        }`}
                      >
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                  {soundMode !== 'off' && (
                    <div className={`mt-3 pt-3 border-t ${borderClass} px-1`}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className={mutedTextClass}>Volume</span>
                        <span className="font-mono tabular-nums">
                          {Math.round(soundVolume * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.05}
                        max={1}
                        step={0.01}
                        value={soundVolume}
                        onChange={(e) => onChangeSoundVolume(parseFloat(e.target.value))}
                        aria-label="Volume suara latar"
                        className={`calm-slider w-full ${
                          isLight
                            ? 'bg-stone-300 text-stone-900'
                            : 'bg-white/15 text-teal-300'
                        }`}
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Breathing & Session Timer Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setBreathMenuOpen((v) => !v);
                setSoundMenuOpen(false);
              }}
              className={`flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border backdrop-blur-md text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
                breathingActive || sessionRemainingSec !== null
                  ? activeBtnClass
                  : surfaceClass
              }`}
            >
              {sessionRemainingSec !== null ? (
                <Timer className="w-4 h-4 shrink-0" />
              ) : (
                <Wind className="w-4 h-4 shrink-0" />
              )}
              <span>Napas & Sesi</span>
            </button>

            <AnimatePresence>
              {breathMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute right-0 mt-2 w-76 rounded-2xl border backdrop-blur-xl p-3.5 space-y-3 ${surfaceClass}`}
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-semibold">Napas & Timer Sesi</span>
                    <button
                      type="button"
                      onClick={() => setBreathMenuOpen(false)}
                      aria-label="Tutup menu napas"
                      className={`p-1 rounded-lg ${subtleBtnClass} cursor-pointer`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Session Timer */}
                  <div className={`p-2.5 rounded-xl border ${borderClass}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium">Timer Sesi Tenang</span>
                      <span className={`font-mono tabular-nums ${mutedTextClass}`}>
                        {sessionDurationMinutes} mnt
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 mb-2">
                      {SESSION_DURATIONS.map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => onChangeSessionDuration(mins)}
                          className={`py-1.5 rounded-lg text-xs font-mono tabular-nums font-medium cursor-pointer ${
                            sessionDurationMinutes === mins
                              ? activeBtnClass
                              : subtleBtnClass
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={onToggleSessionTimer}
                      className={`w-full min-h-[36px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        sessionRemainingSec !== null
                          ? isLight
                            ? 'bg-stone-200 text-stone-900'
                            : 'bg-white/10 text-white'
                          : isLight
                            ? 'bg-stone-900 text-white'
                            : 'bg-teal-500 text-slate-950'
                      }`}
                    >
                      {sessionRemainingSec !== null
                        ? 'Hentikan Timer'
                        : `Mulai Sesi ${sessionDurationMinutes} Menit`}
                    </button>
                  </div>

                  {/* Breathing Patterns */}
                  <div className="space-y-1">
                    {BREATHING_PATTERNS.map((pattern) => {
                      const selected = breathingPatternId === pattern.id;
                      return (
                        <button
                          key={pattern.id}
                          type="button"
                          onClick={() => {
                            onChangeBreathingPattern(pattern.id);
                            if (!breathingActive) onToggleBreathing();
                          }}
                          className={`flex flex-col items-start w-full px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            selected && breathingActive ? activeBtnClass : subtleBtnClass
                          }`}
                        >
                          <span className="text-xs font-semibold">{pattern.name}</span>
                          <span className={`text-[11px] mt-0.5 ${mutedTextClass}`}>
                            {pattern.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleBreathing();
                      setBreathMenuOpen(false);
                    }}
                    className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${borderClass} ${subtleBtnClass}`}
                  >
                    {breathingActive ? 'Hentikan Panduan Napas' : 'Mulai Panduan Napas'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Zen Focus Mode */}
          <button
            type="button"
            onClick={onToggleZenMode}
            title="Sembunyikan seluruh kontrol (Pintasan: Z)"
            className={`flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border backdrop-blur-md text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${surfaceClass}`}
          >
            <EyeOff className="w-4 h-4 shrink-0" />
            <span>Mode Fokus</span>
          </button>
        </div>
      </header>

      {/* Desktop Tabbed Side Customizer Drawer */}
      <AnimatePresence>
        {desktopDrawerTab && (
          <motion.aside
            data-ui-control="true"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-20 right-6 z-30 w-96 max-h-[68dvh] overflow-y-auto rounded-2xl border backdrop-blur-xl p-4 ${surfaceClass}`}
          >
            <div className={`flex items-center justify-between pb-3 mb-3 border-b ${borderClass}`}>
              <div
                className={`flex items-center gap-1 p-1 rounded-xl ${
                  isLight ? 'bg-stone-900/5' : 'bg-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDesktopDrawerTab('colors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    desktopDrawerTab === 'colors' ? activeBtnClass : subtleBtnClass
                  }`}
                >
                  Warna & Favorit
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopDrawerTab('physics')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    desktopDrawerTab === 'physics' ? activeBtnClass : subtleBtnClass
                  }`}
                >
                  Fisika & Efek
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onResetSettings}
                  title="Kembalikan ke setelan awal"
                  aria-label="Reset setelan fluida"
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${subtleBtnClass}`}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopDrawerTab(null)}
                  aria-label="Tutup panel"
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${subtleBtnClass}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {desktopDrawerTab === 'colors' ? (
              <ColorPaletteEditor
                settings={settings}
                activePresetId={activePresetId}
                savedPalettes={savedPalettes}
                isLight={isLight}
                onSelectPreset={onSelectPreset}
                onUpdateColor={onUpdateColor}
                onToggleRainbow={() => onUpdateSetting('rainbow', !settings.rainbow)}
                onSaveCustomPalette={onSaveCustomPalette}
                onSelectSavedPalette={onSelectSavedPalette}
                onDeleteSavedPalette={onDeleteSavedPalette}
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                    Efek Simetri Cermin
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SYMMETRY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSetting('symmetry', opt.id)}
                        className={`py-2 px-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          settings.symmetry === opt.id
                            ? activeBtnClass
                            : `${borderClass} ${subtleBtnClass}`
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <SliderRow
                    label="Ukuran Sapuan"
                    value={settings.size}
                    min={0.3}
                    max={3.0}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('size', v)}
                  />
                  <SliderRow
                    label="Kekuatan Dorongan"
                    value={settings.force}
                    min={0.1}
                    max={2.5}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('force', v)}
                  />
                  <SliderRow
                    label="Pusaran (Swirl)"
                    value={settings.swirl}
                    min={0}
                    max={35}
                    step={1}
                    decimals={0}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('swirl', v)}
                  />
                  <SliderRow
                    label="Panjang Jejak"
                    value={settings.trail}
                    min={0.3}
                    max={5.0}
                    step={0.1}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('trail', v)}
                  />
                  <SliderRow
                    label="Aliran Lanjut"
                    value={settings.momentum}
                    min={0.2}
                    max={2.5}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('momentum', v)}
                  />
                  <SliderRow
                    label="Intensitas Warna"
                    value={settings.intensity}
                    min={0.2}
                    max={2.0}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('intensity', v)}
                  />
                  <SliderRow
                    label="Kedalaman Bayangan"
                    value={settings.shading}
                    min={0}
                    max={1}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('shading', v)}
                  />
                  <SliderRow
                    label="Kilau Cahaya"
                    value={settings.glow}
                    min={0}
                    max={1}
                    step={0.05}
                    isLight={isLight}
                    onChange={(v) => onUpdateSetting('glow', v)}
                  />
                </div>

                <div className={`pt-3 border-t ${borderClass}`}>
                  <span className={`block text-xs font-medium mb-2 ${mutedTextClass}`}>
                    Kualitas Simulasi
                  </span>
                  <div
                    className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${
                      isLight ? 'bg-stone-900/5' : 'bg-white/5'
                    }`}
                  >
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onUpdateSetting('quality', q.id)}
                        className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          settings.quality === q.id ? activeBtnClass : subtleBtnClass
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`pt-3 border-t ${borderClass} grid grid-cols-2 gap-2`}>
                  <button
                    type="button"
                    onClick={() => onUpdateSetting('paintMode', !settings.paintMode)}
                    className={`flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      settings.paintMode ? activeBtnClass : `${borderClass} ${subtleBtnClass}`
                    }`}
                  >
                    <Brush className="w-3.5 h-3.5" />
                    <span>Mode Lukis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSetting('clickSplash', !settings.clickSplash)}
                    className={`flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      settings.clickSplash
                        ? activeBtnClass
                        : `${borderClass} ${subtleBtnClass}`
                    }`}
                  >
                    <Waves className="w-3.5 h-3.5" />
                    <span>Percikan Klik</span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Compact Desktop Dock */}
      <nav
        aria-label="Kontrol kanvas fluida"
        className="pointer-events-none fixed bottom-4 inset-x-0 z-30 flex justify-center px-6"
      >
        <div
          data-ui-control="true"
          className={`pointer-events-auto flex items-center gap-1.5 px-2.5 py-2 rounded-2xl border backdrop-blur-xl max-w-full overflow-x-auto ${surfaceClass}`}
        >
          {/* Preset Swatches */}
          <div className="flex items-center gap-1 pr-2 border-r border-current/10 shrink-0">
            {MOOD_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  title={`${preset.name} — ${preset.subtitle}`}
                  className={`flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
                    active ? activeBtnClass : subtleBtnClass
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 ring-1 ring-white/25"
                    style={{
                      background: `linear-gradient(135deg, ${preset.swatch[0]}, ${preset.swatch[1]})`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="hidden xl:inline">{preset.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setDesktopDrawerTab((t) => (t === 'colors' ? null : 'colors'))
            }
            title="Pilih 3 warna kustom & palet favorit"
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              desktopDrawerTab === 'colors' ? activeBtnClass : subtleBtnClass
            }`}
          >
            <Palette className="w-4 h-4 shrink-0" />
            <span>Warna</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSetting('symmetry', nextSymmetry())}
            title="Ubah mode simetri cermin"
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              settings.symmetry !== 'off' ? activeBtnClass : subtleBtnClass
            }`}
          >
            <Grid2X2 className="w-4 h-4 shrink-0" />
            <span>
              {SYMMETRY_OPTIONS.find((s) => s.id === settings.symmetry)?.label ??
                'Simetri'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSetting('paintMode', !settings.paintMode)}
            title="Mode lukis lembut agar warna bertahan lama"
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              settings.paintMode ? activeBtnClass : subtleBtnClass
            }`}
          >
            <Brush className="w-4 h-4 shrink-0" />
            <span>Lukis</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoFlow}
            title="Aliran warna otomatis"
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              autoFlow ? activeBtnClass : subtleBtnClass
            }`}
          >
            <Waves className="w-4 h-4 shrink-0" />
            <span>Mengalir</span>
          </button>

          <button
            type="button"
            onClick={onTriggerBurst}
            title="Buat percikan warna (Spasi)"
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${subtleBtnClass}`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Percik</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSetting('theme', isLight ? 'dark' : 'light')}
            title={isLight ? 'Ubah ke latar gelap' : 'Ubah ke latar terang'}
            aria-label={isLight ? 'Ubah ke latar gelap' : 'Ubah ke latar terang'}
            className={`flex items-center justify-center min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${subtleBtnClass}`}
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onSaveSnapshot}
            title="Simpan gambar kanvas (PNG)"
            aria-label="Simpan gambar kanvas"
            className={`flex items-center justify-center min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${subtleBtnClass}`}
          >
            <Camera className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClearCanvas}
            title="Bersihkan kanvas (C)"
            aria-label="Bersihkan kanvas"
            className={`flex items-center justify-center min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${subtleBtnClass}`}
          >
            <Eraser className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setDesktopDrawerTab((t) => (t === 'physics' ? null : 'physics'))
            }
            aria-expanded={desktopDrawerTab === 'physics'}
            className={`flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              desktopDrawerTab === 'physics' ? activeBtnClass : subtleBtnClass
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Atur</span>
          </button>
        </div>
      </nav>
    </>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  isLight: boolean;
  onChange: (value: number) => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  decimals = 2,
  isLight,
  onChange,
}: SliderRowProps) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className={isLight ? 'text-stone-700' : 'text-slate-300'}>{label}</span>
        <span
          className={`font-mono tabular-nums ${
            isLight ? 'text-stone-600' : 'text-slate-400'
          }`}
        >
          {value.toFixed(decimals)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`calm-slider w-full ${
          isLight ? 'bg-stone-300 text-stone-900' : 'bg-white/15 text-teal-300'
        }`}
      />
    </div>
  );
}
