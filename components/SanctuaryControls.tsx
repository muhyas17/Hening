'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brush,
  Camera,
  Eraser,
  Eye,
  EyeOff,
  Grid2X2,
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
  type ColorMode,
  type FluidSettings,
  type SessionDurationMinutes,
} from '@/lib/fluid-presets';
import type { SoundscapeMode } from '@/lib/ambient-audio';
import type { SavedPalette } from '@/lib/storage';
import type { SplashQuality, SymmetryMode } from '@/components/SplashCursor';
import ColorPaletteEditor from '@/components/ColorPaletteEditor';
import Dock, { type DockItemData } from '@/components/Dock';
import HeningLogo from '@/components/HeningLogo';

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
  onChangeColorMode: (mode: ColorMode) => void;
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
  onChangeColorMode,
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

  // Close desktop header popovers when clicking anywhere outside them (e.g. canvas or dock)
  useEffect(() => {
    if (!soundMenuOpen && !breathMenuOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-popover-root]')) {
        return;
      }
      setSoundMenuOpen(false);
      setBreathMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [soundMenuOpen, breathMenuOpen]);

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
  // MOBILE: Compact Safe-Area Floating Dock + Responsive Bottom Sheet
  // ============================================================================
  if (isMobile) {
    if (zenMode) {
      return (
        <div
          className="fixed right-4 z-40"
          style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
          data-ui-control="true"
        >
          <button
            type="button"
            onClick={onToggleZenMode}
            aria-label="Tampilkan Dock"
            className={`flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-md transition-opacity duration-200 cursor-pointer ${surfaceClass} opacity-65 active:opacity-100`}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      );
    }

    const openMobileTab = (tab: 'colors' | 'fluid' | 'wellness' | 'actions') => {
      setMobileTab(tab);
      onSetMobileMenuOpen(true);
    };

    const mobileDockItems: DockItemData[] = [
      {
        icon: <Palette className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Warna & Preset',
        active: mobileMenuOpen && mobileTab === 'colors',
        onClick: () => openMobileTab('colors'),
      },
      {
        icon: <SlidersHorizontal className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Fluida & Simetri',
        active:
          (mobileMenuOpen && mobileTab === 'fluid') ||
          settings.symmetry !== 'off' ||
          settings.paintMode ||
          autoFlow,
        onClick: () => openMobileTab('fluid'),
      },
      {
        icon: <Wind className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Napas & Suara',
        active:
          (mobileMenuOpen && mobileTab === 'wellness') ||
          breathingActive ||
          soundMode !== 'off' ||
          sessionRemainingSec !== null,
        onClick: () => openMobileTab('wellness'),
      },
      {
        icon: <Camera className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Simpan Gambar PNG',
        onClick: onSaveSnapshot,
      },
      {
        icon: <Eraser className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Bersihkan Kanvas',
        onClick: onClearCanvas,
      },
      {
        icon: <EyeOff className="w-[1em] h-[1em]" strokeWidth={1.85} />,
        label: 'Mode Fokus',
        onClick: onToggleZenMode,
      },
    ];

    return (
      <>
        {!mobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none fixed left-4 z-20 opacity-75"
              style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
            >
              <HeningLogo isLight={isLight} size="sm" showWordmark={false} />
            </div>

            <div className="pointer-events-none fixed inset-0 z-30">
              <Dock
                items={mobileDockItems}
                position="bottom"
                theme={isLight ? 'light' : 'dark'}
                baseItemSize={44}
                magnification={48}
                distance={140}
                panelHeight={56}
                gap={6}
                roundness={0.5}
                autoHide={false}
                showLabels={false}
                accentColor={isLight ? '#0f766e' : '#0d9488'}
                badgeColor="#0d9488"
              />
            </div>
          </>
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
                className={`fixed bottom-0 inset-x-0 z-40 mx-auto w-full max-w-lg rounded-t-3xl border-t sm:border-x backdrop-blur-xl max-h-[70dvh] flex flex-col overflow-hidden ${surfaceClass}`}
              >
                {/* Grab Handle & Header */}
                <div className="pt-2.5 pb-3 px-4 sm:px-5 border-b border-current/10 shrink-0">
                  <div
                    className={`w-10 h-1.5 rounded-full mx-auto mb-3 ${
                      isLight ? 'bg-stone-300' : 'bg-white/20'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <HeningLogo isLight={isLight} size="sm" />
                    <button
                      type="button"
                      onClick={() => onSetMobileMenuOpen(false)}
                      className={`flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${subtleBtnClass}`}
                    >
                      <span>Tutup</span>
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
                        className={`min-h-[40px] px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                          mobileTab === tab.id ? activeBtnClass : subtleBtnClass
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain calm-scroll px-4 sm:px-5 pt-4 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))] space-y-5">
                  {mobileTab === 'colors' && (
                    <>
                      <ColorPaletteEditor
                        settings={settings}
                        activePresetId={activePresetId}
                        savedPalettes={savedPalettes}
                        isLight={isLight}
                        onSelectPreset={onSelectPreset}
                        onUpdateColor={onUpdateColor}
                        onChangeColorMode={onChangeColorMode}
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
                          className={`flex items-center justify-between gap-2 w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            hapticsEnabled
                              ? activeBtnClass
                              : `${borderClass} ${subtleBtnClass}`
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0 text-left">
                            <Smartphone className="w-4 h-4 shrink-0" />
                            <span className="truncate">Getaran Haptik Sentuhan</span>
                          </span>
                          <span className="shrink-0">
                            {hapticsEnabled ? 'Aktif' : 'Mati'}
                          </span>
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

  const symmetryBadge =
    settings.symmetry === 'mirror-x'
      ? '2×'
      : settings.symmetry === 'quad'
        ? '4×'
        : settings.symmetry === 'mandala'
          ? '8×'
          : false;

  const dockItems: DockItemData[] = [
    {
      icon: <Palette className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Warna & Preset',
      active: desktopDrawerTab === 'colors',
      onClick: () =>
        setDesktopDrawerTab((t) => (t === 'colors' ? null : 'colors')),
      menu: [
        ...MOOD_PRESETS.map((preset) => ({
          label: preset.name,
          checked: activePresetId === preset.id,
          icon: (
            <span
              className="w-2.5 h-2.5 rounded-full inline-block ring-1 ring-white/25"
              style={{
                background: `linear-gradient(135deg, ${preset.swatch[0]}, ${preset.swatch[1]})`,
              }}
            />
          ),
          onClick: () => onSelectPreset(preset.id),
        })),
        ...(savedPalettes.length > 0
          ? [
              { separator: true as const },
              {
                label: 'Favorit Tersimpan',
                items: savedPalettes.map((fav) => ({
                  label: fav.name,
                  checked: activePresetId === fav.id,
                  onClick: () => onSelectSavedPalette(fav),
                })),
              },
            ]
          : []),
        { separator: true },
        {
          label: '1 Warna Utama',
          checked: settings.colorMode === 'single',
          onClick: () => onChangeColorMode('single'),
        },
        {
          label: '3 Warna Campur',
          checked: settings.colorMode === 'multi',
          onClick: () => onChangeColorMode('multi'),
        },
        {
          label: 'Warna Pelangi',
          checked: settings.colorMode === 'rainbow',
          onClick: () => onChangeColorMode('rainbow'),
        },
        { separator: true },
        {
          label: 'Buka Pemilih Warna...',
          onClick: () => setDesktopDrawerTab('colors'),
        },
      ],
    },
    {
      icon: <Grid2X2 className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label:
        settings.symmetry === 'off'
          ? 'Simetri Cermin'
          : `Simetri (${SYMMETRY_OPTIONS.find((s) => s.id === settings.symmetry)?.label})`,
      active: settings.symmetry !== 'off',
      badge: symmetryBadge,
      onClick: () => onUpdateSetting('symmetry', nextSymmetry()),
      menu: SYMMETRY_OPTIONS.map((opt) => ({
        label: opt.label,
        checked: settings.symmetry === opt.id,
        onClick: () => onUpdateSetting('symmetry', opt.id),
      })),
    },
    {
      icon: <Brush className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Mode Lukis',
      active: settings.paintMode,
      onClick: () => onUpdateSetting('paintMode', !settings.paintMode),
    },
    {
      icon: <Waves className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Aliran Otomatis',
      active: autoFlow,
      onClick: onToggleAutoFlow,
    },
    {
      icon: <Sparkles className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Percikan Warna',
      onClick: onTriggerBurst,
    },
    { separator: true },
    {
      icon: isLight ? (
        <Moon className="w-[1em] h-[1em]" strokeWidth={1.85} />
      ) : (
        <Sun className="w-[1em] h-[1em]" strokeWidth={1.85} />
      ),
      label: isLight ? 'Latar Malam Gelap' : 'Latar Kertas Terang',
      onClick: () => onUpdateSetting('theme', isLight ? 'dark' : 'light'),
    },
    {
      icon: <Camera className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Simpan Gambar PNG (Ctrl+S)',
      onClick: onSaveSnapshot,
    },
    {
      icon: <Eraser className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Bersihkan Kanvas',
      onClick: onClearCanvas,
    },
    {
      icon: <SlidersHorizontal className="w-[1em] h-[1em]" strokeWidth={1.85} />,
      label: 'Atur Fluida',
      active: desktopDrawerTab === 'physics',
      onClick: () =>
        setDesktopDrawerTab((t) => (t === 'physics' ? null : 'physics')),
      menu: [
        {
          label: 'Kualitas Simulasi',
          items: QUALITY_OPTIONS.map((q) => ({
            label: q.label,
            checked: settings.quality === q.id,
            onClick: () => onUpdateSetting('quality', q.id),
          })),
        },
        {
          label: 'Percikan Klik',
          checked: settings.clickSplash,
          onClick: () => onUpdateSetting('clickSplash', !settings.clickSplash),
        },
        { separator: true },
        {
          label: 'Simpan Gambar PNG',
          shortcut: 'Ctrl+S',
          onClick: onSaveSnapshot,
        },
        {
          label: 'Reset Setelan Fluida',
          onClick: onResetSettings,
        },
        {
          label: 'Mode Fokus',
          shortcut: 'Z',
          onClick: onToggleZenMode,
        },
      ],
    },
  ];

  return (
    <>
      {/* Top Minimal Header */}
      <header className="pointer-events-none fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-4 px-6 py-4">
        <div data-ui-control="true" className="pointer-events-auto flex items-center">
          <HeningLogo isLight={isLight} size="md" />
        </div>

        <div data-ui-control="true" className="pointer-events-auto flex items-center gap-2">
          {/* Soundscape Popover */}
          <div className="relative" data-popover-root="true">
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
                  className={`absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto calm-scroll rounded-2xl border backdrop-blur-xl p-3 ${surfaceClass}`}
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
          <div className="relative" data-popover-root="true">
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
                  className={`absolute right-0 mt-2 w-76 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto calm-scroll rounded-2xl border backdrop-blur-xl p-3.5 space-y-3 ${surfaceClass}`}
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
            className={`fixed bottom-24 right-6 z-30 w-96 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-11.5rem)] flex flex-col overflow-hidden rounded-2xl border backdrop-blur-xl ${surfaceClass}`}
          >
            <div className={`flex items-center justify-between px-4 pt-4 pb-3 border-b shrink-0 ${borderClass}`}>
              <div
                className={`flex items-center gap-1 p-1 rounded-xl ${
                  isLight ? 'bg-stone-900/5' : 'bg-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDesktopDrawerTab('colors')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    desktopDrawerTab === 'colors' ? activeBtnClass : subtleBtnClass
                  }`}
                >
                  Warna & Favorit
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopDrawerTab('physics')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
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

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden calm-scroll p-4">
              {desktopDrawerTab === 'colors' ? (
                <ColorPaletteEditor
                  settings={settings}
                  activePresetId={activePresetId}
                  savedPalettes={savedPalettes}
                  isLight={isLight}
                  onSelectPreset={onSelectPreset}
                  onUpdateColor={onUpdateColor}
                  onChangeColorMode={onChangeColorMode}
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
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Desktop macOS-Style Spring Dock */}
      <div className="pointer-events-none fixed inset-0 z-30">
        <Dock
          items={dockItems}
          position="bottom"
          theme={isLight ? 'light' : 'dark'}
          baseItemSize={48}
          magnification={66}
          distance={190}
          panelHeight={64}
          gap={8}
          roundness={0.52}
          autoHide={false}
          accentColor={isLight ? '#0f766e' : '#0d9488'}
          badgeColor="#0d9488"
        />
      </div>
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
