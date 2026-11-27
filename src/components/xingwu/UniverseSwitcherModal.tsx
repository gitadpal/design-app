import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  UNIVERSE_PROFILES,
  getUniverseProfile,
  type UniverseId,
} from '../../data/seedUniverse';

interface UniverseSwitcherModalProps {
  open: boolean;
  activeUniverse: UniverseId;
  onSelect: (id: UniverseId) => void;
  onClose: () => void;
}

export function UniverseSwitcherModal({
  open,
  activeUniverse,
  onSelect,
  onClose,
}: UniverseSwitcherModalProps) {
  const activeProfile = getUniverseProfile(activeUniverse);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      const el = cardRefs.current[activeUniverse];
      if (el) {
        el.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [open, activeUniverse]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 mx-auto max-w-[448px] flex items-end justify-center overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="切换领域主题"
        >
          {/* Blurred glass backdrop echoing active universe hero */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 overflow-hidden bg-black/65"
          >
            <img
              src={activeProfile.flagshipCard.imageUrl}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover opacity-55 scale-110"
              style={{ filter: 'blur(28px) saturate(1.3) brightness(0.65)' }}
            />
            <div className="absolute inset-0 backdrop-blur-xl bg-black/45" />
          </motion.div>

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full rounded-t-[26px] border-t border-white/20 bg-[#0C0D12]/90 backdrop-blur-2xl text-[#F8F7F4] pb-6 pt-3 shadow-2xl overflow-hidden"
          >
            {/* Subtle accent glow */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-44 w-72 rounded-full opacity-35 blur-3xl"
              style={{ backgroundColor: activeProfile.accentHex }}
            />

            {/* Handle & Header */}
            <div className="relative px-5 pb-3">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.18em] uppercase text-white/65">
                    <Sparkles
                      className="h-3 w-3"
                      style={{ color: activeProfile.accentHex }}
                    />
                    <span>UNIVERSE SWITCHER</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-[18px] font-bold text-[#F8F7F4]">
                    切换主场领域视觉
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="关闭切换面板"
                  className="h-8 w-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-[11.5px] text-white/65">
                同一时刻专注一套主题美学 · 左右滑动浏览 7 大偶像与人物宇宙
              </p>
            </div>

            {/* Horizontally Scrollable Enlarged Poster Strip */}
            <div className="relative flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-5 py-2">
              {UNIVERSE_PROFILES.map((u) => {
                const isSelected = u.id === activeUniverse;
                return (
                  <motion.button
                    key={u.id}
                    ref={(el) => {
                      cardRefs.current[u.id] = el;
                    }}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onSelect(u.id);
                      onClose();
                    }}
                    className="group relative shrink-0 w-[186px] snap-center text-left rounded-2xl overflow-hidden bg-white/8 backdrop-blur-xl transition-all focus:outline-none"
                    style={{
                      border: isSelected
                        ? `1.5px solid ${u.accentHex}`
                        : '1px solid rgba(255,255,255,0.16)',
                      boxShadow: isSelected
                        ? `0 18px 36px -12px rgba(0,0,0,0.7), 0 0 24px -6px ${u.accentHex}66`
                        : '0 10px 24px -10px rgba(0,0,0,0.5)',
                    }}
                  >
                    <div className="relative aspect-[5/7] w-full overflow-hidden">
                      <img
                        src={u.flagshipCard.imageUrl}
                        alt={u.label}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 38%, rgba(8,9,13,0.92) 100%)',
                        }}
                      />

                      {/* Top Tags */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 font-mono-tech text-[9px] uppercase tracking-[0.12em] text-white/90">
                          {u.enLabel}
                        </span>
                        {isSelected && (
                          <span
                            className="h-6 w-6 rounded-full flex items-center justify-center shadow"
                            style={{ backgroundColor: u.accentHex, color: '#0A0B0F' }}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                          </span>
                        )}
                      </div>

                      {/* Bottom Info */}
                      <div className="absolute bottom-0 inset-x-0 p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-white/75">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: u.accentHex }}
                          />
                          <span className="truncate">{u.styleLabel}</span>
                        </div>
                        <div className="mt-1 font-display text-[16px] font-bold leading-tight text-[#F8F7F4]">
                          {u.label}
                        </div>
                        <div className="mt-0.5 text-[11px] text-white/75 line-clamp-1">
                          {u.heroScope}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
