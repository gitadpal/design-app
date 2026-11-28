import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share2, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import type { VaultCard } from '../../data/seedUniverse';
import { unsealVaultCard } from '../../data/xingwuStore';
import { renderEditorialCard, renderSharePoster } from '../../lib/editorialCanvas';
import { useDitheredImage } from '../CampaignGallery/dither';
import { CardFinishOverlay } from './CardFinishOverlay';

interface UnsealModalProps {
  vaultCard: VaultCard | null;
  onClose: () => void;
  onLitUp?: () => void;
}

type Beat = 'hold' | 'develop' | 'revealed';

const T_COMMIT = 600;
const T_REVEALED = 1400;

const RARITY_LABELS = {
  common: { text: 'ARCHIVAL EDITION', accent: '#9B9A96' },
  rare: { text: 'SILVER EDITION', accent: '#E2E2DE' },
  gold: { text: 'ATELIER GOLD', accent: '#E2C185' },
  secret: { text: 'SIGNED SECRET', accent: '#E53935' },
};

export function UnsealModal({ vaultCard, onClose, onLitUp }: UnsealModalProps) {
  const [beat, setBeat] = useState<Beat>('hold');
  const [pressing, setPressing] = useState(false);
  const [revealedCard, setRevealedCard] = useState<VaultCard | null>(null);
  const [renderedUrl, setRenderedUrl] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  const pressStartRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!vaultCard) {
      clearTimers();
      setBeat('hold');
      setPressing(false);
      setRevealedCard(null);
      setShareUrl(null);
      return;
    }
    let cancelled = false;
    renderEditorialCard(vaultCard.card).then((url) => {
      if (!cancelled && url) setRenderedUrl(url);
    });
    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [vaultCard]);

  const active = revealedCard ?? vaultCard;
  const ditherActive = beat === 'develop' || beat === 'revealed';
  const ditheredUrl = useDitheredImage(renderedUrl || null, ditherActive);

  if (!vaultCard || !active) return null;

  const rarityMeta = RARITY_LABELS[active.rarity];

  const commit = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        (navigator as unknown as { vibrate?: (p: number[]) => void }).vibrate?.([18, 30, 18]);
      } catch {
        // ignore
      }
    }
    const res = unsealVaultCard(vaultCard.id);
    if (res) {
      setRevealedCard(res.card);
      renderEditorialCard(res.card.card).then((u) => {
        if (u) setRenderedUrl(u);
      });
    }
    setBeat('develop');
    timersRef.current.push(
      window.setTimeout(() => {
        setBeat('revealed');
        onLitUp?.();
        toast.success(
          res?.displayUpdated
            ? res.isBound
              ? '显影完成 · 已同步星坞背屏'
              : '显影完成 · 已显影至虚拟背屏预览'
            : '显影完成 · 已收入个人画册（同屏锁定中，LIVE 暂保持不变）',
          {
            description: `${res?.card.seriesTitle ?? active.seriesTitle} ${res?.card.serial ?? ''}`,
          },
        );
      }, T_REVEALED),
    );
  };

  const beginPress = () => {
    if (beat !== 'hold') return;
    pressStartRef.current = Date.now();
    setPressing(true);
    clearTimers();
    timersRef.current = [window.setTimeout(commit, T_COMMIT)];
  };

  const endPress = () => {
    const held = Date.now() - (pressStartRef.current ?? 0);
    setPressing(false);
    if (held < T_COMMIT && beat === 'hold') {
      clearTimers();
      pressStartRef.current = null;
    }
  };

  const handleSharePoster = async () => {
    const cardUrl = renderedUrl || (await renderEditorialCard(active.card));
    const posterUrl = await renderSharePoster(active.card, cardUrl);
    setShareUrl(posterUrl);
  };

  return (
    <div
      className="fixed inset-0 z-[960] flex flex-col overflow-y-auto overscroll-contain"
      style={{ background: 'rgba(8, 8, 8, 0.96)', backdropFilter: 'blur(20px)' }}
    >
      <AnimatePresence>
        {beat === 'revealed' && active.rarity !== 'common' && (
          <motion.div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background: `radial-gradient(circle at 50% 42%, ${rarityMeta.accent}24 0%, transparent 60%)`,
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex items-center justify-between px-4 pt-4">
        <button
          onClick={onClose}
          disabled={beat === 'develop'}
          className="text-xs text-[#F5F5F3]/65 hover:text-[#F5F5F3] px-2 py-1 disabled:opacity-30 flex items-center gap-1"
        >
          <X className="w-4 h-4" />
          <span>收起</span>
        </button>
        <span className="editorial-kicker text-signal-red">
          {beat === 'hold' && 'DARKROOM · HOLD TO REVEAL'}
          {beat === 'develop' && 'DEVELOPING PLATE…'}
          {beat === 'revealed' && 'EDITION REVEALED'}
        </span>
        <div className="w-12" />
      </div>

      {shareUrl ? (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-6 space-y-5 max-w-[380px] mx-auto w-full">
          <div className="u-media-frame overflow-hidden shadow-2xl border border-white/15">
            <img src={shareUrl} alt="分享画报" className="w-full h-auto block" />
          </div>
          <div className="flex gap-2.5 w-full">
            <button
              onClick={() => setShareUrl(null)}
              className="flex-1 py-3 u-btn-ghost border-white/25 text-[#F5F5F3] text-xs font-medium"
            >
              返回小卡
            </button>
            <a
              href={shareUrl}
              download={`xingwu-${active.id}.png`}
              className="flex-1 py-3 u-btn-primary bg-[#F5F5F3] text-[#080808] text-xs font-medium text-center"
            >
              保存画报
            </a>
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-6 space-y-6">
          <motion.div
            className="relative u-media-frame overflow-hidden bg-[#0E0E0E] border border-white/15"
            style={{
              width: 256,
              aspectRatio: '528 / 768',
              boxShadow: '0 24px 64px rgba(0,0,0,0.75)',
            }}
            animate={{
              scale: beat === 'hold' && pressing ? 1.03 : beat === 'revealed' ? 1.01 : 1,
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
              animate={{ opacity: beat === 'hold' ? 1 : 0 }}
              transition={{ duration: 0.4 }}
            >
              {active.card.imageUrl && (
                <img
                  src={active.card.imageUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover scale-125"
                  style={{ filter: 'blur(26px) grayscale(1) brightness(0.38)', opacity: 0.5 }}
                />
              )}
              <motion.div
                className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center border border-white/30 mb-4"
                animate={{ scale: pressing ? [1, 1.15, 1] : 1 }}
                transition={{ duration: 0.75, repeat: pressing ? Infinity : 0 }}
              >
                <Sparkles className="w-5 h-5 text-signal-red" />
              </motion.div>
              <p className="relative z-10 font-editorial text-lg font-semibold text-[#F5F5F3]">
                {active.seriesTitle}
              </p>
              <p className="relative z-10 font-mono text-[10px] tracking-widest text-[#F5F5F3]/55 mt-1.5 uppercase">
                {active.creatorLabel}
              </p>
            </motion.div>

            {ditherActive && (
              <motion.div
                className="absolute inset-0"
                initial={{ clipPath: 'inset(0 0 100% 0)' }}
                animate={{ clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: 0.85, ease: 'easeInOut' }}
              >
                <img
                  src={ditheredUrl || renderedUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  style={
                    ditheredUrl
                      ? { imageRendering: 'pixelated' }
                      : { filter: 'grayscale(1) contrast(1.4)' }
                  }
                />
              </motion.div>
            )}

            {beat === 'revealed' && (
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <img
                  src={renderedUrl}
                  alt={active.card.headline}
                  className="w-full h-full object-cover"
                />
                <CardFinishOverlay rarity={active.rarity} animated />
              </motion.div>
            )}
          </motion.div>

          <div className="w-full max-w-[300px] space-y-3 text-center">
            {beat === 'hold' && (
              <>
                <button
                  type="button"
                  onPointerDown={beginPress}
                  onPointerUp={endPress}
                  onPointerCancel={endPress}
                  onPointerLeave={endPress}
                  onContextMenu={(e) => e.preventDefault()}
                  className="relative w-full h-13 u-btn-primary bg-[#F5F5F3] text-[#080808] font-medium text-xs uppercase select-none touch-none overflow-hidden shadow-lg"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-signal-red" />
                    <span>{pressing ? '显影揭封中…' : '长按显影并拆封'}</span>
                  </span>
                </button>
                <p className="font-mono text-[10px] tracking-widest text-[#F5F5F3]/45">
                  HOLD 0.6S TO REVEAL
                </p>
              </>
            )}

            {beat === 'revealed' && (
              <>
                <div className="flex items-center justify-center gap-2">
                  <span
                    className="font-mono text-[10px] tracking-[0.14em] px-2 py-0.5 border"
                    style={{
                      color: rarityMeta.accent,
                      borderColor: `${rarityMeta.accent}66`,
                    }}
                  >
                    {rarityMeta.text}
                  </span>
                  {active.serial && (
                    <span className="font-mono text-[10px] px-2 py-0.5 border border-signal-red/60 text-signal-red">
                      {active.serial}
                    </span>
                  )}
                </div>
                <h3 className="font-editorial text-xl font-semibold text-[#F5F5F3]">
                  {active.card.headline}
                </h3>
                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={handleSharePoster}
                    className="flex-1 py-3 u-btn-ghost border-white/25 text-[#F5F5F3] text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>生成画报</span>
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 u-btn-primary bg-[#F5F5F3] text-[#080808] text-xs font-medium"
                  >
                    收进卡册
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
