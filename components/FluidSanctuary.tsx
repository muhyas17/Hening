'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SplashCursor, { type SplashCursorHandle } from '@/components/SplashCursor';
import BreathingGuide from '@/components/BreathingGuide';
import HeningLogo from '@/components/HeningLogo';
import SanctuaryControls from '@/components/SanctuaryControls';
import {
  MOOD_PRESETS,
  type BreathingPattern,
  type ColorMode,
  type FluidSettings,
  type SessionDurationMinutes,
} from '@/lib/fluid-presets';
import { ambientAudio, type SoundscapeMode } from '@/lib/ambient-audio';
import { triggerHaptic } from '@/lib/haptics';
import {
  getSanctuaryServerSnapshot,
  getSanctuarySnapshot,
  subscribeSanctuaryStorage,
  updatePersistedSanctuaryState,
  type SavedPalette,
} from '@/lib/storage';
import { useIsMobile } from '@/hooks/use-mobile';

const DARK_BG = '#07090E';
const LIGHT_BG = '#F4F2ED';

export default function FluidSanctuary() {
  const splashRef = useRef<SplashCursorHandle | null>(null);
  const isMobile = useIsMobile();

  const persisted = useSyncExternalStore(
    subscribeSanctuaryStorage,
    getSanctuarySnapshot,
    getSanctuaryServerSnapshot
  );

  const [autoFlow, setAutoFlow] = useState(false);
  const [breathingActive, setBreathingActive] = useState(false);
  const [sessionRemainingSec, setSessionRemainingSec] = useState<number | null>(
    null
  );
  const [zenMode, setZenMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const audioSyncedRef = useRef(false);

  const {
    activePresetId,
    settings,
    savedPalettes,
    soundMode,
    soundVolume,
    hapticsEnabled,
    breathingPatternId,
    sessionDurationMinutes,
  } = persisted;

  const isLight = settings.theme === 'light';
  const backgroundColor = isLight ? LIGHT_BG : DARK_BG;

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Sync volume immediately
  useEffect(() => {
    ambientAudio.setVolume(soundVolume);
  }, [soundVolume]);

  // Calm Session Timer interval
  useEffect(() => {
    if (sessionRemainingSec === null) return;

    const interval = window.setInterval(() => {
      setSessionRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          ambientAudio.playBowlChime();
          triggerHaptic('complete', hapticsEnabled);
          showToast('Sesi tenang selesai');
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [sessionRemainingSec, hapticsEnabled, showToast]);

  const handleSelectPreset = useCallback((presetId: string) => {
    const preset = MOOD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      activePresetId: preset.id,
      settings: {
        ...preset.settings,
        paintMode: prev.settings.paintMode,
        symmetry: prev.settings.symmetry,
        quality: prev.settings.quality,
      },
    }));
    splashRef.current?.triggerBurst(0.5, 0.52);
  }, []);

  const handleUpdateSetting = useCallback(
    <K extends keyof FluidSettings>(key: K, value: FluidSettings[K]) => {
      updatePersistedSanctuaryState((prev) => ({
        ...prev,
        settings: { ...prev.settings, [key]: value },
      }));
    },
    []
  );

  const handleUpdateColor = useCallback((index: 0 | 1 | 2, hex: string) => {
    updatePersistedSanctuaryState((prev) => {
      const nextColors: [string, string, string] = [...prev.settings.colors] as [
        string,
        string,
        string,
      ];
      nextColors[index] = hex;
      const nextMode: ColorMode =
        prev.settings.colorMode === 'single' ? 'single' : 'multi';
      return {
        ...prev,
        activePresetId: 'custom',
        settings: {
          ...prev.settings,
          colorMode: nextMode,
          rainbow: false,
          colors: nextColors,
        },
      };
    });
  }, []);

  const handleChangeColorMode = useCallback((mode: ColorMode) => {
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      activePresetId: 'custom',
      settings: {
        ...prev.settings,
        colorMode: mode,
        rainbow: mode === 'rainbow',
      },
    }));
  }, []);

  const handleSaveCustomPalette = useCallback((name: string) => {
    const newId = `fav-${Date.now()}`;
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      activePresetId: newId,
      savedPalettes: [
        {
          id: newId,
          name,
          colors: [...prev.settings.colors] as [string, string, string],
          colorMode: prev.settings.colorMode,
          theme: prev.settings.theme,
        },
        ...prev.savedPalettes,
      ].slice(0, 12),
    }));
  }, []);

  const handleSelectSavedPalette = useCallback((palette: SavedPalette) => {
    const restoredMode: ColorMode = palette.colorMode ?? 'multi';
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      activePresetId: palette.id,
      settings: {
        ...prev.settings,
        colorMode: restoredMode,
        rainbow: restoredMode === 'rainbow',
        colors: [...palette.colors] as [string, string, string],
        theme: palette.theme,
      },
    }));
    splashRef.current?.triggerBurst(0.5, 0.52);
  }, []);

  const handleDeleteSavedPalette = useCallback((id: string) => {
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      savedPalettes: prev.savedPalettes.filter((p) => p.id !== id),
    }));
  }, []);

  const handleResetSettings = useCallback(() => {
    const preset =
      MOOD_PRESETS.find((p) => p.id === activePresetId) ?? MOOD_PRESETS[0];
    updatePersistedSanctuaryState((prev) => ({
      ...prev,
      settings: { ...preset.settings },
    }));
    showToast('Setelan fluida dikembalikan ke awal');
  }, [activePresetId, showToast]);

  const handleToggleAutoFlow = useCallback(() => {
    setAutoFlow((prev) => !prev);
    setHasInteracted(true);
  }, []);

  const handleTriggerBurst = useCallback(() => {
    const rx = 0.35 + Math.random() * 0.3;
    const ry = 0.38 + Math.random() * 0.24;
    splashRef.current?.triggerBurst(rx, ry);
    ambientAudio.playRippleChime();
    triggerHaptic('splash', hapticsEnabled);
    setHasInteracted(true);
  }, [hapticsEnabled]);

  const handleClearCanvas = useCallback(() => {
    splashRef.current?.clear();
  }, []);

  const handleSaveSnapshot = useCallback(() => {
    const dataUrl = splashRef.current?.capturePng(backgroundColor);
    if (!dataUrl) {
      showToast('Kanvas masih kosong untuk disimpan');
      return;
    }
    const link = document.createElement('a');
    link.download = `hening-fluida-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    showToast('Screenshot kanvas tersimpan');
  }, [backgroundColor, showToast]);

  const handleChangeSoundMode = useCallback((mode: SoundscapeMode) => {
    audioSyncedRef.current = true;
    updatePersistedSanctuaryState((prev) => ({ ...prev, soundMode: mode }));
    ambientAudio.setMode(mode);
  }, []);

  const handleChangeSoundVolume = useCallback((vol: number) => {
    updatePersistedSanctuaryState((prev) => ({ ...prev, soundVolume: vol }));
    ambientAudio.setVolume(vol);
  }, []);

  const handleToggleHaptics = useCallback(() => {
    updatePersistedSanctuaryState((prev) => {
      const next = !prev.hapticsEnabled;
      if (next) triggerHaptic('splash', true);
      return { ...prev, hapticsEnabled: next };
    });
  }, []);

  const handleChangeBreathingPattern = useCallback(
    (id: BreathingPattern['id']) => {
      updatePersistedSanctuaryState((prev) => ({
        ...prev,
        breathingPatternId: id,
      }));
    },
    []
  );

  const handleChangeSessionDuration = useCallback(
    (mins: SessionDurationMinutes) => {
      updatePersistedSanctuaryState((prev) => ({
        ...prev,
        sessionDurationMinutes: mins,
      }));
      if (sessionRemainingSec !== null) {
        setSessionRemainingSec(mins * 60);
      }
    },
    [sessionRemainingSec]
  );

  const handleToggleSessionTimer = useCallback(() => {
    setSessionRemainingSec((prev) => {
      if (prev !== null) {
        return null;
      }
      setBreathingActive(true);
      return sessionDurationMinutes * 60;
    });
  }, [sessionDurationMinutes]);

  const handleBreathingPulse = useCallback(() => {
    splashRef.current?.triggerBurst(0.5, 0.5);
    triggerHaptic('breath', hapticsEnabled);
  }, [hapticsEnabled]);

  const handleSplash = useCallback(() => {
    ambientAudio.playRippleChime();
    triggerHaptic('splash', hapticsEnabled);
  }, [hapticsEnabled]);

  const handleUserInteract = useCallback(() => {
    setHasInteracted(true);
    if (!audioSyncedRef.current && soundMode !== 'off') {
      audioSyncedRef.current = true;
      ambientAudio.setMode(soundMode);
    }
  }, [soundMode]);

  const handleDoubleTap = useCallback(() => {
    if (!isMobile) {
      setZenMode((prev) => !prev);
    }
  }, [isMobile]);

  const handleUnsupported = useCallback(() => {
    setWebglSupported(false);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+S (screenshot), Space (burst), C (clear), Z (zen mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveSnapshot();
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTriggerBurst();
      } else if (e.key === 'c' || e.key === 'C') {
        handleClearCanvas();
      } else if (e.key === 'z' || e.key === 'Z') {
        setZenMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClearCanvas, handleSaveSnapshot, handleTriggerBurst]);

  return (
    <main
      className="relative h-dvh w-screen overflow-hidden transition-colors duration-500 select-none"
      style={{ backgroundColor }}
    >
      {/* Subtle atmospheric radial glow behind the fluid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 45%, rgba(214, 211, 209, 0.35), transparent 70%)'
            : 'radial-gradient(circle at 50% 45%, rgba(45, 212, 191, 0.06), rgba(79, 140, 255, 0.03) 45%, transparent 72%)',
        }}
      />

      {/* WebGL2 Fluid Canvas */}
      {webglSupported ? (
        <SplashCursor
          ref={splashRef}
          colors={
            settings.colorMode === 'single' ? [settings.colors[0]] : settings.colors
          }
          rainbow={settings.colorMode === 'rainbow'}
          colorSpeed={settings.colorSpeed}
          intensity={settings.intensity}
          size={settings.size}
          force={settings.force}
          swirl={settings.swirl}
          trail={settings.trail}
          momentum={settings.momentum}
          shading={settings.shading}
          glow={settings.glow}
          quality={settings.quality}
          clickSplash={settings.clickSplash}
          theme={settings.theme}
          intro={true}
          contained={true}
          zIndex={10}
          autoFlow={autoFlow}
          paintMode={settings.paintMode}
          symmetry={settings.symmetry}
          onUserInteract={handleUserInteract}
          onSplash={handleSplash}
          onDoubleTap={handleDoubleTap}
          onUnsupported={handleUnsupported}
        />
      ) : (
        <div className="absolute inset-0 z-10 flex items-center justify-center px-6 text-center">
          <div className="max-w-md">
            <h1
              className={`text-xl font-semibold ${
                isLight ? 'text-stone-900' : 'text-white'
              }`}
            >
              Simulasi WebGL2 tidak tersedia di peramban ini
            </h1>
            <p
              className={`mt-2 text-sm ${
                isLight ? 'text-stone-600' : 'text-slate-400'
              }`}
            >
              Kamu masih dapat menggunakan panduan pernapasan dan suara latar untuk beristirahat sejenak.
            </p>
          </div>
        </div>
      )}

      {/* Initial Center Prompt — fades out naturally after first touch/move */}
      <AnimatePresence>
        {!hasInteracted && !breathingActive && webglSupported && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-15 flex flex-col items-center justify-center px-6 text-center"
          >
            <HeningLogo
              isLight={isLight}
              size="lg"
              showWordmark={false}
              className="mb-3 opacity-80"
            />
            <h1
              className={`text-lg sm:text-xl font-medium tracking-wide ${
                isLight ? 'text-stone-800/75' : 'text-white/75'
              }`}
            >
              {isMobile
                ? 'Sentuh & geser jari untuk melukis warna'
                : 'Gerakkan kursor atau sentuh layar'}
            </h1>
            <p
              className={`mt-1.5 text-xs sm:text-sm ${
                isLight ? 'text-stone-600/75' : 'text-slate-400/80'
              }`}
            >
              {isMobile
                ? 'Ketuk untuk percikan warna · Atur lewat dock di bawah'
                : 'Klik untuk percikan warna · Ctrl+S simpan gambar · Ketuk 2× layar penuh'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Guided Breathing Ring & Calm Session Timer */}
      <BreathingGuide
        key={`${breathingPatternId}-${breathingActive ? 'on' : 'off'}`}
        active={breathingActive}
        patternId={breathingPatternId}
        theme={settings.theme}
        sessionRemainingSec={sessionRemainingSec}
        onPulse={handleBreathingPulse}
      />

      {/* Adaptive Desktop HUD / Mobile Double-Tap Bottom Sheet */}
      <SanctuaryControls
        isMobile={isMobile}
        mobileMenuOpen={mobileMenuOpen}
        onSetMobileMenuOpen={setMobileMenuOpen}
        settings={settings}
        activePresetId={activePresetId}
        savedPalettes={savedPalettes}
        autoFlow={autoFlow}
        soundMode={soundMode}
        soundVolume={soundVolume}
        hapticsEnabled={hapticsEnabled}
        breathingActive={breathingActive}
        breathingPatternId={breathingPatternId}
        sessionDurationMinutes={sessionDurationMinutes}
        sessionRemainingSec={sessionRemainingSec}
        zenMode={zenMode}
        onSelectPreset={handleSelectPreset}
        onUpdateSetting={handleUpdateSetting}
        onUpdateColor={handleUpdateColor}
        onChangeColorMode={handleChangeColorMode}
        onSaveCustomPalette={handleSaveCustomPalette}
        onSelectSavedPalette={handleSelectSavedPalette}
        onDeleteSavedPalette={handleDeleteSavedPalette}
        onResetSettings={handleResetSettings}
        onToggleAutoFlow={handleToggleAutoFlow}
        onTriggerBurst={handleTriggerBurst}
        onClearCanvas={handleClearCanvas}
        onSaveSnapshot={handleSaveSnapshot}
        onChangeSoundMode={handleChangeSoundMode}
        onChangeSoundVolume={handleChangeSoundVolume}
        onToggleHaptics={handleToggleHaptics}
        onToggleBreathing={() => setBreathingActive((v) => !v)}
        onChangeBreathingPattern={handleChangeBreathingPattern}
        onChangeSessionDuration={handleChangeSessionDuration}
        onToggleSessionTimer={handleToggleSessionTimer}
        onToggleZenMode={() => setZenMode((v) => !v)}
      />

      {/* Quiet Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-none fixed top-[max(3.5rem,calc(env(safe-area-inset-top)+2.75rem))] sm:top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl border text-xs font-medium backdrop-blur-md whitespace-nowrap ${
              isLight
                ? 'bg-white/90 border-stone-900/10 text-stone-900 shadow-md'
                : 'bg-[#0B0F17]/85 border-white/10 text-slate-100 shadow-lg'
            }`}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
