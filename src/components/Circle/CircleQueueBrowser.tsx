import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { resolveQueueItem, type ResolvedQueueItem } from './queueHelpers';
import { useQueue, dismissFromQueue } from './queueStore';
import { useBlockedHandles } from './blockStore';
import { useSubscriptions } from './subsStore';
import { useRemarks } from './remarksStore';
import { useAuth } from '../../auth';
import { CIRCLE_ACCENT, EINK_ASPECT_RATIO } from './constants';
import { toast } from 'sonner@2.0.3';

interface CircleQueueBrowserProps {
  onBack: () => void;
  initialKey?: string;
  onCast: (item: ResolvedQueueItem) => void;
  castLocked?: boolean;
}

const WINDOW = 3;

function cardPose(offset: number) {
  const a = Math.abs(offset);
  const dir = Math.sign(offset);
  return {
    x: offset === 0 ? 0 : dir * (60 + (a - 1) * 40),
    scale: Math.max(0.6, 1 - a * 0.13),
    opacity: a === 0 ? 1 : a === 1 ? 0.6 : a === 2 ? 0.3 : 0,
    rotate: offset === 0 ? 0 : dir * -4,
    zIndex: 30 - a,
  };
}

const TOSS_POSE = { x: 0, y: -720, scale: 0.85, rotate: -12, opacity: 0 };
const TOSS_THRESHOLD = -90;

export function CircleQueueBrowser({ onBack, initialKey, onCast, castLocked }: CircleQueueBrowserProps) {
  const { authenticated, login } = useAuth();
  const queueRaw = useQueue();
  const blocked = useBlockedHandles();
  const subs = useSubscriptions();
  const remarks = useRemarks();
  const items = useMemo(() => {
    if (!authenticated) return [];
    return queueRaw
      .map((q) => resolveQueueItem(q, remarks))
      .filter((it): it is ResolvedQueueItem => {
        if (!it) return false;
        if (it.source === 'gift' && it.senderHandle && blocked.includes(it.senderHandle.toLowerCase())) {
          return false;
        }
        if (it.source === 'sub' && it.senderHandle) {
          const sub = subs.find((s) => s.creatorHandle === it.senderHandle);
          if (sub && sub.active === false) return false;
        }
        return true;
      });
  }, [authenticated, queueRaw, blocked, subs, remarks]);
  const [idx, setIdx] = useState(() => {
    if (!initialKey) return 0;
    const i = items.findIndex((it) => it.key === initialKey);
    return i === -1 ? 0 : i;
  });
  const [tossingKey, setTossingKey] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const movedRef = useRef(false);

  const safeIdx = Math.min(idx, Math.max(0, items.length - 1));

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar onBack={onBack} label="待投队列" position="未登录" />
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/20 bg-glass-1 p-6 text-center space-y-4">
            <p className="text-sm text-soft-2 leading-relaxed">登录后即可接收好友传图与订阅更新。</p>
            <button
              onClick={() => login()}
              className="w-full h-11 rounded-xl text-sm font-semibold text-[#1A1A1A] transition active:scale-[0.98]"
              style={{ background: CIRCLE_ACCENT }}
            >
              立即登录
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar onBack={onBack} label="待投队列" position="空" />
        <div className="flex-1 flex items-center justify-center text-soft-3 text-sm">
          待投队列为空。
        </div>
      </div>
    );
  }

  const current = items[safeIdx];

  const goto = (next: number) => {
    if (next < 0 || next >= items.length || tossingKey) return;
    setIdx(next);
  };

  const commitToss = () => {
    const dismissed = items[safeIdx];
    setIdx(Math.max(0, Math.min(safeIdx, items.length - 2)));
    setTossingKey(null);
    if (dismissed) dismissFromQueue(dismissed.key);
    toast('已从队列移出', { duration: 2800 });
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    setArmed(false);
    if (tossingKey) return;
    const { offset, velocity } = info;
    if (offset.y < TOSS_THRESHOLD || velocity.y < -650) {
      setTossingKey(current.key);
      return;
    }
    if (offset.x < -60 || velocity.x < -400) {
      goto(safeIdx + 1);
      return;
    }
    if (offset.x > 60 || velocity.x > 400) {
      goto(safeIdx - 1);
    }
  };

  const handleCast = () => {
    onCast(current);
  };

  const visible = items
    .map((item, i) => ({ item, i, offset: i - safeIdx }))
    .filter(({ offset }) => Math.abs(offset) <= WINDOW);

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatePresence>
        {armed && (
          <motion.div
            key="toss-warn"
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <motion.div
              className="absolute inset-0"
              style={{
                boxShadow:
                  'inset 0 0 46px 6px rgba(251,146,60,0.65), inset 0 0 120px 34px rgba(244,63,94,0.42)',
              }}
              animate={{ opacity: [0.55, 1, 0.6] }}
              transition={{ duration: 0.52, repeat: Infinity, repeatType: 'mirror' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 40% at 50% 0%, rgba(251,146,60,0.42) 0%, transparent 70%),' +
                  'radial-gradient(60% 40% at 50% 100%, rgba(244,63,94,0.38) 0%, transparent 70%),' +
                  'radial-gradient(40% 60% at 0% 50%, rgba(251,146,60,0.30) 0%, transparent 70%),' +
                  'radial-gradient(40% 60% at 100% 50%, rgba(244,63,94,0.30) 0%, transparent 70%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <TopBar onBack={onBack} label="待投队列" position={`${safeIdx + 1} / ${items.length}`} />

      <div className="relative flex-1 flex flex-col items-center px-6 pt-6 pb-8 overflow-hidden">
        <div className="relative w-full max-w-sm flex-1 grid place-items-center">
          {visible.map(({ item, i, offset }) => {
            const isCenter = offset === 0;
            const isTossing = tossingKey === item.key;
            const pose = cardPose(offset);
            return (
              <motion.div
                key={item.key}
                className={`col-start-1 row-start-1 w-full ${isCenter ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
                style={{ zIndex: isTossing ? 40 : pose.zIndex }}
                initial={false}
                animate={
                  isTossing
                    ? TOSS_POSE
                    : { x: pose.x, y: 0, scale: pose.scale, opacity: pose.opacity, rotate: pose.rotate }
                }
                transition={
                  isTossing
                    ? { duration: 0.42, ease: [0.32, 0, 0.75, 0.15] }
                    : { type: 'spring', stiffness: 320, damping: 34, mass: 0.9 }
                }
                onAnimationComplete={isTossing ? commitToss : undefined}
                drag={isCenter && !tossingKey}
                dragElastic={0.6}
                dragMomentum={false}
                onDragStart={() => {
                  movedRef.current = false;
                  setArmed(false);
                }}
                onDrag={(_, info) => {
                  if (Math.abs(info.offset.x) > 8 || Math.abs(info.offset.y) > 8) {
                    movedRef.current = true;
                  }
                  if (isCenter) setArmed(info.offset.y < TOSS_THRESHOLD);
                }}
                onDragEnd={isCenter ? handleDragEnd : undefined}
                onClick={() => {
                  if (isTossing) return;
                  if (isCenter) {
                    if (movedRef.current) {
                      movedRef.current = false;
                      return;
                    }
                    handleCast();
                  } else {
                    goto(i);
                  }
                }}
              >
                <div
                  className={`rounded-3xl border border-amber-500/50 dark:border-amber-500/25 p-4 backdrop-blur-md transition-opacity ${
                    castLocked ? 'opacity-60' : ''
                  }`}
                  style={{ background: 'var(--queue-card-bg)' }}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">
                        {item.headline}
                      </div>
                      {item.subheadline && (
                        <div className="text-[11px] text-soft-3 truncate italic">
                          {item.subheadline}
                        </div>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-soft-3 flex-shrink-0">
                      {item.timeLabel}
                    </div>
                  </div>
                  <div className="my-2 border-t border-soft-3" />

                  <div
                    className="relative mx-auto rounded-xl overflow-hidden bg-[#0a0a0a] ring-1 ring-black/10 dark:ring-white/10"
                    style={{ width: '100%', aspectRatio: `${EINK_ASPECT_RATIO}` }}
                  >
                    <ImageWithFallback
                      src={item.previewUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                    <div className="absolute bottom-1 right-2 text-[9px] font-mono text-white/40">
                      528 × 768
                    </div>
                  </div>

                  {item.note && (
                    <div className="mt-3 text-xs text-soft-2 italic">「{item.note}」</div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 flex gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => goto(i)}
              className={`h-1.5 rounded-full transition-all ${i === safeIdx ? 'w-6' : 'w-1.5'}`}
              style={{ background: i === safeIdx ? CIRCLE_ACCENT : 'color-mix(in srgb, var(--foreground) 16%, transparent)' }}
              aria-label={`切换到第 ${i + 1} 张`}
            />
          ))}
        </div>

        <div className="mt-6 text-center text-[11px] text-soft-3 leading-loose">
          <div>← 左滑 · 右滑切换 →</div>
          {castLocked ? (
            <div className="text-amber-400/80">↑ 上滑移出 · 活动展示中暂无法投屏</div>
          ) : (
            <div>↑ 上滑移出 · 点击立即投屏</div>
          )}
        </div>
      </div>
    </div>
  );
}

function TopBar({ onBack, label, position }: { onBack: () => void; label: string; position: string }) {
  return (
    <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onBack} className="flex items-center gap-2 text-foreground">
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">{label}</span>
        </button>
        <div className="text-xs font-mono text-soft-3 tracking-wider">
          {position}
        </div>
      </div>
    </div>
  );
}
