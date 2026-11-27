import type { ReactNode, RefObject } from 'react';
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
  const lightThemePoster = palette.isLight;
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
      aria-label="打开此刻画幅实况"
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
  onOpenNowSheet: () => void;
  onOpenUniverseSwitcher: () => void;
}

export function UniverseMasthead({
  universe,
  currentDisplay,
  isLive,
  unseenCount,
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
      className="inline-flex items-center gap-1.5 px-2.5 h-7 u-btn-ghost bg-card/75 text-[11px] font-medium text-foreground hover:bg-soft-2 transition-colors shrink-0"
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
              <h1 className="font-editorial text-[22px] text-foreground tracking-tight shrink-0">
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
                <h1 className="font-editorial text-[22px] text-foreground tracking-[0.14em] shrink-0">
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
          <div className="flex items-center justify-between gap-2 pb-1 border-b-2 border-foreground">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 bg-signal-red text-white font-mono text-[9px] font-bold tracking-wider -rotate-2 border border-foreground shadow-[2px_2px_0_var(--foreground)] shrink-0">
                VOL.07
              </span>
              <h1 className="font-editorial text-[22px] text-foreground tracking-tight shrink-0">
                星坞
              </h1>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );

      case 'sport':
        return (
          <div className="space-y-2">
            <div className="h-[3px] w-full flex">
              <div className="flex-[2] bg-signal-red" />
              <div className="flex-1 bg-foreground" />
              <div className="flex-1 bg-pine-accent" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-editorial text-[22px] text-foreground tracking-tight shrink-0">
                  星坞
                </h1>
                {switcherPill}
              </div>
              {renderRightCluster()}
            </div>
          </div>
        );

      case 'gaming':
        return (
          <div className="relative px-2.5 py-1.5 border border-signal-red/35 bg-card/70">
            <span aria-hidden className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-signal-red" />
            <span aria-hidden className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-signal-red" />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-editorial text-xl text-foreground tracking-wide shrink-0">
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
            <div className="flex items-center justify-between border-y border-foreground/25 py-0.5 font-mono text-[8.5px] tracking-[0.2em] text-soft-2 uppercase">
              <span>THE XINGWU PRESS</span>
              <span className="text-signal-red font-bold">VOL. XXVI · NO. 11</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-editorial text-[22px] text-foreground tracking-[0.06em] shrink-0">
                  星坞
                </h1>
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
              <h1 className="font-editorial text-[22px] tracking-[0.18em] text-foreground shrink-0">
                星 坞
              </h1>
              {switcherPill}
            </div>
            {renderRightCluster()}
          </div>
        );
    }
  };

  return (
    <header className="sticky top-0 z-20 px-4 pt-3 pb-2.5 bg-glass-2 backdrop-blur-md hairline-fade-b">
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
  if (stages.length === 0) return null;
  const safeIdx = Math.min(activeIdx, Math.max(0, stages.length - 1));

  const renderSlide = (stage: BigStageEvent, idx: number) => {
    const numStr = String(idx + 1).padStart(2, '0');
    const totalStr = String(stages.length).padStart(2, '0');

    if (universe === 'cinema') {
      return (
        <div
          key={stage.id}
          className="relative w-full shrink-0 snap-center h-[528px] overflow-hidden bg-[#080706] text-[#F4EFE6]"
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
                'linear-gradient(180deg, rgba(8,7,6,0.48) 0%, transparent 22%, transparent 44%, rgba(8,7,6,0.72) 72%, #080706 100%)',
            }}
          />

          {/* Top Minimal Screening Indicator */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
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
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => onOpenStage(stage)}
                className="u-btn-primary flex-[1.4] py-3 bg-[#E0A44A] text-[#080706] text-xs font-semibold tracking-[0.16em] uppercase hover:opacity-95"
              >
                进入放映现场
              </button>
              <button
                onClick={() => onPreviewDevelop(stage.card)}
                className="flex-1 py-3 border border-[#E0A44A]/45 bg-black/40 backdrop-blur-md text-[#F4EFE6] text-xs font-medium tracking-wider hover:bg-black/55"
              >
                快速显影
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'anime') {
      return (
        <div key={stage.id} className="w-full shrink-0 snap-center p-3.5 bg-background">
          <div className="relative h-[512px] rounded-[4px] overflow-hidden border-2 border-foreground shadow-[4px_4px_0_var(--foreground)] bg-[#111116]">
            <img
              src={stage.card.imageUrl}
              alt={stage.title}
              className="w-full h-full object-cover object-center select-none"
              draggable={false}
            />
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(17,17,22,0.45) 0%, rgba(17,17,22,0) 35%, rgba(17,17,22,0.92) 100%)',
              }}
            />

            {/* Tilted Risograph Badge */}
            <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
              <span className="px-2.5 py-1 bg-signal-red text-white font-mono text-[10px] font-bold tracking-wider -rotate-2 border-[1.5px] border-[#111116] shadow-[2px_2px_0_#111116]">
                ★ STAGE {numStr} / {totalStr}
              </span>
              <span className="px-2.5 py-1 bg-[#FCFBF7] text-[#111116] font-mono text-[9.5px] font-bold border-[1.5px] border-[#111116] shadow-[2px_2px_0_#FF2E63]">
                {stage.liveStat}
              </span>
            </div>

            <div className="absolute inset-x-4 bottom-4 space-y-3 text-[#FCFBF7]">
              <div className="inline-block px-2 py-0.5 bg-signal-red text-white font-mono text-[9.5px] font-bold tracking-[0.18em]">
                {stage.kicker}
              </div>
              <h2 className="font-editorial text-[23px] font-extrabold leading-[1.2] truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-white/85 leading-relaxed line-clamp-2">
                {stage.subtitle}
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => onOpenStage(stage)}
                  className="u-btn-primary flex-[1.4] py-3 bg-[#FCFBF7] text-[#111116] text-xs font-bold tracking-[0.12em]"
                >
                  进入主舞台 ✦
                </button>
                <button
                  onClick={() => onPreviewDevelop(stage.card)}
                  className="flex-1 py-3 rounded-[3px] border-2 border-[#FCFBF7] bg-black/55 text-[#FCFBF7] text-xs font-bold tracking-wider"
                >
                  快速显影
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'public') {
      return (
        <div key={stage.id} className="w-full shrink-0 snap-center p-2.5 bg-background">
          <div className="p-[3px] bg-signal-red">
            <div className="relative h-[516px] overflow-hidden border border-background bg-[#0D1219]">
              <img
                src={stage.card.imageUrl}
                alt={stage.title}
                className="w-full h-full object-cover object-center select-none"
                draggable={false}
              />
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-28 pointer-events-none"
                style={{
                  background: 'linear-gradient(180deg, rgba(13,18,25,0.82) 0%, transparent 100%)',
                }}
              />
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-72 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(13,18,25,0.72) 45%, rgba(13,18,25,0.97) 100%)',
                }}
              />

              {/* Classic TIME-style Cover Banner */}
              <div className="absolute top-3.5 inset-x-4 flex items-center justify-between border-b border-white/30 pb-2 text-[#EFECE4]">
                <span className="font-editorial text-xs font-bold tracking-[0.2em] uppercase">
                  时代封面 · COVER {numStr}
                </span>
                <span className="px-2 py-0.5 bg-signal-red text-white font-mono text-[9px] tracking-[0.16em]">
                  {stage.liveStat}
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-5 space-y-3 text-[#EFECE4]">
                <p className="editorial-kicker text-signal-red border-l-2 border-signal-red pl-2">
                  {stage.kicker}
                </p>
                <h2 className="font-editorial text-[23px] font-bold leading-[1.2] truncate">
                  {stage.title}
                </h2>
                <p className="text-xs text-white/80 leading-relaxed line-clamp-2 border-t border-white/20 pt-2">
                  {stage.subtitle}
                </p>
                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => onOpenStage(stage)}
                    className="u-btn-primary flex-[1.4] py-3 bg-[#F6F2E9] text-[#101926] text-xs font-bold tracking-[0.14em]"
                  >
                    阅读档案并点亮
                  </button>
                  <button
                    onClick={() => onPreviewDevelop(stage.card)}
                    className="flex-1 py-3 border border-white/45 bg-black/45 text-[#EFECE4] text-xs font-medium tracking-wider"
                  >
                    快速显影
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'gaming') {
      return (
        <div key={stage.id} className="w-full shrink-0 snap-center p-2.5 bg-background">
          <div className="relative h-[518px] overflow-hidden border border-signal-red/40 bg-[#090B0E]">
            <img
              src={stage.card.imageUrl}
              alt={stage.title}
              className="w-full h-full object-cover object-center select-none"
              draggable={false}
            />
            <div aria-hidden className="hud-sweep absolute inset-0 pointer-events-none" />
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(9,11,14,0.68) 0%, rgba(9,11,14,0) 35%, rgba(9,11,14,0.95) 100%)',
              }}
            />

            {/* 4-Corner Tactical Reticle Brackets */}
            <span aria-hidden className="absolute top-2.5 left-2.5 w-5 h-5 border-t-2 border-l-2 border-signal-red pointer-events-none" />
            <span aria-hidden className="absolute top-2.5 right-2.5 w-5 h-5 border-t-2 border-r-2 border-signal-red pointer-events-none" />
            <span aria-hidden className="absolute bottom-2.5 left-2.5 w-5 h-5 border-b-2 border-l-2 border-signal-red pointer-events-none" />
            <span aria-hidden className="absolute bottom-2.5 right-2.5 w-5 h-5 border-b-2 border-r-2 border-signal-red pointer-events-none" />

            <div className="absolute top-4 inset-x-5 flex items-center justify-between text-[#EEF2F6]">
              <span className="font-mono text-[9.5px] tracking-[0.2em] text-signal-red">
                SEC-{numStr}/{totalStr} // LOCKED
              </span>
              <span className="px-2 py-0.5 bg-black/70 border border-signal-red/45 font-mono text-[9.5px] text-signal-red">
                {stage.liveStat}
              </span>
            </div>

            <div className="absolute inset-x-5 bottom-5 space-y-3 text-[#EEF2F6]">
              <p className="font-mono text-[9.5px] tracking-[0.22em] text-signal-red uppercase">
                [ {stage.kicker} ]
              </p>
              <h2 className="font-editorial text-[23px] font-bold leading-[1.2] tracking-wide truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
                {stage.subtitle}
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => onOpenStage(stage)}
                  className="u-btn-primary flex-[1.4] py-3 bg-signal-red text-[#090B0E] text-xs font-mono font-bold uppercase hover:opacity-95"
                >
                  DEPLOY // 进入赛场
                </button>
                <button
                  onClick={() => onPreviewDevelop(stage.card)}
                  className="flex-1 py-3 border border-white/35 bg-black/50 text-[#EEF2F6] text-xs font-mono uppercase hover:bg-black/70"
                >
                  快速显影
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'sport') {
      return (
        <div key={stage.id} className="w-full shrink-0 snap-center bg-[#0A0E14] text-[#F1F5F9]">
          {/* Top Digital Scoreboard Bar */}
          <div className="px-4 py-1.5 bg-foreground text-background flex items-center justify-between font-mono text-[10px] font-bold tracking-wider">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
              MATCHDAY LIVE
            </span>
            <span>{stage.liveStat}</span>
            <span>{numStr} / {totalStr}</span>
          </div>

          <div className="relative h-[502px] overflow-hidden">
            <img
              src={stage.card.imageUrl}
              alt={stage.title}
              className="w-full h-full object-cover object-center select-none"
              draggable={false}
            />
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,14,20,0.20) 0%, rgba(10,14,20,0.58) 52%, rgba(10,14,20,0.96) 100%)',
              }}
            />

            {/* Giant Outlined Jersey Numeral Watermark (Latin digits italic only) */}
            <div
              aria-hidden
              className="absolute right-3 bottom-32 font-editorial text-[134px] font-bold italic leading-none select-none pointer-events-none"
              style={{
                color: 'transparent',
                WebkitTextStroke: '1.5px rgba(255,255,255,0.22)',
              }}
            >
              {numStr}
            </div>

            <div className="absolute inset-x-4 bottom-5 space-y-3">
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-signal-red uppercase">
                {stage.kicker}
              </p>
              <h2 className="font-editorial text-[23px] font-bold leading-[1.2] tracking-tight truncate">
                {stage.title}
              </h2>
              <p className="text-xs text-white/80 leading-relaxed line-clamp-2">
                {stage.subtitle}
              </p>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => onOpenStage(stage)}
                  className="u-btn-primary flex-[1.4] py-3 bg-[#F1F5F9] text-[#0A0E14] text-xs font-bold uppercase"
                >
                  集结主队看台
                </button>
                <button
                  onClick={() => onPreviewDevelop(stage.card)}
                  className="flex-1 py-3 border border-white/40 bg-black/45 text-white text-xs font-bold tracking-wider"
                >
                  快速显影
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (universe === 'music') {
      return (
        <div key={stage.id} className="relative w-full shrink-0 snap-center h-[535px] overflow-hidden bg-[#09080D]">
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-center select-none"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-32 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(9,8,13,0.72) 0%, transparent 100%)' }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-72 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(9,8,13,0.68) 46%, #09080D 100%)',
            }}
          />

          <div className="absolute top-4 inset-x-4 flex items-center justify-between text-[#F7F5F2]">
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
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => onOpenStage(stage)}
                className="u-btn-primary flex-[1.4] py-3 bg-[#F7F5F2] text-[#09080D] text-xs font-bold tracking-[0.12em] uppercase hover:opacity-95"
              >
                进入演出现场
              </button>
              <button
                onClick={() => onPreviewDevelop(stage.card)}
                className="flex-1 py-3 rounded-full border border-white/40 bg-black/45 backdrop-blur-sm text-[#F7F5F2] text-xs font-medium tracking-wider"
              >
                快速显影
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Fashion — Parisian Museum Gallery Plate with Archival Passe-Partout
    return (
      <div key={stage.id} className="w-full shrink-0 snap-center p-3.5 bg-background">
        <div className="relative h-[512px] overflow-hidden border border-border bg-[#080808]">
          <img
            src={stage.card.imageUrl}
            alt={stage.title}
            className="w-full h-full object-cover object-center select-none"
            draggable={false}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-28 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(8,8,8,0.62) 0%, transparent 100%)' }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-72 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.62) 48%, rgba(8,8,8,0.96) 100%)',
            }}
          />

          <div className="absolute top-4 inset-x-4 flex items-center justify-between text-[#F5F5F3]">
            <span className="font-editorial text-xs italic tracking-[0.16em] text-white/85">
              Plate N° {numStr}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black/50 backdrop-blur-sm border border-white/15 font-mono text-[9.5px] tracking-[0.16em]">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red" />
              {stage.liveStat}
            </span>
          </div>

          <div className="absolute inset-x-4 bottom-5 space-y-3 text-[#F5F5F3]">
            <p className="editorial-kicker text-signal-red">{stage.kicker}</p>
            <h2 className="font-editorial text-[23px] font-bold leading-[1.2] tracking-tight truncate">
              {stage.title}
            </h2>
            <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
              {stage.subtitle}
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => onOpenStage(stage)}
                className="u-btn-primary flex-[1.4] py-3 bg-[#F5F5F3] text-[#080808] text-xs font-medium uppercase hover:opacity-90"
              >
                进入主舞台
              </button>
              <button
                onClick={() => onPreviewDevelop(stage.card)}
                className="flex-1 py-3 border border-white/40 bg-black/35 backdrop-blur-sm text-[#F5F5F3] text-xs font-medium tracking-wider"
              >
                快速显影
              </button>
            </div>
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

      {/* Native Pagination Bar */}
      <div className="px-4 py-2.5 flex items-center gap-2 u-divider bg-background">
        {stages.map((st, idx) => {
          const active = idx === safeIdx;
          return (
            <button
              key={st.id}
              onClick={() => onJump(idx)}
              aria-label={`切换到 ${st.stageCode}`}
              className="flex-1 py-1 group text-left"
            >
              <div
                className={`transition-all ${
                  universe === 'sport' || universe === 'anime' ? 'h-[3px]' : 'h-[2px]'
                } ${
                  active
                    ? 'bg-signal-red'
                    : 'bg-foreground/15 group-hover:bg-foreground/35'
                }`}
              />
              <span
                className={`block mt-1 font-mono text-[9px] tracking-widest ${
                  active ? 'text-foreground font-semibold' : 'text-soft-4'
                }`}
              >
                {universe === 'cinema' ? `PROGRAM 0${idx + 1}` : `0${idx + 1}`}
              </span>
            </button>
          );
        })}
      </div>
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
      <div className="border-t-2 border-b border-foreground py-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <p className="editorial-kicker text-signal-red truncate">
            SECTION {indexLabel} · {kicker}
          </p>
          <h2 className="font-editorial text-xl font-bold mt-0.5 truncate">{title}</h2>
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
      <div className="border-b-2 border-foreground pb-2.5 flex items-end justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 bg-foreground text-background font-mono text-[9.5px] font-bold shrink-0">
            CH.{indexLabel}
          </span>
          <div className="min-w-0">
            <p className="editorial-kicker text-signal-red leading-none truncate">{kicker}</p>
            <h2 className="font-editorial text-xl font-extrabold mt-0.5 leading-tight truncate">{title}</h2>
          </div>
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
      <div className="border-b-2 border-foreground/20 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="border-l-[3px] border-signal-red pl-2.5 min-w-0">
          <p className="editorial-kicker text-signal-red truncate">{kicker}</p>
          <h2 className="font-editorial text-xl font-bold uppercase mt-0.5 leading-tight truncate">{title}</h2>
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
      <div className="border-b border-dashed border-signal-red/35 pb-2.5 flex items-end justify-between gap-2.5">
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] tracking-[0.2em] text-signal-red uppercase truncate">
            [{indexLabel}] // {kicker}
          </p>
          <h2 className="font-editorial text-xl mt-0.5 tracking-wide truncate">{title}</h2>
        </div>
        {actionSlot ?? (
          rightMeta && (
            <span className="font-mono text-[10px] text-signal-red shrink-0">{rightMeta}</span>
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

  // Fashion default
  return (
    <div className="hairline-fade-b pb-2.5 flex items-end justify-between gap-2.5">
      <div className="min-w-0">
        <p className="editorial-kicker text-signal-red truncate">{kicker}</p>
        <h2 className="font-editorial text-xl font-bold mt-0.5 truncate">{title}</h2>
      </div>
      {actionSlot ?? (
        rightMeta && <span className="font-mono text-[10px] text-soft-3 shrink-0">{rightMeta}</span>
      )}
    </div>
  );
}

function CinemaGlassIcon({ tabId }: { tabId: string }) {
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
        strokeOpacity={0.38}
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
  isScrolling,
}: UniverseBottomNavProps<T>) {
  if (universe === 'music') {
    return (
      <nav aria-label="主导航" className="fixed bottom-2.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[424px] z-30">
        <div className="rounded-full bg-glass-2 backdrop-blur-xl border border-glass shadow-xl grid grid-cols-4 px-2 py-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-full transition-all ${
                  active ? 'bg-signal-red text-white shadow-sm' : 'text-soft-3 hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.7} />
                <span className="font-editorial text-[10px] tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  if (universe === 'anime') {
    return (
      <nav aria-label="主导航" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30 bg-background border-t-2 border-foreground">
        <div className="grid grid-cols-4 px-3 py-2 gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-[3px] transition-all ${
                  active
                    ? 'bg-signal-red text-white border-[1.5px] border-foreground shadow-[2px_2px_0_var(--foreground)] -translate-y-0.5'
                    : 'text-soft-2 hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.7} />
                <span className="font-editorial text-[10.5px] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  if (universe === 'sport') {
    return (
      <nav aria-label="主导航" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30 bg-card border-t-2 border-foreground/20">
        <div className="grid grid-cols-4 px-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors ${
                  active ? 'text-foreground' : 'text-soft-4 hover:text-foreground'
                }`}
              >
                {active && (
                  <span aria-hidden className="absolute top-0 inset-x-3 h-[3px] bg-signal-red" />
                )}
                <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.6} />
                <span className="font-editorial text-[11px] font-bold uppercase">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  if (universe === 'gaming') {
    return (
      <nav aria-label="主导航" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30 bg-card/95 backdrop-blur-md border-t border-signal-red/35">
        <div className="grid grid-cols-4 px-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors ${
                  active ? 'text-signal-red' : 'text-soft-3 hover:text-foreground'
                }`}
              >
                {active && (
                  <span aria-hidden className="absolute top-0 inset-x-4 h-[2px] bg-signal-red" />
                )}
                <Icon className="w-4 h-4" strokeWidth={active ? 2.1 : 1.6} />
                <span className="font-mono text-[10px] tracking-wider uppercase">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  if (universe === 'public') {
    return (
      <nav aria-label="主导航" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30 bg-card border-t-[3px] border-double border-foreground/45">
        <div className="grid grid-cols-4 px-3 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
                  active ? 'text-foreground' : 'text-soft-4 hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2 : 1.5} />
                <span
                  className={`font-editorial text-[11px] tracking-[0.12em] ${
                    active ? 'border-b-2 border-signal-red pb-0.5 font-bold' : ''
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

  if (universe === 'cinema') {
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
          className="pointer-events-auto relative grid grid-cols-4 items-center p-1 h-[48px] rounded-full overflow-hidden bg-white/[0.10] dark:bg-black/[0.14]"
          style={{
            backdropFilter: 'blur(26px) saturate(190%)',
            WebkitBackdropFilter: 'blur(26px) saturate(190%)',
            boxShadow:
              '0 8px 26px -14px rgba(16,15,14,0.16), inset 0 0.5px 0 rgba(255,255,255,0.28)',
          }}
        >
          {/* Ultra-faint top glass sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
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
                className={`relative h-full rounded-full flex items-center justify-center gap-1.5 transition-colors duration-200 active:scale-[0.97] focus:outline-none cursor-pointer ${
                  active
                    ? 'text-foreground'
                    : 'text-foreground/62 hover:text-foreground drop-shadow-[0_1px_2px_rgba(246,245,242,0.45)] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cinema-dock-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 460,
                      damping: 36,
                      mass: 0.7,
                    }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/[0.26] dark:bg-[#F4EFE6]/[0.11] backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(16,15,14,0.16),inset_0_0.5px_0_rgba(255,255,255,0.62)] dark:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.45),inset_0_0.5px_0_rgba(255,255,255,0.20)]"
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
                    <CinemaGlassIcon tabId={tab.id} />
                  </motion.span>
                )}
                <span
                  className={`relative z-10 text-[13px] leading-none tracking-[0.12em] ${
                    active ? 'font-semibold' : 'font-medium pl-[0.12em]'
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

  // Fashion — Edge-less masked gallery veil
  return (
    <nav aria-label="主导航" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[448px] z-30">
      <div
        aria-hidden="true"
        className="absolute inset-0 -top-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, var(--nav-grad-mid) 42%, var(--nav-grad-end) 100%)',
          backdropFilter: isScrolling ? undefined : 'blur(18px)',
          WebkitBackdropFilter: isScrolling ? undefined : 'blur(18px)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 20%, rgba(0,0,0,0.64) 45%, black 75%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.22) 20%, rgba(0,0,0,0.64) 45%, black 75%, black 100%)',
          transition: 'backdrop-filter 220ms ease',
        }}
      />
      <div className="relative grid grid-cols-4 px-3 pt-1.5 pb-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 transition-all duration-200 active:scale-[0.96] focus:outline-none ${
                active ? 'text-foreground' : 'text-soft-4 hover:text-foreground'
              }`}
            >
              <Icon className="relative w-4.5 h-4.5" strokeWidth={active ? 2.1 : 1.6} />
              <span className="relative font-editorial text-[11px] font-medium tracking-[0.12em]">
                {tab.label}
              </span>
              {active && <span aria-hidden="true" className="w-1 h-1 rounded-full bg-signal-red" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
