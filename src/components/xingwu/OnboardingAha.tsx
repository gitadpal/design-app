import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  UNIVERSE_PROFILES,
  getUniverseProfile,
  type UniverseId,
  type UniverseProfile,
} from '../../data/seedUniverse';
import { PhoneBackMockup } from './PhoneBackMockup';

interface OnboardingAhaProps {
  universe: UniverseId;
  canCancel?: boolean;
  onCancel?: () => void;
  onSelectUniverse: (u: UniverseId) => void;
  onComplete: (u: UniverseId, opts?: { pairNow?: boolean }) => void;
}

const COPIES = [0, 1, 2] as const;
const CARD_WIDTH = 156;
const CARD_GAP = 12;
const STRIDE = CARD_WIDTH + CARD_GAP;

const HUD_CHAMFER_CLIP =
  'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)';

function DockTile({
  item,
  selected,
  onClick,
}: {
  item: UniverseProfile;
  selected: boolean;
  onClick: () => void;
}) {
  if (!selected) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.94 }}
        className="w-[156px] h-[52px] shrink-0 snap-center flex items-center justify-center px-3 rounded-[14px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.10] text-white/48 scale-[0.94] transition-all duration-[260ms]"
      >
        <span className="text-[13.5px] font-medium leading-none whitespace-nowrap truncate">
          {item.label}
        </span>
      </motion.button>
    );
  }

  if (item.id === 'gaming') {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.96 }}
        className="w-[156px] h-[52px] shrink-0 snap-center -translate-y-0.5 transition-all duration-[260ms]"
        style={{ filter: 'drop-shadow(0 10px 18px rgba(245,158,11,0.34))' }}
      >
        <div
          className="w-full h-full p-[1px]"
          style={{
            clipPath: HUD_CHAMFER_CLIP,
            background:
              'linear-gradient(135deg, rgba(245,158,11,0.92) 0%, rgba(245,158,11,0.35) 50%, rgba(16,185,129,0.78) 100%)',
          }}
        >
          <div
            className="w-full h-full flex items-center justify-center px-3 backdrop-blur-2xl"
            style={{
              clipPath: HUD_CHAMFER_CLIP,
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(245,158,11,0.28) 0%, transparent 70%), linear-gradient(180deg, rgba(10,14,20,0.82) 0%, rgba(10,14,20,0.72) 100%)',
              color: '#F4F7FB',
              fontFamily:
                '"Chakra Petch", "PingFang SC", "Helvetica Neue", sans-serif',
            }}
          >
            <span
              className="text-[13.5px] font-bold leading-none whitespace-nowrap truncate"
              style={{ letterSpacing: '0.1em', paddingLeft: '0.1em' }}
            >
              {item.label}
            </span>
          </div>
        </div>
      </motion.button>
    );
  }

  if (item.id === 'sport') {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.96 }}
        className="w-[156px] h-[52px] shrink-0 snap-center -translate-y-0.5 px-1 transition-all duration-[260ms]"
      >
        <div
          className="w-full h-full -skew-x-[10deg] rounded-[3px] backdrop-blur-2xl border border-white/55 border-l-[4px] border-l-[#DC2626] flex items-center justify-center px-3"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(246,249,252,0.84) 0%, rgba(224,231,240,0.62) 72%, rgba(220,38,38,0.18) 100%)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.75), 0 12px 24px -10px rgba(220,38,38,0.45)',
            color: '#0B1118',
            fontFamily: '"Oswald", "PingFang SC", "Helvetica Neue", sans-serif',
          }}
        >
          <span
            className="skew-x-[10deg] text-[13.5px] font-bold leading-none whitespace-nowrap truncate"
            style={{ letterSpacing: '0.06em' }}
          >
            {item.label}
          </span>
        </div>
      </motion.button>
    );
  }

  const surfaceMap: Record<
    Exclude<UniverseId, 'gaming' | 'sport'>,
    {
      className: string;
      style: React.CSSProperties;
      labelStyle: React.CSSProperties;
    }
  > = {
    music: {
      className: 'rounded-full',
      style: {
        backgroundImage:
          'radial-gradient(ellipse at 25% 0%, rgba(244,63,94,0.52), transparent 62%), radial-gradient(ellipse at 80% 100%, rgba(168,85,247,0.34), transparent 58%), linear-gradient(180deg, rgba(16,11,24,0.72) 0%, rgba(10,8,16,0.68) 100%)',
        border: '1px solid rgba(244,63,94,0.68)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.28), 0 12px 28px -8px rgba(244,63,94,0.58)',
        color: '#FFF6F8',
        fontFamily: '"Oswald", "PingFang SC", "Helvetica Neue", sans-serif',
      },
      labelStyle: { letterSpacing: '0.04em' },
    },
    cinema: {
      className: 'rounded-[2px]',
      style: {
        backgroundImage:
          'linear-gradient(135deg, rgba(224,159,62,0.24) 0%, rgba(16,13,10,0.72) 55%, rgba(224,159,62,0.14) 100%)',
        border: '1px solid rgba(224,159,62,0.68)',
        boxShadow:
          'inset 0 1px 0 rgba(255,236,198,0.28), 0 12px 26px -10px rgba(224,159,62,0.45)',
        color: '#F7EFE0',
        fontFamily:
          '"Cormorant Garamond", "Songti SC", "Noto Serif SC", Georgia, serif',
      },
      labelStyle: { letterSpacing: '0.1em', paddingLeft: '0.1em' },
    },
    anime: {
      className: 'rounded-[6px]',
      style: {
        backgroundImage:
          'linear-gradient(135deg, rgba(255,254,251,0.82) 0%, rgba(248,244,252,0.64) 100%)',
        border: '1.5px solid rgba(17,17,22,0.82)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.8), -2px 0 0 rgba(34,211,238,0.78), 2px 0 0 rgba(255,46,99,0.85), 0 12px 24px -10px rgba(255,46,99,0.45)',
        color: '#111116',
        fontFamily:
          '"Space Grotesk", "PingFang SC", "Hiragino Sans GB", sans-serif',
      },
      labelStyle: { letterSpacing: '0.02em' },
    },
    fashion: {
      className: 'rounded-none',
      style: {
        backgroundImage:
          'linear-gradient(135deg, rgba(255,254,252,0.84) 0%, rgba(242,238,232,0.64) 100%)',
        border: '1px solid rgba(255,255,255,0.85)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.9), 0 14px 30px -10px rgba(0,0,0,0.48)',
        color: '#0B0B0B',
        fontFamily:
          '"Playfair Display", "Songti SC", "Noto Serif SC", Georgia, serif',
      },
      labelStyle: {
        fontWeight: 500,
        letterSpacing: '0.2em',
        paddingLeft: '0.2em',
      },
    },
    public: {
      className: 'rounded-none',
      style: {
        backgroundImage:
          'linear-gradient(180deg, rgba(248,244,235,0.88) 0%, rgba(235,227,210,0.72) 100%)',
        borderTop: '3px solid #B91C1C',
        borderRight: '1px solid rgba(16,25,38,0.22)',
        borderBottom: '1px solid rgba(16,25,38,0.22)',
        borderLeft: '1px solid rgba(16,25,38,0.22)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.75), 0 12px 26px -10px rgba(185,28,28,0.38)',
        color: '#0E1726',
        fontFamily:
          '"Playfair Display", "Songti SC", "Noto Serif SC", Georgia, serif',
      },
      labelStyle: {
        fontWeight: 700,
        letterSpacing: '0.12em',
        paddingLeft: '0.12em',
      },
    },
  };

  const config = surfaceMap[item.id];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={`w-[156px] h-[52px] shrink-0 snap-center flex items-center justify-center px-3 -translate-y-0.5 backdrop-blur-2xl transition-all duration-[260ms] ${config.className}`}
      style={config.style}
    >
      <span
        className="text-[13.5px] font-bold leading-none whitespace-nowrap truncate"
        style={config.labelStyle}
      >
        {item.label}
      </span>
    </motion.button>
  );
}

export function OnboardingAha({
  universe,
  canCancel,
  onCancel,
  onSelectUniverse,
  onComplete,
}: OnboardingAhaProps) {
  const [act, setAct] = useState<'pick' | 'reveal'>('pick');
  const [developKey, setDevelopKey] = useState(1);
  const [justLit, setJustLit] = useState(false);
  const [revealReady, setRevealReady] = useState(false);

  const total = UNIVERSE_PROFILES.length;
  const cycleWidth = total * STRIDE;
  const activeIndex = Math.max(
    0,
    UNIVERSE_PROFILES.findIndex((u) => u.id === universe),
  );
  const profile = getUniverseProfile(universe);
  const ctaTextColor =
    universe === 'cinema' || universe === 'gaming' ? '#0A0B0F' : '#FFFFFF';

  const dockRef = useRef<HTMLDivElement | null>(null);
  const currentSlotRef = useRef<number>(total + activeIndex);
  const normalizeTimerRef = useRef<number | null>(null);

  const getCenteredScrollLeft = (slot: number, el: HTMLDivElement) =>
    slot * STRIDE - (el.clientWidth - CARD_WIDTH) / 2;

  const scheduleNormalize = () => {
    if (normalizeTimerRef.current !== null) {
      window.clearTimeout(normalizeTimerRef.current);
    }
    normalizeTimerRef.current = window.setTimeout(() => {
      const el = dockRef.current;
      if (!el) return;
      let nextLeft = el.scrollLeft;
      let slotShift = 0;

      if (nextLeft < 0.5 * cycleWidth) {
        nextLeft += cycleWidth;
        slotShift = total;
      } else if (nextLeft > 1.8 * cycleWidth) {
        nextLeft -= cycleWidth;
        slotShift = -total;
      }

      if (slotShift !== 0) {
        el.scrollLeft = nextLeft;
        currentSlotRef.current += slotShift;
      } else {
        currentSlotRef.current = Math.round(
          (el.scrollLeft + (el.clientWidth - CARD_WIDTH) / 2) / STRIDE,
        );
      }
      const normalizedIdx = ((currentSlotRef.current % total) + total) % total;
      const centered = UNIVERSE_PROFILES[normalizedIdx];
      if (centered && centered.id !== universe) {
        onSelectUniverse(centered.id);
      }
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (normalizeTimerRef.current !== null) {
        window.clearTimeout(normalizeTimerRef.current);
      }
    };
  }, []);

  // Center dock immediately when entering Act 1 so leading & tail cards peek on both sides
  useEffect(() => {
    if (act !== 'pick') return;

    const frame = window.requestAnimationFrame(() => {
      const el = dockRef.current;
      if (!el) return;
      const targetSlot = total + activeIndex;
      currentSlotRef.current = targetSlot;
      el.scrollLeft = getCenteredScrollLeft(targetSlot, el);
    });

    return () => window.cancelAnimationFrame(frame);
    // Intentionally only snap immediately on mount or returning to 'pick'
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [act]);

  useEffect(() => {
    if (act !== 'reveal') return;
    setRevealReady(false);
    setJustLit(true);
    const t1 = window.setTimeout(() => setJustLit(false), 1250);
    const t2 = window.setTimeout(() => setRevealReady(true), 1080);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [act, developKey]);

  const scrollSlotToCenter = (slot: number) => {
    const el = dockRef.current;
    if (!el) return;
    currentSlotRef.current = slot;
    el.scrollTo({
      left: getCenteredScrollLeft(slot, el),
      behavior: 'smooth',
    });
    scheduleNormalize();
  };

  const handleDockSelect = (slotIdx: number, id: UniverseId) => {
    onSelectUniverse(id);
    scrollSlotToCenter(slotIdx);
  };

  const handleEnterReveal = () => {
    setDevelopKey((k) => k + 1);
    setAct('reveal');
  };

  return (
    <div
      data-universe={universe}
      className="fixed inset-0 z-50 w-full h-full flex flex-col justify-between overflow-hidden select-none bg-[#06070B] text-[#F8F7F4]"
    >
      {/* Immersive Single-Image Full-Bleed Stage (100% scaled-container coverage, no duplicated layers) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={profile.flagshipCard.imageUrl}
              alt={profile.label}
              className="h-full w-full object-cover object-[50%_20%]"
              draggable={false}
            />
          </motion.div>
        </AnimatePresence>

        {/* Progressive in-place blurred glass over lower dock (or uniform dark blur in Act 2) */}
        {act === 'pick' ? (
          <div
            className="absolute inset-x-0 bottom-0 h-[52%] backdrop-blur-2xl"
            style={{
              maskImage:
                'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.58) 38%, black 72%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.58) 38%, black 72%)',
            }}
          />
        ) : (
          <div className="absolute inset-0 backdrop-blur-3xl bg-[#06070B]/68" />
        )}

        {/* Subtle radial accent bloom & cinematic full-height readability scrim */}
        <motion.div
          animate={{
            background:
              act === 'reveal'
                ? `radial-gradient(circle at 50% 48%, ${profile.accentHex}2C 0%, transparent 56%)`
                : `radial-gradient(circle at 50% 62%, ${profile.accentHex}34 0%, transparent 60%)`,
          }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              act === 'reveal'
                ? 'radial-gradient(ellipse at center, transparent 36%, rgba(6,7,11,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(6,7,11,0.34) 0%, transparent 18%, transparent 45%, rgba(6,7,11,0.56) 68%, rgba(6,7,11,0.92) 88%, rgba(6,7,11,0.98) 100%)',
          }}
        />

        <div className="paper-grain absolute inset-0" />
      </div>

      {/* Whisper-minimal top typographic watermark (zero badges, non-skippable) */}
      <header className="relative z-20 px-6 pt-5 flex items-center justify-between pointer-events-none shrink-0">
        <span className="font-mono-tech text-[10px] tracking-[0.26em] uppercase text-white/60 drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
          星坞 · XINGWU
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-white/55 drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
            {act === 'pick'
              ? `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
              : '显影 · 02'}
          </span>
          {canCancel && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="pointer-events-auto px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] text-white/85 hover:bg-white/20 transition-colors"
            >
              关闭
            </button>
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {act === 'pick' ? (
          <motion.main
            key="act-pick"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 flex-1 flex flex-col justify-end px-4 pb-5 min-h-0"
          >
            {/* Lower-Third Concise Title & Basic Current Hero Info */}
            <div className="mt-auto px-1 mb-2.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={profile.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="font-display text-[25px] font-bold leading-tight tracking-tight text-[#F8F7F4] whitespace-nowrap truncate drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">
                    {profile.onboardingTitle}
                  </h1>
                  <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-white/78">
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: profile.accentHex }}
                    />
                    <span className="truncate">{profile.flagshipCard.subject}</span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Seamlessly Loopable First-Principles Theme Dock */}
            <div className="space-y-3 shrink-0">
              <div
                ref={dockRef}
                onScroll={scheduleNormalize}
                className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 py-3"
                style={{
                  maskImage:
                    'linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)',
                }}
              >
                {COPIES.flatMap((copyIdx) =>
                  UNIVERSE_PROFILES.map((item, idx) => {
                    const slotIdx = copyIdx * total + idx;
                    return (
                      <DockTile
                        key={`${copyIdx}-${item.id}`}
                        item={item}
                        selected={item.id === universe}
                        onClick={() => handleDockSelect(slotIdx, item.id)}
                      />
                    );
                  }),
                )}
              </div>

              <button
                type="button"
                onClick={handleEnterReveal}
                className="w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 shadow-xl active:scale-[0.985] transition-transform"
                style={{
                  backgroundColor: profile.accentHex,
                  color: ctaTextColor,
                }}
              >
                <span>进入 {profile.label} 主场</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.main>
        ) : (
          <motion.main
            key="act-reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            className="relative z-10 flex-1 flex flex-col justify-between min-h-0 overflow-hidden"
          >
            {/* Sleek single-line casting status right below minimal top bar */}
            <div className="relative z-20 px-6 pt-2 flex items-center justify-center gap-2 text-[12px] text-white/80 shrink-0">
              <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
                {!revealReady && (
                  <span
                    className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
                    style={{ backgroundColor: profile.accentHex }}
                  />
                )}
                <span
                  className="relative inline-flex h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: profile.accentHex }}
                />
              </span>
              <span className="truncate font-mono-tech tracking-wide">
                {revealReady
                  ? '显影完成 · 轻触画面重播'
                  : `正在显影 · ${profile.flagshipCard.subject}`}
              </span>
            </div>

            {/* Giant Edge-Tucked Out-of-Screen Case Stage Focusing Eye on Large Poster */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex-1 w-full min-h-0 flex items-center justify-center overflow-hidden"
            >
              <PhoneBackMockup
                card={profile.flagshipCard}
                variant="immersive"
                caseTone="dark"
                accentHex={profile.accentHex}
                widthPx={760}
                developKey={developKey}
                justLit={justLit}
                onTap={() => setDevelopKey((k) => k + 1)}
              />
            </motion.div>

            {/* Anchored Bottom Controls Over Soft Scrim */}
            <div
              className="relative z-20 w-full px-5 pb-5 pt-4 space-y-2 shrink-0"
              style={{
                background:
                  'linear-gradient(180deg, transparent 0%, rgba(6,7,11,0.72) 45%, rgba(6,7,11,0.94) 100%)',
              }}
            >
              {!canCancel ? (
                <>
                  <button
                    type="button"
                    onClick={() => onComplete(universe, { pairNow: true })}
                    className="w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 shadow-xl active:scale-[0.985] transition-transform"
                    style={{
                      backgroundColor: profile.accentHex,
                      color: ctaTextColor,
                    }}
                  >
                    <span>配对我的星坞背屏</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onComplete(universe, { pairNow: false })}
                    className="w-full h-11 rounded-2xl border border-white/25 bg-white/[0.08] text-[13px] font-medium text-[#F8F7F4] hover:bg-white/[0.14] transition-colors"
                  >
                    先虚拟体验 · 进入 {profile.label}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onComplete(universe, { pairNow: false })}
                  className="w-full h-12 rounded-2xl font-medium text-[14px] flex items-center justify-center gap-2 shadow-xl active:scale-[0.985] transition-transform"
                  style={{
                    backgroundColor: profile.accentHex,
                    color: ctaTextColor,
                  }}
                >
                  <span>
                    {revealReady ? `开启 ${profile.label}` : '正在显影 · 立即开启'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setAct('pick')}
                className="w-full h-9 text-[12.5px] text-white/65 hover:text-white transition-colors"
              >
                返回重选主场领域
              </button>
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
