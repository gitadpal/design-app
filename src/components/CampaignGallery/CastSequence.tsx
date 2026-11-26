import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Nfc, Check } from 'lucide-react';
import type { GalleryCampaign } from '../../data/galleryCampaigns';
import { CATEGORIES } from './campaignCategories';
import { formatPayout } from './formatPayout';
import { useDitheredImage } from './dither';

interface CastSequenceProps {
  campaign: GalleryCampaign;
  frameImage: string;
  payout?: number;
  onCancel: () => void;
  onComplete: () => void;
}

type Beat = 'A' | 'B' | 'C';
const T_B_START = 200;
const T_COMMIT = 600;
const T_HANDOFF_AFTER_COMMIT = 1400;

export function CastSequence({ campaign, frameImage, payout, onCancel, onComplete }: CastSequenceProps) {
  const category = CATEGORIES[campaign.category];
  const [beat, setBeat] = useState<Beat>('A');
  const [pressing, setPressing] = useState(false);
  const [hapticPulse, setHapticPulse] = useState(false);
  const pressStartedRef = useRef<number | null>(null);
  const committedRef = useRef(false);
  const beatTimersRef = useRef<number[]>([]);
  const ditherActive = pressing || beat === 'C';
  const ditheredSrc = useDitheredImage(frameImage, ditherActive);

  const clearTimers = () => {
    beatTimersRef.current.forEach((t) => window.clearTimeout(t));
    beatTimersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const fireCommit = () => {
    committedRef.current = true;
    setHapticPulse(true);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { (navigator as any).vibrate?.([18, 30, 18]); } catch {}
    }
    window.setTimeout(() => setHapticPulse(false), 240);
    setBeat('C');
    beatTimersRef.current.push(
      window.setTimeout(() => onComplete(), T_HANDOFF_AFTER_COMMIT),
    );
  };

  const beginPress = () => {
    committedRef.current = false;
    pressStartedRef.current = Date.now();
    setPressing(true);
    setBeat('A');
    setHapticPulse(false);
    clearTimers();
    beatTimersRef.current = [
      window.setTimeout(() => setBeat('B'), T_B_START),
      window.setTimeout(fireCommit, T_COMMIT),
    ];
  };

  const endPress = () => {
    setPressing(false);

    if (!committedRef.current) {
      clearTimers();
      setBeat('A');
    }
    pressStartedRef.current = null;
  };

  const scaleByBeat: Record<Beat, number> = { A: 1.0, B: 1.06, C: 1.04 };
  const chromeOpacityByBeat: Record<Beat, number> = { A: 1, B: 0.35, C: 0 };
  const auraIntensityByBeat: Record<Beat, number> = { A: 0.4, B: 0.8, C: 1.0 };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-40 flex flex-col"
      style={{ background: 'rgba(10,10,10,0.78)', backdropFilter: 'blur(18px)' }}
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none transition-colors"
        style={{
          background:
            beat === 'C'
              ? 'rgba(10,10,10,0.92)'
              : beat === 'B'
              ? 'rgba(10,10,10,0.86)'
              : 'rgba(10,10,10,0.78)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between px-3 pt-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={beat === 'C'}
          className="text-xs text-white/65 hover:text-white px-2 py-1 disabled:opacity-40 disabled:pointer-events-none"
        >
          ✕ 取消
        </button>
        <div className="text-[10px] tracking-[0.18em] text-white/55">
          {beat === 'A' && '长按投屏'}
          {beat === 'B' && '准备写入…'}
          {beat === 'C' && '正在投屏…'}
        </div>
        <div className="w-12" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        <motion.div
          className="relative rounded-2xl"
          animate={{ scale: scaleByBeat[beat] }}
          transition={{ duration: beat === 'C' ? 0.45 : 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: 240,
            padding: 2,
            background:
              beat === 'C'
                ? 'linear-gradient(135deg, #00FFC2, #BC13FE)'
                : '#1A1A1A',
            boxShadow: `0 0 ${28 + auraIntensityByBeat[beat] * 48}px ${
              8 + auraIntensityByBeat[beat] * 18
            }px ${category.color}${Math.round(auraIntensityByBeat[beat] * 99)
              .toString(16)
              .padStart(2, '0')}, 0 0 ${48 + auraIntensityByBeat[beat] * 80}px ${
              auraIntensityByBeat[beat] * 28
            }px ${category.color}40`,
          }}
        >
          <div className="relative rounded-2xl overflow-hidden" style={{ background: '#0A0A0A' }}>
            <div className="relative w-full overflow-hidden" style={{ aspectRatio: '5 / 7' }}>
              {beat === 'C' && ditheredSrc ? (
                <img
                  src={ditheredSrc}
                  alt={campaign.title}
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                  style={{
                    imageRendering: 'pixelated',
                    filter: 'brightness(1.04)',
                  }}
                />
              ) : (
                <img
                  src={frameImage}
                  alt={campaign.title}
                  className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                  style={{
                    filter:
                      beat === 'C'
                        ? 'grayscale(1) contrast(1.65) brightness(1.0)'
                        : 'contrast(1.04) brightness(0.98)',
                  }}
                />
              )}
              {beat === 'C' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.6, 0, 0.45, 0] }}
                  transition={{ duration: 1.0 }}
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: 'rgba(255,255,255,0.55)' }}
                />
              )}
            </div>
            <motion.div
              animate={{ opacity: chromeOpacityByBeat[beat] }}
              transition={{ duration: 0.3 }}
              className="p-3 space-y-0.5"
            >
              {(() => {
                const fmt = formatPayout(payout ?? campaign.tokensPerCast, campaign.tokenSymbol);
                return (
                  <div className="flex items-baseline gap-1">
                    <span className="text-base font-bold tabular-nums" style={{ color: '#00FFC2' }}>
                      +{fmt.value}
                      {fmt.scale && <span style={{ fontWeight: 900, marginLeft: 1 }}>{fmt.scale}</span>}
                    </span>
                    <span className="text-[10px] text-white/85">{fmt.symbol}</span>
                    <span className="text-[10px] text-white/55">/ 次</span>
                  </div>
                );
              })()}
              <div className="text-[11px] text-white/85">{campaign.advertiser}</div>
            </motion.div>
          </div>
        </motion.div>

        <AnimatePresence>
          {hapticPulse && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.42 }}
              className="absolute rounded-2xl pointer-events-none"
              style={{
                width: 240,
                height: 240 * (7 / 5) + 60,
                border: '2px solid rgba(0,255,194,0.85)',
              }}
            />
          )}
        </AnimatePresence>

        <div className="mt-6 min-h-[80px] flex flex-col items-center">
          {beat === 'A' && (
            <div className="text-center text-white/70 text-xs">
              按住下方按钮，
              <br />
              感受到震动反馈后即开始写入墨水屏。
            </div>
          )}
          {beat === 'B' && (
            <div className="text-center text-white/85 text-xs">
              即将确认… 请保持按住。
            </div>
          )}
          {beat === 'C' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm font-semibold"
              style={{ color: '#00FFC2' }}
            >
              <Check className="w-4 h-4" />
              已写入墨水屏 — 可以松手了
            </motion.div>
          )}
        </div>

        {beat !== 'C' && (
          <button
            type="button"
            onPointerDown={beginPress}
            onPointerUp={endPress}
            onPointerCancel={endPress}
            onPointerLeave={() => {
              if (pressing) endPress();
            }}
            className="mt-4 w-full max-w-[280px] h-14 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 select-none touch-none"
            style={{
              background: 'linear-gradient(135deg, #00FFC2, #BC13FE)',
              color: '#0A0A0A',
              boxShadow:
                beat === 'A'
                  ? '0 0 24px rgba(0,255,194,0.35)'
                  : '0 0 36px rgba(0,255,194,0.55), 0 0 56px rgba(188,19,254,0.45)',
            }}
          >
            <Nfc className="w-4 h-4" />
            {beat === 'A' && '按住投屏'}
            {beat === 'B' && '继续按住…'}
          </button>
        )}
      </div>
    </motion.div>
  );
}
