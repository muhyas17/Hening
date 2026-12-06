'use client';

import { useState } from 'react';
import { BookmarkPlus, Check, Sparkles, Trash2 } from 'lucide-react';
import {
  MOOD_PRESETS,
  type ColorMode,
  type FluidSettings,
} from '@/lib/fluid-presets';
import type { SavedPalette } from '@/lib/storage';

interface ColorPaletteEditorProps {
  settings: FluidSettings;
  activePresetId: string;
  savedPalettes: SavedPalette[];
  isLight: boolean;
  onSelectPreset: (presetId: string) => void;
  onUpdateColor: (index: 0 | 1 | 2, hex: string) => void;
  onChangeColorMode: (mode: ColorMode) => void;
  onSaveCustomPalette: (name: string) => void;
  onSelectSavedPalette: (palette: SavedPalette) => void;
  onDeleteSavedPalette: (id: string) => void;
}

const QUICK_SINGLE_COLORS: Array<{ hex: string; name: string }> = [
  { hex: '#ef4444', name: 'Merah' },
  { hex: '#3b82f6', name: 'Biru' },
  { hex: '#14b8a6', name: 'Pirus' },
  { hex: '#f59e0b', name: 'Amber' },
  { hex: '#8b5cf6', name: 'Violet' },
  { hex: '#10b981', name: 'Zamrud' },
];

export default function ColorPaletteEditor({
  settings,
  activePresetId,
  savedPalettes,
  isLight,
  onSelectPreset,
  onUpdateColor,
  onChangeColorMode,
  onSaveCustomPalette,
  onSelectSavedPalette,
  onDeleteSavedPalette,
}: ColorPaletteEditorProps) {
  const [paletteName, setPaletteName] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const mutedText = isLight ? 'text-stone-600' : 'text-slate-400';
  const borderClass = isLight ? 'border-stone-900/10' : 'border-white/10';
  const subtleBtn = isLight
    ? 'text-stone-700 hover:bg-stone-900/5 border-stone-900/10'
    : 'text-slate-200 hover:bg-white/10 border-white/10';
  const activeBtn = isLight
    ? 'bg-stone-900 text-stone-50 border-stone-900'
    : 'bg-teal-400/20 text-teal-200 border-teal-400/35';

  const colorMode: ColorMode =
    settings.colorMode ?? (settings.rainbow ? 'rainbow' : 'multi');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = paletteName.trim() || `Palet ${savedPalettes.length + 1}`;
    onSaveCustomPalette(trimmed);
    setPaletteName('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Curated Built-in Presets (3 Best) */}
      <div>
        <span className={`block text-xs font-medium mb-2 ${mutedText}`}>
          Palet Bawaan
        </span>
        <div className="grid grid-cols-1 gap-1.5">
          {MOOD_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`flex items-center justify-between w-full min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  active ? activeBtn : subtleBtn
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-1 shrink-0" aria-hidden="true">
                    {preset.swatch.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3.5 h-3.5 rounded-full ring-1 ring-black/20"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-semibold truncate">{preset.name}</div>
                    <div className={`text-[11px] truncate ${active ? 'opacity-80' : mutedText}`}>
                      {preset.subtitle}
                    </div>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Mode & Custom Pickers */}
      <div className={`pt-3.5 border-t ${borderClass}`}>
        <span className={`block text-xs font-medium mb-2 ${mutedText}`}>
          Mode Warna Kustom
        </span>

        {/* 3-Way Color Mode Selector */}
        <div
          className={`grid grid-cols-3 gap-1 p-1 mb-3 rounded-xl ${
            isLight ? 'bg-stone-900/5' : 'bg-white/5'
          }`}
        >
          {(
            [
              { id: 'single', label: '1 Warna' },
              { id: 'multi', label: '3 Warna' },
              { id: 'rainbow', label: 'Pelangi' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChangeColorMode(mode.id)}
              className={`min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                colorMode === mode.id
                  ? activeBtn
                  : isLight
                    ? 'text-stone-700 hover:bg-stone-900/5'
                    : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Single Color Mode */}
        {colorMode === 'single' && (
          <div className="space-y-2.5">
            <label
              className={`flex items-center justify-between gap-3 min-h-[48px] px-3 py-2 rounded-xl border cursor-pointer transition-colors ${subtleBtn}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="color"
                  value={settings.colors[0]}
                  onChange={(e) => onUpdateColor(0, e.target.value)}
                  aria-label="Pilih satu warna utama"
                  className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0 p-0 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium">Satu Warna Utama</div>
                  <div className={`text-[11px] ${mutedText}`}>
                    Ketuk kotak warna untuk bebas memilih
                  </div>
                </div>
              </div>
              <span className="font-mono text-xs uppercase tabular-nums shrink-0">
                {settings.colors[0]}
              </span>
            </label>

            <div className="grid grid-cols-6 gap-1.5">
              {QUICK_SINGLE_COLORS.map((swatch) => {
                const selected =
                  settings.colors[0].toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => onUpdateColor(0, swatch.hex)}
                    title={swatch.name}
                    aria-label={`Pilih warna ${swatch.name}`}
                    className={`flex items-center justify-center min-h-[40px] rounded-xl border transition-transform active:scale-95 cursor-pointer ${
                      selected
                        ? isLight
                          ? 'border-stone-900 ring-1 ring-stone-900'
                          : 'border-teal-300 ring-1 ring-teal-300'
                        : borderClass
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full ring-1 ring-black/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Multi 3-Color Mode */}
        {colorMode === 'multi' && (
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {([0, 1, 2] as const).map((idx) => {
              const hex = settings.colors[idx];
              return (
                <label
                  key={idx}
                  className={`min-w-0 min-h-[44px] flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-xl border cursor-pointer transition-colors ${subtleBtn}`}
                >
                  <input
                    type="color"
                    value={hex}
                    onChange={(e) => onUpdateColor(idx, e.target.value)}
                    aria-label={`Pilih warna kustom ${idx + 1}`}
                    className="w-full h-8 rounded-lg cursor-pointer bg-transparent border-0 p-0"
                  />
                  <span className="font-mono text-[10px] sm:text-[11px] uppercase tabular-nums truncate max-w-full">
                    {hex}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {/* Rainbow Spectrum Mode */}
        {colorMode === 'rainbow' && (
          <div
            className={`flex items-center gap-3 px-3 py-3 rounded-xl border ${borderClass} ${
              isLight ? 'bg-stone-900/[0.03]' : 'bg-white/[0.03]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-teal-400" />
            <p className={`text-xs leading-relaxed ${mutedText}`}>
              Spektrum pelangi dinamis aktif — warna mengalir otomatis di setiap sapuan.
            </p>
          </div>
        )}

        {/* Save current custom color/palette locally (16px on mobile avoids iOS focus zoom) */}
        {colorMode !== 'rainbow' && (
          <form onSubmit={handleSave} className="mt-3 flex items-center gap-2 min-w-0">
            <input
              type="text"
              value={paletteName}
              onChange={(e) => setPaletteName(e.target.value)}
              maxLength={24}
              placeholder="Nama palet favorit..."
              className={`flex-1 min-w-0 min-h-[42px] px-3 rounded-xl border text-base sm:text-xs bg-transparent outline-none focus-visible:outline-2 focus-visible:outline-teal-400 ${
                isLight
                  ? 'border-stone-900/15 text-stone-900 placeholder:text-stone-400'
                  : 'border-white/15 text-white placeholder:text-slate-500'
              }`}
            />
            <button
              type="submit"
              className={`flex items-center gap-1.5 min-h-[42px] px-2.5 sm:px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isLight
                  ? 'bg-stone-900 text-white hover:bg-stone-800'
                  : 'bg-teal-500 text-slate-950 hover:bg-teal-400'
              }`}
            >
              {justSaved ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
              <span>{justSaved ? 'Tersimpan' : 'Simpan'}</span>
            </button>
          </form>
        )}
      </div>

      {/* Saved Favorite Palettes */}
      {savedPalettes.length > 0 && (
        <div className={`pt-3.5 border-t ${borderClass}`}>
          <span className={`block text-xs font-medium mb-2 ${mutedText}`}>
            Favorit Tersimpan di Perangkat
          </span>
          <div className="space-y-1.5">
            {savedPalettes.map((fav) => {
              const active = activePresetId === fav.id;
              const isSingleFav = fav.colorMode === 'single';
              return (
                <div
                  key={fav.id}
                  className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-1.5 rounded-xl border transition-colors ${
                    active ? activeBtn : subtleBtn
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSavedPalette(fav)}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex -space-x-1 shrink-0" aria-hidden="true">
                      {(isSingleFav ? [fav.colors[0]] : fav.colors).map((c, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full ring-1 ring-black/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium truncate">{fav.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedPalette(fav.id)}
                    aria-label={`Hapus palet ${fav.name}`}
                    className="p-2 rounded-lg opacity-70 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
