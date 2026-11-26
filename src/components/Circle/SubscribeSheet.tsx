import { motion, AnimatePresence } from 'motion/react';
import { X, Gem, ShieldCheck, Sparkles } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import {
  getSubCovers,
  seedTint,
  type Subscription,
} from '../../data/circleData';
import { CIRCLE_ACCENT, CIRCLE_TILE_ASPECT } from './constants';
import { subscribeTo, updateSubscription } from './subsStore';
import { usePoints, spendPoints } from '../../data/pointsStore';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

const PAID_PRICE_POINTS = 300;

const oneMonthOut = (): string => {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString();
};

const fmtRenew = (iso: string) =>
  new Date(iso).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

type Intent = 'subscribe' | 'upgrade' | 'resubscribe';

interface SubscribeSheetProps {
  sub: Subscription;
  open: boolean;
  onClose: () => void;
  onConfirmed?: () => void;
  intent?: Intent;
}

export function SubscribeSheet({ sub, open, onClose, onConfirmed, intent = 'subscribe' }: SubscribeSheetProps) {
  const { authenticated, login } = useAuth();
  const { balance } = usePoints();
  const price = sub.pricePoints ?? PAID_PRICE_POINTS;
  const enough = balance >= price;
  const cover = getSubCovers(sub.creatorHandle, 1)[0];
  const renewsAt = oneMonthOut();

  const verb = intent === 'upgrade' ? '升级' : intent === 'resubscribe' ? '重新订阅' : '订阅';

  const handleConfirm = () => {
    if (!authenticated) {
      toast.info('请先登录账号后再使用星点订阅');
      login();
      return;
    }
    if (!spendPoints(price, `订阅 · ${sub.title}`, '30天私域订阅')) {
      toast.error('星点不足', { description: '可前往「赚取」页参与活动获取星点' });
      return;
    }
    subscribeTo(sub);
    updateSubscription(sub.creatorHandle, {
      tier: 'paid',
      pricePoints: price,
      renewsAt,
      autoRenew: true,
      active: true,
    });
    toast.success(`已${verb}「${sub.title}」`, {
      description: `消耗 ${price} 星点 · 有效期至 ${fmtRenew(renewsAt)}`,
    });
    onConfirmed?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-end justify-center"
          style={{ background: 'var(--modal-scrim)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-md rounded-t-3xl px-5 pt-5 pb-9 max-h-[90vh] overflow-y-auto"
            style={{ background: 'var(--card)', borderTop: '1px solid var(--border)' }}
            initial={{ y: 160 }}
            animate={{ y: 0 }}
            exit={{ y: 160 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 16px ${CIRCLE_ACCENT}44` }}
                >
                  <Gem className="w-4 h-4 text-[#1A1A1A]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] tracking-[0.16em] text-soft-3 leading-none mb-1">
                    {verb}确认 · 星点订阅
                  </div>
                  <div className="text-base font-semibold text-foreground truncate leading-tight">
                    {sub.title}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 -mr-1 flex items-center justify-center rounded-lg text-soft-3 hover:text-foreground transition flex-shrink-0"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-glass-1 border border-white/10 p-3 mb-5">
              <div
                className={`relative ${CIRCLE_TILE_ASPECT} w-12 flex-shrink-0 rounded-lg overflow-hidden`}
                style={{ background: seedTint(sub.coverSeed), boxShadow: `0 0 0 1px ${CIRCLE_ACCENT}44` }}
              >
                {cover && (
                  <ImageWithFallback src={cover} alt={sub.title} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-foreground truncate">{sub.title}</div>
                <div className="text-[11px] font-mono text-soft-3 tabular-nums truncate">{sub.creatorHandle}</div>
                {sub.tagline && (
                  <div className="text-[11px] text-soft-2 italic truncate mt-0.5">「{sub.tagline}」</div>
                )}
              </div>
            </div>

            <SectionLabel>订阅方案</SectionLabel>
            <div className="rounded-xl overflow-hidden bg-glass-1 border border-white/10 mb-5">
              <Row label="服务周期">
                <span className="text-sm text-foreground">30 天 · 星点私域订阅</span>
              </Row>
              <Row label="所需星点">
                <span className="text-sm font-semibold text-amber-400 tabular-nums">{price} 星点</span>
              </Row>
              <Row label="当前可用">
                <span className="text-sm text-foreground tabular-nums">{balance.toLocaleString('zh-CN')} 星点</span>
              </Row>
              <Row label="到期日期">
                <span className="text-sm text-foreground tabular-nums">{fmtRenew(renewsAt)}</span>
              </Row>
            </div>

            <div className="flex items-center gap-1.5 px-1 mb-4 text-[11px] text-soft-3">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400/80 flex-shrink-0" />
              仅消耗账号内星点，不涉及现金扣费，可随时取消续订。
            </div>

            <button
              onClick={handleConfirm}
              disabled={authenticated && !enough}
              className="w-full h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-[#1A1A1A] transition active:scale-[0.98] disabled:opacity-45"
              style={{ background: CIRCLE_ACCENT, boxShadow: `0 8px 22px ${CIRCLE_ACCENT}55` }}
            >
              <Sparkles className="w-4 h-4" />
              {!authenticated
                ? '登录后使用星点订阅'
                : enough
                ? `使用 ${price} 星点${verb}`
                : '星点不足，请先前往赚取页获取'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-1 mb-2 text-[10px] tracking-[0.16em] text-amber-400/70">{children}</div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/5 last:border-b-0">
      <div className="text-sm font-medium text-foreground">{label}</div>
      {children}
    </div>
  );
}
