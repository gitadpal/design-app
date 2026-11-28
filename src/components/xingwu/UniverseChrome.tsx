import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import {
  getUniverseProfile,
  type BigStageEvent,
  type UniverseId,
} from '../../data/seedUniverse';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { usePosterPalette } from '../../lib/posterPalette';

export function EqBars({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-end gap-[2px] h-3 ${className}`}>
      <span className="w-[2px] bg-signal-red eq-bar-1 rounded-full" />
      <span className="w-[2px] bg-signal-red eq-bar-2 rounded-full" />
      <span className="w-[2px] bg-signal-red eq-bar-3 rounded-full" />
    </span>
  );
}

interface NowMiniTriggerProps {
  currentDisplay: EditorialCardSpec;
  isLive: boolean;
  unseenCount?: number;
  onOpen: () => void;
}

/**
 * Compact header trigger for 「LIVE」 shaped as a small, exquisite cut-crystal prism
 * overflowing with flowing chromatic radiance extracted from the active poster.
 */
export function NowMiniTrigger({
  currentDisplay,
  isLive,
  unseenCount = 0,
  onOpen,
}: NowMiniTriggerProps) {
  const palette = usePosterPalette(
    currentDisplay.imageUrl,
    currentDisplay.accent,
  );
  const energized = isLive;
  const lightThemePoster =
    palette.dominant.luminance > 0.56 ||
    (palette.dominant.luminance > 0.44 && palette.avgLuminance > 0.56);
  const flowColor1 =
    palette.secondary.hex !== palette.dominant.hex
      ? palette.secondary.hex
      : palette.deep.hex;
  const flowColor2 = palette.accent.hex;
  const flowColor3 = palette.clusters[2]?.hex ?? palette.deep.hex;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="打开 LIVE 画幅实况"
      className="group relative inline-flex items-center shrink-0 active:scale-[0.95] transition-transform cursor-pointer"
    >
      {/* Overflowing outer chromatic halo (溢出光彩) */}
      <span
        aria-hidden="true"
        className={`absolute -inset-[4px] rounded-[9px] blur-[8px] pointer-events-none ${
          energized ? 'crystal-aura opacity-90' : 'opacity-65'
        }`}
        style={{
          backgroundImage: palette.radialMesh,
          backgroundColor: palette.dominant.hex,
        }}
      />

      {/* Tight prismatic rim corona */}
      <span
        aria-hidden="true"
        className={`absolute -inset-[1.5px] rounded-[8px] blur-[2.5px] pointer-events-none ${
          energized ? 'opacity-85' : 'opacity-50'
        }`}
        style={{
          backgroundImage: palette.radialMesh,
          backgroundColor: flowColor2,
        }}
      />

      {/* Exquisite baguette-cut crystal prism body (小而精致) */}
      <span
        className={`relative h-[25px] px-2.5 rounded-[7px] overflow-hidden inline-flex items-center gap-1.5 backdrop-blur-md border ${
          lightThemePoster ? 'border-[#141413]/18' : 'border-white/55'
        }`}
        style={{
          backgroundColor: palette.dominant.hex,
          boxShadow: energized
            ? `0 3px 12px -2px ${palette.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(255,255,255,0.34), inset 1px 0 0 rgba(255,255,255,0.52), inset -1px 0 0 rgba(255,255,255,0.42)`
            : 'inset 0 1px 0 rgba(255,255,255,0.82), inset 0 -1px 0 rgba(255,255,255,0.28), inset 1px 0 0 rgba(255,255,255,0.44), inset -1px 0 0 rgba(255,255,255,0.34)',
        }}
      >
        {/* High-contrast wind-flowing color currents inside the crystal */}
        <span
          aria-hidden="true"
          className={`absolute -left-2 -top-1 w-11 h-7 rounded-full blur-[3.5px] pointer-events-none wind-flow-1 ${
            energized ? '' : 'wind-slow'
          }`}
          style={{
            opacity: Math.min(0.95, 0.65 + palette.secondary.ratio * 0.6),
            background: `radial-gradient(ellipse at 50% 50%, ${flowColor1} 0%, transparent 72%)`,
          }}
        />
        <span
          aria-hidden="true"
          className={`absolute right-0 -bottom-1 w-10 h-6 rounded-full blur-[3px] pointer-events-none wind-flow-2 ${
            energized ? '' : 'wind-slow'
          }`}
          style={{
            opacity: Math.min(0.95, 0.65 + palette.accent.ratio * 0.6),
            background: `radial-gradient(ellipse at 50% 50%, ${flowColor2} 0%, transparent 72%)`,
          }}
        />
        <span
          aria-hidden="true"
          className={`absolute left-2 -top-1 w-9 h-6 rounded-full blur-[3.5px] pointer-events-none wind-flow-3 ${
            energized ? '' : 'wind-slow'
          }`}
          style={{
            opacity: 0.85,
            background: `radial-gradient(ellipse at 50% 50%, ${flowColor3} 0%, transparent 72%)`,
          }}
        />

        {/* Angled cut-crystal bevel facet planes */}
        <span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: [
              'linear-gradient(124deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.12) 34%, rgba(255,255,255,0.02) 35%, rgba(0,0,0,0.08) 68%, rgba(255,255,255,0.22) 100%)',
              'linear-gradient(-32deg, rgba(255,255,255,0.24) 0%, transparent 44%, rgba(255,255,255,0.16) 100%)',
            ].join(', '),
          }}
        />

        {/* Sweeping prismatic light reflection */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-7 pointer-events-none crystal-shimmer"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.68) 50%, transparent 100%)',
          }}
        />

        <span
          aria-label={isLive ? '同屏放映进行中' : '纸墨静驻中'}
          className={`relative z-10 w-1.5 h-1.5 rounded-full shrink-0 ${
            isLive
              ? lightThemePoster
                ? 'bg-[#C82828] animate-pulse shadow-[0_0_6px_rgba(200,40,40,0.6)]'
                : 'bg-white animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.95)]'
              : lightThemePoster
                ? 'border border-[#141413]/55 bg-transparent'
                : 'border border-white/70 bg-transparent'
          }`}
        />

        <span
          className={`relative z-10 font-mono text-[9.5px] font-bold tracking-[0.18em] uppercase leading-none ${
            lightThemePoster
              ? 'text-[#141413] drop-shadow-[0_1px_1px_rgba(255,255,255,0.55)]'
              : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]'
          }`}
        >
          LIVE
        </span>

        {unseenCount > 0 && !isLive && (
          <span
            aria-label={`${unseenCount} 条新收到`}
            className={`relative z-10 w-1 h-1 rounded-full shrink-0 ${
              lightThemePoster
                ? 'bg-[#B86E14]'
                : 'bg-[#FFE6A3] shadow-[0_0_5px_rgba(255,230,163,0.9)]'
            }`}
          />
        )}
      </span>
    </button>
  );
}

interface UniverseMastheadProps {
  universe: UniverseId;
  currentDisplay: EditorialCardSpec;
  isLive: boolean;
  unseenCount: number;
  scrolled?: boolean;
  overDarkHero?: boolean;
  fullBleedTop?: boolean;
  onOpenNowSheet: () => void;
  onOpenUniverseSwitcher: () => void;
}

export function UniverseMasthead({
  universe,
  currentDisplay,
  isLive,
  unseenCount,
  scrolled = false,
  overDarkHero = false,
  fullBleedTop = false,
  onOpenNowSheet,
  onOpenUniverseSwitcher,
}: UniverseMastheadProps) {
  const profile = getUniverseProfile(universe);

  const renderRightCluster = () => (
    <div className="flex items-center shrink-0">
      <NowMiniTrigger
        currentDisplay={currentDisplay}
        isLive={isLive}
        unseenCount={unseenCount}
        onOpen={onOpenNowSheet}
      />
    </div>
  );

  const switcherPill = (
    <button
      onClick={onOpenUniverseSwitcher}
      aria-label="切换主场星域"
      className={`inline-flex items-center gap-1.5 px-2.5 h-7 u-btn-ghost text-[11px] font-medium transition-colors shrink-0 ${
        overDarkHero
          ? 'bg-black/35 border-white/25 text-[#F5F5F3] backdrop-blur-md hover:bg-black/50'
          : 'bg-card/55 backdrop-blur-md text-foreground hover:bg-card/80'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-signal-red" />
      <span>{profile.shortLabel} · 换主场</span>
    </button>
  );

  const renderMastheadContent = () => {
    switch (universe) {
      case 'music':
        return (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <EqBars />
              <h1 className="font-editorial text-[22px] text-current tracking-tight shrink-0">
                星坞
              </h1>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );

      case 'cinema':
        return (
          <div className="space-y-2">
            <div
              aria-hidden
              className="mx-auto w-2/3 h-[1.5px] bg-gradient-to-r from-transparent via-signal-red/65 to-transparent"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <h1 className="font-editorial text-[22px] text-current tracking-[0.14em] shrink-0">
                  星 坞
                </h1>
                {switcherPill}
              </div>
              {renderRightCluster()}
            </div>
          </div>
        );

      case 'anime':
        return (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full border-[1.5px] border-signal-red shrink-0"
              />
              <h1 className="font-editorial text-[22px] text-current tracking-tight shrink-0">
                星坞
              </h1>
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-soft-3 shrink-0">
                №07
              </span>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );

      case 'sport':
        return (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-editorial italic font-black text-[22px] text-current tracking-tight shrink-0">
                星坞
              </h1>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );

      case 'gaming':
        return (
          <div className="space-y-1.5">
            <div
              aria-hidden="true"
              className="w-1/2 h-[1px] bg-gradient-to-r from-signal-red/75 via-signal-red/25 to-transparent"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span aria-hidden="true" className="w-1.5 h-1.5 rotate-45 bg-signal-red shrink-0" />
                <h1 className="font-editorial text-[22px] text-current tracking-wide shrink-0">
                  星坞
                </h1>
                {switcherPill}
              </div>
              {renderRightCluster()}
            </div>
          </div>
        );

      case 'public':
        return (
          <div className="space-y-1.5">
            <div
              aria-hidden="true"
              className="h-[1.5px] w-full bg-gradient-to-r from-signal-red via-signal-red/55 to-transparent"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-editorial text-[22px] text-current tracking-[0.08em] shrink-0">
                  星 坞
                </h1>
                <span className="font-mono text-[9px] tracking-[0.16em] text-signal-red uppercase shrink-0">
                  VOL.XXVI
                </span>
                {switcherPill}
              </div>
              {renderRightCluster()}
            </div>
          </div>
        );

      case 'fashion':
      default:
        return (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <h1 className="font-editorial text-[22px] tracking-[0.18em] text-current shrink-0">
                星 坞
              </h1>
              <span className="font-editorial italic text-[11px] text-soft-3 shrink-0">
                Atelier
              </span>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );
    }
  };

  return (
    <header
      className={`sticky top-0 z-20 px-4 transition-colors duration-300 ${
        fullBleedTop ? 'h-[58px] flex flex-col justify-center' : 'pt-3 pb-2.5'
      } ${
        overDarkHero
          ? 'text-[#F5F5F3] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
          : 'text-foreground'
      }`}
    >
      {/* Edgeless feathered liquid-glass top veil on scroll */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[76px] -z-10 transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(to top, transparent 0%, color-mix(in srgb, var(--background) 20%, transparent) 38%, color-mix(in srgb, var(--background) 68%, transparent) 100%)',
          backdropFilter: 'blur(18px) saturate(165%)',
          WebkitBackdropFilter: 'blur(18px) saturate(165%)',
          maskImage:
            'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.28) 28%, rgba(0,0,0,0.82) 64%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, transparent 0%, rgba(0,0,0,0.28) 28%, rgba(0,0,0,0.82) 64%, black 100%)',
        }}
      />
      {renderMastheadContent()}
    </header>
  );
}

interface UniverseBigStageProps {
  universe: UniverseId;
  stages: BigStageEvent[];
  activeIdx: number;
  scrollerRef: RefObject<HTMLDivElement>;
  onScroll: () => void;
  onJump: (idx: number) => void;
  onOpenStage: (stage: BigStageEvent) => void;
  onPreviewDevelop: (card: EditorialCardSpec) => void;
}

const HERO_INDEX_PREFIX: Record<UniverseId, string> = {
  cinema: 'PROGRAM',
  music: 'SET',
  anime: 'VISUAL',
  sport: 'MATCH',
  gaming: 'CHAPTER',
  fashion: 'PLATE',
  public: 'EDITION',
};

const DOCK_STYLE_MAP: Record<
  UniverseId,
  {
    shellRadius: string;
    shellChrome: string;
    pillRadius: string;
    pillClass: string;
    labelClass: string;
  }
> = {
  cinema: {
    shellRadius: 'rounded-full',
    shellChrome: 'bg-white/[0.16] dark:bg-black/[0.14]',
    pillRadius: 'rounded-full',
    pillClass:
      'bg-white/[0.26] dark:bg-[#F4EFE6]/[0.11] backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(16,15,14,0.16),inset_0_0.5px_0_rgba(255,255,255,0.62)] dark:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.45),inset_0_0.5px_0_rgba(255,255,255,0.20)]',
    labelClass: 'tracking-[0.12em]',
  },
  music: {
    shellRadius: 'rounded-full',
    shellChrome: 'bg-white/[0.18] dark:bg-[#0D0A14]/[0.34] border border-signal-red/15',
    pillRadius: 'rounded-full',
    pillClass:
      'bg-signal-red/[0.18] dark:bg-signal-red/[0.22] border border-signal-red/35 backdrop-blur-md shadow-[0_2px_12px_-4px_rgba(244,63,94,0.35),inset_0_0.5px_0_rgba(255,255,255,0.35)]',
    labelClass: 'tracking-[0.08em]',
  },
  anime: {
    shellRadius: 'rounded-full',
    shellChrome: 'bg-white/[0.22] dark:bg-[#101118]/[0.34] border border-foreground/10',
    pillRadius: 'rounded-full',
    pillClass:
      'bg-white/[0.32] dark:bg-signal-red/[0.16] ring-1 ring-signal-red/25 backdrop-blur-md shadow-[0_2px_12px_-4px_rgba(255,46,99,0.22),inset_0_0.5px_0_rgba(255,255,255,0.58)]',
    labelClass: 'tracking-[0.08em]',
  },
  sport: {
    shellRadius: 'rounded-full',
    shellChrome: 'bg-white/[0.20] dark:bg-[#0A0E14]/[0.36] border border-foreground/10',
    pillRadius: 'rounded-full',
    pillClass:
      'bg-white/[0.30] dark:bg-white/[0.12] border-b border-b-signal-red/75 backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(11,17,24,0.18),inset_0_0.5px_0_rgba(255,255,255,0.55)]',
    labelClass: 'tracking-[0.08em]',
  },
  gaming: {
    shellRadius: 'rounded-[14px]',
    shellChrome: 'bg-white/[0.18] dark:bg-[#090B0E]/[0.40] border border-signal-red/18',
    pillRadius: 'rounded-[10px]',
    pillClass:
      'bg-white/[0.26] dark:bg-signal-red/[0.15] backdrop-blur-md shadow-[0_2px_12px_-4px_rgba(245,158,11,0.24),inset_0_0.5px_0_rgba(255,255,255,0.42)]',
    labelClass: 'tracking-[0.10em]',
  },
  fashion: {
    shellRadius: 'rounded-full',
    shellChrome: 'bg-white/[0.22] dark:bg-black/[0.18]',
    pillRadius: 'rounded-full',
    pillClass:
      'bg-white/[0.34] dark:bg-white/[0.12] backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(11,11,11,0.14),inset_0_0.5px_0_rgba(255,255,255,0.68)] dark:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.45),inset_0_0.5px_0_rgba(255,255,255,0.22)]',
    labelClass: 'tracking-[0.16em]',
  },
  public: {
    shellRadius: 'rounded-[12px]',
    shellChrome: 'bg-white/[0.22] dark:bg-[#0D1219]/[0.36] border border-foreground/12',
    pillRadius: 'rounded-[9px]',
    pillClass:
      'bg-white/[0.32] dark:bg-white/[0.12] border-b border-b-signal-red/75 backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(16,25,38,0.16),inset_0_0.5px_0_rgba(255,255,255,0.58)]',
    labelClass: 'tracking-[0.12em]',
  },
};

export function UniverseBigStage({
  universe,
  stages,
  activeIdx,
  scrollerRef,
  onScroll,
  onJump,
  onOpenStage,
  onPreviewDevelop,
}: UniverseBigStageProps) {
  const [pledgedIds, setPledgedIds] = useState<Record<string, boolean>>({});
  const [readyIds, setReadyIds] = useState<Record<string, boolean>>({});
  const [animeCallCounts, setAnimeCallCounts] = useState<Record<string, number>>({});
  const [animeCallKey, setAnimeCallKey] = useState(0);
  const [savedFashionIds, setSavedFashionIds] = useState<Record<string, boolean>>({});
  const [roarCounts, setRoarCounts] = useState<Record<string, number>>({});
  const [roarPulseKey, setRoarPulseKey] = useState(0);
  const [worldClockText, setWorldClockText] = useState('');

  useEffect(() => {
    if (universe !== 'public') return;
    const formatZone = (tz: string) =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: tz,
      }).format(new Date());

    const updateClocks = () => {
      try {
        setWorldClockText(
          `DC ${formatZone('America/New_York')} · PAR ${formatZone('Europe/Paris')} · LDN ${formatZone('Europe/London')} · SGP ${formatZone('Asia/Singapore')}`,
        );
      } catch {
        setWorldClockText('WASHINGTON · PARIS · LONDON · SINGAPORE');
      }
    };
    updateClocks();
    const timer = window.setInterval(updateClocks, 30000);
    return () => window.clearInterval(timer);
  }, [universe]);

  if (stages.length === 0) return null;
  const safeIdx = Math.min(activeIdx, Math.max(0, stages.length - 1));

  const togglePledge = (id: string) =>
    setPledgedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  const toggleReady = (id: string) =>
    setReadyIds((prev) => ({ ...prev, [id]: !prev[id] }));
  const triggerAnimeCall = (id: string) => {
    setAnimeCallCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setAnimeCallKey((k) => k + 1);
  };
  const toggleFashionSave = (id: string) =>
    setSavedFashionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  const triggerSportRoar = (id: string) => {
    setRoarCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setRoarPulseKey((k) => k + 1);
  };

  const renderSlide = (stage: BigStageEvent, idx: number) => {
    const numStr = String(idx + 1).padStart(2, '0');
    const totalStr = String(stages.length).padStart(2, '0');

    if (universe === 'cinema') {
      return (
        <div
          key={stage.id}
          className="relative w-full shrink-0 snap-center h-[586px] overflow-hidden bg-[#080706] text-[#F4EFE6]"
        >
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-center select-none brightness-[0.94] contrast-[1.04] saturate-[0.88]"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,7,6,0.62) 0%, transparent 28%, transparent 48%, rgba(8,7,6,0.72) 74%, #080706 100%)',
            }}
          />

          {/* Top Minimal Screening Indicator */}
          <div className="absolute top-[64px] inset-x-4 flex items-center justify-between">
            <span className="font-mono text-[9.5px] tracking-[0.22em] text-[#F4EFE6]/70">
              PROGRAM {numStr} / {totalStr}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-[#F4EFE6]/80">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E0A44A]" />
              {stage.liveStat}
            </span>
          </div>

          {/* Lower-Third Theatrical Billing */}
          <div className="absolute inset-x-4 bottom-5 space-y-3">
            <div className="space-y-1.5">
              <p className="font-mono text-[9.5px] tracking-[0.22em] text-[#E0A44A] uppercase">
                {stage.kicker}
              </p>
              <h2 className="font-editorial text-[24px] font-bold leading-[1.2] text-[#F4EFE6] truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-[#F4EFE6]/75 leading-relaxed line-clamp-2">
                “{stage.subtitle}”
              </p>
            </div>
            <div className="pt-1">
              <button
                onClick={() => onOpenStage(stage)}
                className="u-btn-primary w-full py-3 bg-[#E0A44A] text-[#080706] text-xs font-semibold tracking-[0.16em] uppercase hover:opacity-95"
              >
                进入放映现场
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'anime') {
      const callCount = animeCallCounts[stage.id] ?? 0;
      const actLabel = ['第一幕', '第二幕', '第三幕'][idx] ?? `第${idx + 1}幕`;
      return (
        <div
          key={stage.id}
          className="w-full shrink-0 snap-center bg-transparent text-foreground px-4 pt-3 pb-3"
        >
          <div className="relative rounded-[8px] overflow-hidden border border-foreground/15 bg-[#101118]">
            <button
              type="button"
              onClick={() => onPreviewDevelop(stage.card)}
              className="relative block w-full h-[364px] overflow-hidden text-left group"
            >
              <img
                src={stage.card.imageUrl}
                alt={stage.title}
                className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.02] transition-transform duration-500 select-none"
                draggable={false}
              />
              {/* Subtle Tokyo cel registration hairlines */}
              <span aria-hidden className="absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-white/55 pointer-events-none" />
              <span aria-hidden className="absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-white/55 pointer-events-none" />
              <span aria-hidden className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-white/45 pointer-events-none" />
              <span aria-hidden className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-white/45 pointer-events-none" />

              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm font-mono text-[9.5px] tracking-[0.2em] text-[#FCFBF7]">
                  VISUAL {numStr} / {totalStr}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FCFBF7]/90 text-[#111116] font-mono text-[9.5px] tracking-[0.12em] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                  {stage.liveStat}
                  {callCount > 0 ? ` · +${callCount}` : ''}
                </span>
              </div>
            </button>

            {/* Japanese Artbook Obi (书腰) Band */}
            <div className="bg-[#FCFBF7] dark:bg-[#161822] border-t-2 border-signal-red px-3.5 py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-signal-red uppercase truncate">
                  {actLabel} · {stage.kicker}
                </p>
              </div>
              <div className="space-y-1">
                <h2 className="font-editorial text-[20px] font-bold leading-[1.2] text-foreground truncate">
                  {stage.title}
                </h2>
                <p className="text-xs text-soft-2 leading-relaxed line-clamp-2">
                  {stage.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => triggerAnimeCall(stage.id)}
                  className={`relative px-3 py-2.5 rounded-full border text-[11px] font-semibold shrink-0 transition-all active:scale-95 ${
                    callCount > 0
                      ? 'bg-signal-red/15 border-signal-red text-signal-red shadow-[0_0_14px_-4px_rgba(255,46,99,0.5)]'
                      : 'border-foreground/15 text-foreground/80 hover:border-foreground/35'
                  }`}
                >
                  {callCount > 0 && (
                    <span
                      key={animeCallKey}
                      aria-hidden
                      className="sport-roar-ring pointer-events-none absolute inset-0 rounded-full border-2 border-signal-red"
                    />
                  )}
                  <span>{callCount > 0 ? `✦ 打call +${callCount}` : '✦ 为TA打call'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStage(stage)}
                  className="flex-1 py-2.5 u-btn-primary bg-foreground text-background text-xs font-bold tracking-[0.14em] hover:opacity-95"
                >
                  进入次元现场
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'public') {
      const pledged = Boolean(pledgedIds[stage.id]);
      const momentumPct = pledged ? '78%' : '76%';
      return (
        <div
          key={stage.id}
          className="w-full shrink-0 snap-center bg-transparent text-foreground px-4 pt-3 pb-3.5 space-y-3"
        >
          {/* Broadsheet Press Flag & Live Global Dispatch Clocks */}
          <div className="border-y border-foreground/25 py-1.5 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.14em] uppercase">
            <span className="font-semibold text-foreground shrink-0">
              THE XINGWU PRESS · GLOBAL
            </span>
            <span className="text-soft-2 truncate tabular-nums">
              {worldClockText || 'WASHINGTON · PARIS · LONDON · SINGAPORE'}
            </span>
          </div>

          {/* 2-Column Broadsheet Front-Page Split */}
          <div className="flex gap-3.5 items-stretch">
            <button
              type="button"
              onClick={() => onPreviewDevelop(stage.card)}
              className="w-[158px] shrink-0 aspect-[5/7] overflow-hidden border border-foreground/20 bg-[#0D1219] relative group"
            >
              <img
                src={stage.card.imageUrl}
                alt={stage.title}
                className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.02] transition-transform duration-500 select-none"
                draggable={false}
              />
            </button>

            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
              <div className="space-y-1.5">
                <div className="font-mono text-[9.5px] tracking-[0.18em] text-soft-3 uppercase">
                  EDITION {numStr} / {totalStr}
                </div>
                <p className="font-mono text-[9.5px] tracking-[0.16em] text-signal-red border-l-2 border-signal-red pl-2 uppercase truncate">
                  {stage.kicker}
                </p>
                <h2 className="font-editorial text-[19px] font-bold leading-[1.24] text-foreground line-clamp-3">
                  {stage.title}
                </h2>
                <p className="text-[11.5px] text-soft-2 leading-relaxed line-clamp-3">
                  {stage.subtitle}
                </p>
              </div>

              <div className="pt-2 border-t border-foreground/12 flex items-center gap-1.5 font-mono text-[9.5px] text-soft-2">
                <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse shrink-0" />
                <span className="truncate">
                  {stage.liveStat}
                  {pledged ? ' · +1 PLEDGED' : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Global Rally Momentum Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.12em] uppercase">
              <span className="text-soft-3 truncate">
                GLOBAL RALLY MOMENTUM · CHICAGO · PARIS · TOKYO
              </span>
              <span className="text-signal-red font-semibold shrink-0 tabular-nums">
                {momentumPct} SYNCED
              </span>
            </div>
            <div className="h-[3px] bg-foreground/12 overflow-hidden">
              <div
                className="h-full bg-signal-red transition-all duration-300"
                style={{ width: momentumPct }}
              />
            </div>
          </div>

          {/* 2-Button Campaign Rally Action Row */}
          <div className="grid grid-cols-12 gap-2">
            <button
              type="button"
              onClick={() => togglePledge(stage.id)}
              className={`col-span-5 py-2.5 border text-xs font-semibold tracking-[0.08em] transition-colors ${
                pledged
                  ? 'bg-signal-red text-white border-signal-red'
                  : 'bg-card border-foreground/22 text-foreground hover:border-foreground/45'
              }`}
            >
              {pledged ? '已举牌支持' : '举牌支持'}
            </button>
            <button
              type="button"
              onClick={() => onOpenStage(stage)}
              className="col-span-7 u-btn-primary py-2.5 bg-foreground text-background text-xs font-bold tracking-[0.12em] hover:opacity-95"
            >
              阅读档案并点亮
            </button>
          </div>
        </div>
      );
    }

    if (universe === 'gaming') {
      const isReady = Boolean(readyIds[stage.id]);
      return (
        <div
          key={stage.id}
          className="relative w-full shrink-0 snap-center h-[476px] overflow-hidden bg-[#090B0E] text-[#EEF2F6]"
        >
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-[50%_30%] scale-[1.24] select-none"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,11,14,0.62) 0%, transparent 28%, transparent 48%, rgba(9,11,14,0.78) 74%, #090B0E 100%)',
            }}
          />

          {/* Ultra-subtle Collector Hairlines */}
          <span aria-hidden className="absolute top-[56px] left-3 w-1.5 h-1.5 border-t border-l border-white/25 pointer-events-none" />
          <span aria-hidden className="absolute top-[56px] right-3 w-1.5 h-1.5 border-t border-r border-white/25 pointer-events-none" />

          {/* Console Squad & Server Telemetry Strip */}
          <div className="absolute top-[62px] inset-x-4 flex items-center justify-between px-2.5 py-1.5 rounded-[5px] bg-[#090B0E]/72 backdrop-blur-md border border-white/10">
            <span className="inline-flex items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] text-[#EEF2F6]/85">
              <span className="w-1.5 h-1.5 rounded-full bg-pine-accent animate-pulse" />
              <span className="text-pine-accent font-semibold">ONLINE · 14ms</span>
              <span className="text-white/50">
                CHAPTER {numStr}/{totalStr}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[#EEF2F6]/90 tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
              {stage.liveStat}
              {isReady ? ' · +1 READY' : ''}
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-4 space-y-2.5">
            <div className="space-y-1">
              <p className="font-mono text-[9.5px] tracking-[0.22em] text-signal-red uppercase">
                {stage.kicker}
              </p>
              <h2 className="font-editorial text-[22px] font-bold leading-[1.2] tracking-wide truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-[#EEF2F6]/75 leading-relaxed line-clamp-2">
                {stage.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-12 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onOpenStage(stage)}
                className="col-span-7 u-btn-primary py-2.5 bg-signal-red text-[#090B0E] text-xs font-semibold tracking-[0.14em] uppercase hover:opacity-95"
              >
                进入游戏现场
              </button>
              <button
                type="button"
                onClick={() => toggleReady(stage.id)}
                className={`col-span-5 py-2.5 rounded-[4px] border font-mono text-[10.5px] font-semibold tracking-[0.1em] transition-all active:scale-95 ${
                  isReady
                    ? 'bg-pine-accent/20 border-pine-accent text-pine-accent shadow-[0_0_16px_-4px_rgba(16,185,129,0.55)]'
                    : 'bg-white/10 border-white/22 text-[#EEF2F6] hover:bg-white/15'
                }`}
              >
                {isReady ? 'READY · 已就绪' : '准备就绪'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'sport') {
      const roarCount = roarCounts[stage.id] ?? 0;
      return (
        <div
          key={stage.id}
          className="relative w-full shrink-0 snap-center h-[548px] overflow-hidden bg-[#070A10] text-[#F8FAFC]"
        >
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-[50%_18%] contrast-[1.08] saturate-[1.12] select-none"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                linear-gradient(180deg, rgba(7,10,16,0.68) 0%, transparent 28%, transparent 46%, rgba(7,10,16,0.82) 72%, #070A10 100%),
                radial-gradient(ellipse 90% 34% at 50% 100%, rgba(255,36,50,0.22) 0%, transparent 72%)
              `,
            }}
          />

          {/* Giant Ghost Jersey / Match Numeral Watermark */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-[72px] right-3 font-editorial italic font-black text-[112px] leading-none text-white/[0.07] select-none"
          >
            {numStr}
          </span>

          {/* Top Broadcast Scoreboard Telemetry Strip */}
          <div className="absolute top-[62px] inset-x-4 flex items-center justify-between px-2.5 py-1.5 bg-[#070A10]/78 backdrop-blur-md border border-white/12">
            <span className="inline-flex items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] text-[#F8FAFC]">
              <span className="inline-flex items-center gap-1 -skew-x-12 bg-signal-red text-white px-2 py-0.5 font-black">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
              <span className="text-[#F8FAFC]/80 font-semibold">
                MATCHDAY {numStr}/{totalStr}
              </span>
            </span>
            <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#F8FAFC]/90 tabular-nums">
              {stage.liveStat}
              {roarCount > 0 ? ` · +${roarCount}` : ''}
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-5 space-y-3">
            <div className="space-y-1.5">
              <p className="font-mono text-[9.5px] font-bold tracking-[0.22em] text-signal-red uppercase">
                {stage.kicker}
              </p>
              <h2 className="font-editorial italic font-black text-[25px] leading-[1.15] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-[#F8FAFC]/82 leading-relaxed line-clamp-2">
                {stage.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-12 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenStage(stage)}
                className="col-span-7 u-btn-primary py-3 bg-signal-red text-white shadow-[0_10px_24px_-6px_rgba(255,36,50,0.6)] text-xs font-bold italic tracking-[0.14em] uppercase hover:opacity-95"
              >
                集结主队看台 →
              </button>
              <button
                type="button"
                onClick={() => triggerSportRoar(stage.id)}
                className={`relative col-span-5 py-3 border text-xs font-bold tracking-[0.06em] transition-all active:scale-95 ${
                  roarCount > 0
                    ? 'bg-signal-red/22 border-signal-red text-white shadow-[0_0_18px_-4px_rgba(255,36,50,0.65)]'
                    : 'bg-white/10 border-white/28 text-white hover:bg-white/15'
                }`}
              >
                {roarCount > 0 && (
                  <span
                    key={roarPulseKey}
                    aria-hidden
                    className="sport-roar-ring pointer-events-none absolute inset-0 border-2 border-signal-red"
                  />
                )}
                <span>{roarCount > 0 ? `声浪 +${roarCount}` : '主场助威'}</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'music') {
      return (
        <div key={stage.id} className="relative w-full shrink-0 snap-center h-[593px] overflow-hidden bg-[#09080D]">
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-center select-none"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-36 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(9,8,13,0.78) 0%, transparent 100%)' }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-72 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(9,8,13,0.68) 46%, #09080D 100%)',
            }}
          />

          <div className="absolute top-[64px] inset-x-4 flex items-center justify-between text-[#F7F5F2]">
            <span className="font-mono text-[9.5px] tracking-[0.2em] text-white/75">
              SET {numStr} / {totalStr}
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-signal-red/40 font-mono text-[9.5px] tracking-[0.14em]">
              <EqBars />
              {stage.liveStat}
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-6 space-y-3 text-[#F7F5F2]">
            <p className="font-mono text-[10px] tracking-[0.22em] text-signal-red uppercase">
              TRACK {numStr} · {stage.kicker}
            </p>
            <h2 className="font-editorial text-[24px] leading-[1.2] tracking-tight truncate">
              {stage.title}
            </h2>
            <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
              {stage.subtitle}
            </p>
            <div className="pt-1">
              <button
                onClick={() => onOpenStage(stage)}
                className="u-btn-primary w-full py-3 bg-[#F7F5F2] text-[#09080D] text-xs font-bold tracking-[0.12em] uppercase hover:opacity-95"
              >
                进入演出现场
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Fashion — Silent Parisian Gallery Wall (Zero Text Over Artwork)
    const fashionSaved = Boolean(savedFashionIds[stage.id]);
    return (
      <div
        key={stage.id}
        className="w-full shrink-0 snap-center bg-transparent text-foreground px-6 pt-4 pb-4 flex flex-col items-center"
      >
        <p className="mb-3 font-mono text-[8.5px] tracking-[0.26em] text-soft-3 uppercase text-center">
          AW26 HAUTE COUTURE · PARIS · MILAN · SHANGHAI
        </p>

        <button
          type="button"
          onClick={() => onPreviewDevelop(stage.card)}
          className="block w-full max-w-[272px] aspect-[5/7] overflow-hidden bg-card border border-foreground/10 shadow-[0_18px_40px_-18px_rgba(11,11,11,0.22)] dark:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.75)] group"
        >
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.015] transition-transform duration-700 select-none"
            draggable={false}
          />
        </button>

        <div className="w-full max-w-[310px] pt-4 text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2.5 text-[10.5px] text-soft-3">
            <span className="font-editorial italic tracking-[0.12em]">
              Plate N° {numStr}
            </span>
            <span>·</span>
            <span className="font-mono text-[9.5px] tracking-[0.12em] uppercase">
              {stage.liveStat}
            </span>
          </div>
          <h2 className="font-editorial text-[20px] font-semibold leading-[1.25] tracking-tight text-foreground truncate">
            {stage.title}
          </h2>
          <p className="text-xs text-soft-3 line-clamp-1">{stage.subtitle}</p>
          <div className="pt-1.5 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => toggleFashionSave(stage.id)}
              className={`px-3 py-2 border-b text-[11px] tracking-[0.14em] transition-colors ${
                fashionSaved
                  ? 'border-signal-red text-signal-red font-medium'
                  : 'border-foreground/18 text-soft-3 hover:text-foreground'
              }`}
            >
              {fashionSaved ? '♥ 已入藏' : '♡ 收藏'}
            </button>
            <button
              type="button"
              onClick={() => onOpenStage(stage)}
              className="inline-flex items-center gap-1.5 px-5 py-2 border-b border-foreground/40 hover:border-signal-red text-xs font-medium tracking-[0.18em] uppercase text-foreground transition-colors"
            >
              进入展厅现场 →
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="relative">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
      >
        {stages.map((st, idx) => renderSlide(st, idx))}
      </div>

      {universe === 'gaming' ? (
        <div className="px-4 py-3 bg-[#090B0E]/72 backdrop-blur-xl border-b border-signal-red/20 flex items-center gap-3 overflow-x-auto no-scrollbar">
          {stages.map((st, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onJump(idx)}
                aria-label={`切换到 ${st.stageCode}`}
                className="w-[62px] shrink-0 text-left group space-y-1.5"
              >
                <div
                  className={`relative aspect-[5/7] w-full rounded-[6px] overflow-hidden transition-all ${
                    active
                      ? 'scale-[1.04] ring-2 ring-signal-red shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                      : 'opacity-60 hover:opacity-90 border border-white/15'
                  }`}
                >
                  <img
                    src={st.card.imageUrl}
                    alt={st.title}
                    className="w-full h-full object-cover object-[50%_20%] select-none"
                    draggable={false}
                  />
                  <span
                    className={`absolute top-1 left-1 px-1 py-[1px] rounded-[3px] font-mono text-[8px] tracking-wider ${
                      active
                        ? 'bg-signal-red text-[#090B0E] font-bold'
                        : 'bg-black/65 text-white/75'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </div>
                <span
                  className={`block font-mono text-[8.5px] truncate ${
                    active ? 'text-[#EEF2F6] font-semibold' : 'text-white/50'
                  }`}
                >
                  {st.title.split('·')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        /* Native Pagination Bar */
        <div className="px-4 py-2.5 flex items-center gap-2 u-divider bg-background/58 backdrop-blur-md">
          {stages.map((st, idx) => {
            const active = idx === safeIdx;
            const fashionRoman = ['I', 'II', 'III', 'IV', 'V'][idx] ?? `0${idx + 1}`;
            return (
              <button
                key={st.id}
                onClick={() => onJump(idx)}
                aria-label={`切换到 ${st.stageCode}`}
                className="flex-1 py-1 group text-left"
              >
                <div
                  className={`h-[1.5px] transition-all ${
                    active
                      ? 'bg-signal-red'
                      : 'bg-foreground/15 group-hover:bg-foreground/35'
                  }`}
                />
                {universe === 'fashion' ? (
                  <span
                    className={`block mt-1 font-editorial italic text-[11px] tracking-[0.18em] text-center ${
                      active ? 'text-foreground font-semibold' : 'text-soft-4'
                    }`}
                  >
                    {fashionRoman}
                  </span>
                ) : (
                  <span
                    className={`block mt-1 font-mono text-[9px] tracking-widest ${
                      active ? 'text-foreground font-semibold' : 'text-soft-4'
                    }`}
                  >
                    {HERO_INDEX_PREFIX[universe]} 0{idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {universe === 'anime' && (
        <div
          aria-hidden="true"
          className="h-7 bg-signal-red/[0.06] border-b border-foreground/10 overflow-hidden flex items-center"
        >
          <div className="anime-danmaku-track font-editorial text-[11px] tracking-[0.06em] text-foreground/75 whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-5 pr-5 shrink-0">
                <span>「名字一旦被夺走，就再也找不到回家的路」</span>
                <span className="text-signal-red/65">✦</span>
                <span>「只要微笑就可以了」</span>
                <span className="text-signal-red/65">✦</span>
                <span>「你想活出怎样的人生」</span>
                <span className="text-signal-red/65">✦</span>
                <span>「跨越次元 · 东京原画同频夜」</span>
                <span className="text-signal-red/65">✦</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {universe === 'public' && (
        <div
          aria-hidden="true"
          className="px-4 py-1.5 bg-foreground/[0.04] border-b border-foreground/15 flex items-center gap-2 font-mono text-[9.5px]"
        >
          <span className="px-1.5 py-0.5 bg-signal-red text-white font-bold tracking-[0.12em] shrink-0">
            GLOBAL WIRE
          </span>
          <span className="text-foreground/85 truncate">
            世界领导人峰会与全球竞选巡回背屏档案实时同步中
          </span>
        </div>
      )}

      {universe === 'sport' && (
        <div
          aria-hidden="true"
          className="h-7 bg-signal-red/[0.12] border-b border-signal-red/25 overflow-hidden flex items-center"
        >
          <div className="sport-ticker-track font-mono text-[9.5px] tracking-[0.14em] uppercase text-foreground/90 whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-4 pr-4 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-signal-red font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                  LIVE · 北伦敦德比 酋长球场开哨倒计时
                </span>
                <span className="text-signal-red/65">///</span>
                <span>巴黎红土女单封王夜 · 4,820 看台集结</span>
                <span className="text-signal-red/65">///</span>
                <span>国乒超级全满贯 · 决胜局同频</span>
                <span className="text-signal-red/65">///</span>
                <span>F1 极速排位赛 · POLE POSITION</span>
                <span className="text-signal-red/65">///</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

interface UniverseSectionHeaderProps {
  universe: UniverseId;
  indexLabel: string;
  kicker: string;
  title: string;
  rightMeta?: string;
  actionSlot?: ReactNode;
}

export function UniverseSectionHeader({
  universe,
  indexLabel,
  kicker,
  title,
  rightMeta,
  actionSlot,
}: UniverseSectionHeaderProps) {
  if (universe === 'public') {
    return (
      <div className="border-t border-foreground/22 pt-3 pb-1 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span aria-hidden className="w-1.5 h-1.5 bg-signal-red shrink-0" />
            <p className="editorial-kicker text-signal-red truncate">
              SECTION {indexLabel} · {kicker}
            </p>
          </div>
          <h2 className="font-editorial text-xl font-bold mt-1 truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && (
            <span className="font-mono text-[10px] text-soft-2 uppercase shrink-0">{rightMeta}</span>
          )
        )}
      </div>
    );
  }

  if (universe === 'anime') {
    return (
      <div className="border-b border-foreground/12 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden className="w-3 h-[2px] rounded-full bg-signal-red shrink-0" />
            <p className="editorial-kicker text-signal-red leading-none truncate">
              CH.{indexLabel} · {kicker}
            </p>
          </div>
          <h2 className="font-editorial text-xl font-bold mt-1 leading-tight truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && (
            <span className="font-mono text-[10px] font-bold text-soft-2 shrink-0">{rightMeta}</span>
          )
        )}
      </div>
    );
  }

  if (universe === 'sport') {
    return (
      <div className="border-b border-foreground/14 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <p className="editorial-kicker text-signal-red truncate">
            {indexLabel} · {kicker}
          </p>
          <h2 className="font-editorial italic font-black text-xl uppercase mt-0.5 leading-tight truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && (
            <span className="font-mono text-[10px] font-bold text-soft-2 shrink-0">{rightMeta}</span>
          )
        )}
      </div>
    );
  }

  if (universe === 'gaming') {
    return (
      <div className="border-b border-foreground/12 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden className="w-1.5 h-1.5 rotate-45 bg-signal-red shrink-0" />
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-signal-red uppercase truncate">
              {indexLabel} · {kicker}
            </p>
          </div>
          <h2 className="font-editorial text-xl font-bold mt-1 tracking-wide truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && (
            <span className="font-mono text-[10px] text-soft-3 shrink-0">{rightMeta}</span>
          )
        )}
      </div>
    );
  }

  if (universe === 'cinema') {
    return (
      <div className="border-b border-foreground/12 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden className="w-3 h-[1.5px] bg-signal-red shrink-0" />
            <p className="font-mono text-[9.5px] tracking-[0.22em] text-signal-red uppercase truncate">
              {indexLabel} · {kicker}
            </p>
          </div>
          <h2 className="font-editorial text-xl font-bold tracking-[0.03em] mt-1 truncate">
            {title}
          </h2>
        </div>
        {actionSlot ?? (
          rightMeta && <span className="font-mono text-[10px] text-soft-3 shrink-0">{rightMeta}</span>
        )}
      </div>
    );
  }

  if (universe === 'music') {
    return (
      <div className="hairline-fade-b pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] tracking-[0.22em] text-signal-red uppercase truncate">
            TRACK {indexLabel} · {kicker}
          </p>
          <h2 className="font-editorial text-xl mt-0.5 tracking-tight truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && <span className="font-mono text-[10px] text-soft-3 shrink-0">{rightMeta}</span>
        )}
      </div>
    );
  }

  // Fashion — Parisian Atelier Monograph Folio
  return (
    <div className="border-b border-foreground/10 pb-3 flex items-end justify-between gap-2.5">
      <div className="min-w-0">
        <p className="font-editorial italic text-[11px] text-signal-red tracking-[0.14em] truncate">
          N° {indexLabel} · {kicker}
        </p>
        <h2 className="font-editorial text-xl font-bold tracking-[0.02em] mt-0.5 truncate">{title}</h2>
      </div>
      {actionSlot ?? (
        rightMeta && <span className="font-mono text-[10px] text-soft-3 shrink-0">{rightMeta}</span>
      )}
    </div>
  );
}

function UniverseGlassIcon({ tabId }: { tabId: string }) {
  const renderPaths = () => {
    switch (tabId) {
      case 'plaza':
        return (
          <>
            <rect x="2.25" y="3.5" width="11.5" height="9" rx="1.6" />
            <circle cx="8" cy="8" r="2.1" />
          </>
        );
      case 'agents':
        return (
          <path d="M8 1.9L9.45 6.55L14.1 8L9.45 9.45L8 14.1L6.55 9.45L1.9 8L6.55 6.55Z" />
        );
      case 'resonate':
        return (
          <>
            <circle cx="6.25" cy="8" r="3.45" />
            <circle cx="9.75" cy="8" r="3.45" />
          </>
        );
      default:
        return (
          <>
            <circle cx="8" cy="5.25" r="2.25" />
            <path d="M3.25 13.5C3.75 10.95 5.65 9.65 8 9.65C10.35 9.65 12.25 10.95 12.75 13.5" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className="w-[15px] h-[15px] overflow-visible"
    >
      <g
        stroke="currentColor"
        strokeOpacity={0.52}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mix-blend-multiply dark:mix-blend-screen"
      >
        {renderPaths()}
      </g>
      <g
        transform="translate(-0.35, -0.45)"
        stroke="white"
        strokeOpacity={0.78}
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {renderPaths()}
      </g>
    </svg>
  );
}

interface UniverseBottomNavProps<T extends string> {
  universe: UniverseId;
  tabs: { id: T; label: string; icon: LucideIcon }[];
  activeTab: T;
  onSelectTab: (id: T) => void;
  isScrolling: boolean;
}

export function UniverseBottomNav<T extends string>({
  universe,
  tabs,
  activeTab,
  onSelectTab,
}: UniverseBottomNavProps<T>) {
  const dock = DOCK_STYLE_MAP[universe] ?? DOCK_STYLE_MAP.cinema;

  return (
    <nav
      aria-label="主导航"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30 pointer-events-none px-5 pb-3.5 pt-1"
    >
      {/* Edgeless feathered bottom optical veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px]"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--background) 12%, transparent) 46%, color-mix(in srgb, var(--background) 42%, transparent) 100%)',
          backdropFilter: 'blur(16px) saturate(165%)',
          WebkitBackdropFilter: 'blur(16px) saturate(165%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 28%, rgba(0,0,0,0.68) 64%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 28%, rgba(0,0,0,0.68) 64%, black 100%)',
        }}
      />
      <div
        className={`pointer-events-auto relative grid grid-cols-4 items-center p-1 h-[48px] overflow-hidden ${dock.shellRadius} ${dock.shellChrome}`}
        style={{
          backdropFilter: 'blur(26px) saturate(190%)',
          WebkitBackdropFilter: 'blur(26px) saturate(190%)',
          boxShadow:
            '0 8px 26px -14px rgba(16,15,14,0.18), inset 0 0.5px 0 rgba(255,255,255,0.28)',
        }}
      >
        {/* Ultra-faint top glass sheen */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${dock.shellRadius}`}
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, transparent 52%)',
          }}
        />
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative h-full ${dock.pillRadius} flex items-center justify-center gap-1.5 transition-colors duration-200 active:scale-[0.97] focus:outline-none cursor-pointer ${
                active
                  ? 'text-foreground drop-shadow-[0_1px_2px_rgba(246,245,242,0.65)] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]'
                  : 'text-foreground/66 hover:text-foreground drop-shadow-[0_1px_2px_rgba(246,245,242,0.55)] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="universe-dock-pill"
                  transition={{
                    type: 'spring',
                    stiffness: 460,
                    damping: 36,
                    mass: 0.7,
                  }}
                  aria-hidden="true"
                  className={`absolute inset-0 ${dock.pillRadius} ${dock.pillClass}`}
                />
              )}
              {active && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.72 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                  className="relative z-10 inline-flex items-center justify-center shrink-0"
                >
                  <UniverseGlassIcon tabId={tab.id} />
                </motion.span>
              )}
              <span
                className={`relative z-10 text-[13px] leading-none ${dock.labelClass} ${
                  active ? 'font-semibold' : 'font-medium pl-[0.06em]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
