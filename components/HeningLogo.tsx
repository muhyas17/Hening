'use client';

interface HeningLogoProps {
  isLight: boolean;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const FRAME_SIZES = {
  sm: 'w-6 h-6 rounded-[7px]',
  md: 'w-7 h-7 rounded-[8px]',
  lg: 'w-9 h-9 rounded-[10px]',
} as const;

const GLYPH_SCALES = {
  sm: 'scale-[0.82]',
  md: 'scale-95',
  lg: 'scale-115',
} as const;

const TEXT_SIZES = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-xl',
} as const;

export default function HeningLogo({
  isLight,
  size = 'md',
  showWordmark = true,
  className = '',
}: HeningLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex items-center justify-center shrink-0 border transition-colors duration-300 ${
          FRAME_SIZES[size]
        } ${
          isLight
            ? 'bg-stone-900/[0.04] border-stone-900/15'
            : 'bg-white/[0.04] border-white/15'
        }`}
      >
        <span
          className={`relative block w-3.5 h-3.5 ${GLYPH_SCALES[size]}`}
        >
          {/* Left vertical stroke */}
          <span
            className={`absolute left-[1.5px] top-[1px] w-[2px] h-[12px] rounded-full transition-colors ${
              isLight ? 'bg-stone-900' : 'bg-slate-100'
            }`}
          />
          {/* Calm horizon crossbar */}
          <span
            className={`absolute left-[3px] top-[6px] w-[8px] h-[1.8px] rounded-full transition-colors ${
              isLight ? 'bg-stone-500' : 'bg-slate-400'
            }`}
          />
          {/* Right lower stroke */}
          <span
            className={`absolute right-[1.5px] top-[6px] w-[2px] h-[7px] rounded-full transition-colors ${
              isLight ? 'bg-stone-900' : 'bg-slate-100'
            }`}
          />
          {/* Quiet breath point */}
          <span
            className={`absolute right-[1px] top-[1.2px] w-[3px] h-[3px] rounded-full transition-colors ${
              isLight ? 'bg-teal-700' : 'bg-teal-400'
            }`}
          />
        </span>
      </span>

      {showWordmark && (
        <span
          className={`font-semibold tracking-tight ${TEXT_SIZES[size]} ${
            isLight ? 'text-stone-900' : 'text-white/95'
          }`}
        >
          Hening
        </span>
      )}
    </span>
  );
}
