import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Gem, BadgeCheck, ArrowUpCircle, ArrowDownCircle, RotateCcw } from 'lucide-react';
import { Switch } from '../ui/switch';
import { type Subscription } from '../../data/circleData';
import { CIRCLE_ACCENT, CIRCLE_ACCENT_BADGE } from './constants';
import { updateSubscription, unsubscribe, subscribeTo } from './subsStore';
import { SubscribeSheet } from './SubscribeSheet';
import { toast } from 'sonner@2.0.3';

const PAID_PRICE_POINTS = 300;

const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

interface ManageSubscriptionSheetProps {
  sub: Subscription;
  open: boolean;
  onClose: () => void;
}

export function ManageSubscriptionSheet({ sub, open, onClose }: ManageSubscriptionSheetProps) {
  const [confirmUnsub, setConfirmUnsub] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const handle = sub.creatorHandle;
  const isPaid = sub.tier === 'paid';
  const isActive = sub.active !== false;
  const price = sub.pricePoints ?? PAID_PRICE_POINTS;

  const upgrade = () => setCheckoutOpen(true);

  const downgrade = () => {
    updateSubscription(handle, { tier: 'free', autoRenew: false });
    toast('已切换为免费关注，后续不再扣减星点。', { duration: 4000 });
  };

  const toggleAutoRenew = (v: boolean) => {
    updateSubscription(handle, { autoRenew: v });
    toast(
      v
        ? '已开启星点自动续订。'
        : `已关闭自动续订，专属内容可继续查看至 ${fmtDate(sub.renewsAt)}。`,
      { duration: 4000 },
    );
  };

  const toggleAlerts = (on: boolean) => {
    updateSubscription(handle, { muted: !on });
    toast(on ? '已开启更新提醒。' : '已静音，不再推送该创作者更新通知。', { duration: 3000 });
  };

  const doUnsubscribe = () => {
    unsubscribe(handle);
    setConfirmUnsub(false);
    toast(`已退订「${sub.title}」，已收到的海报仍会保留在你的订阅库中。`, {
      duration: 4200,
    });
  };

  const resubscribe = () => {
    if (isPaid) {
      setCheckoutOpen(true);
    } else {
      subscribeTo(sub);
      toast.success(`已重新订阅「${sub.title}」。`);
    }
  };

  const close = () => {
    setConfirmUnsub(false);
    setCheckoutOpen(false);
    onClose();
  };

  return (
    <>
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center"
          style={{ background: 'var(--modal-scrim)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="w-full max-w-md rounded-t-3xl px-5 pt-5 pb-9 max-h-[88vh] overflow-y-auto"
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
                    管理订阅
                  </div>
                  <div className="text-base font-semibold text-foreground truncate leading-tight">
                    {sub.title}
                  </div>
                </div>
              </div>
              <button
                onClick={close}
                className="w-8 h-8 -mr-1 flex items-center justify-center rounded-lg text-soft-3 hover:text-foreground transition flex-shrink-0"
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isActive ? (
              <>
                <SectionLabel>当前方案</SectionLabel>
                <div className="rounded-xl overflow-hidden bg-glass-1 border border-white/10 mb-5">
                  <Row label="订阅类型">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium tracking-wider"
                      style={{ background: `${CIRCLE_ACCENT}22`, color: CIRCLE_ACCENT_BADGE }}
                    >
                      <BadgeCheck className="w-3 h-3" />
                      {isPaid ? '星点私域' : '免费关注'}
                    </span>
                  </Row>
                  <Row label="消耗标准">
                    <span className="text-sm text-foreground tabular-nums">
                      {isPaid ? `${price} 星点 / 30天` : '免费'}
                    </span>
                  </Row>
                  {isPaid && (
                    <>
                      <Row label={sub.autoRenew ? '下次续订' : '有效期至'}>
                        <span className="text-sm text-foreground tabular-nums">{fmtDate(sub.renewsAt)}</span>
                      </Row>
                      <ToggleRow
                        label="星点自动续订"
                        hint={sub.autoRenew ? '到期时优先使用星点自动续期。' : '当前周期结束后自动停止。'}
                        checked={sub.autoRenew ?? true}
                        onChange={toggleAutoRenew}
                      />
                    </>
                  )}
                </div>

                {isPaid ? (
                  <button
                    onClick={downgrade}
                    className="w-full h-11 rounded-xl flex items-center justify-center gap-2 text-sm font-medium border border-white/12 bg-glass-1 text-foreground hover:bg-glass-2 transition active:scale-[0.98] mb-5"
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    切换为免费关注
                  </button>
                ) : (
                  <button
                    onClick={upgrade}
                    className="w-full h-11 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#1A1A1A] transition active:scale-[0.98] mb-5"
                    style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 18px ${CIRCLE_ACCENT}55` }}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    升级星点私域 · {price} 星点 / 30天
                  </button>
                )}

                <SectionLabel>消息通知</SectionLabel>
                <div className="rounded-xl overflow-hidden bg-glass-1 border border-white/10 mb-5">
                  <ToggleRow
                    label="新海报推送"
                    hint="创作者发布新内容时提醒我。"
                    checked={!sub.muted}
                    onChange={toggleAlerts}
                  />
                </div>

                <SectionLabel>退订操作</SectionLabel>
                <div className="rounded-xl overflow-hidden bg-rose-500/[0.06] border border-rose-500/25 p-3">
                  {!confirmUnsub ? (
                    <button
                      onClick={() => setConfirmUnsub(true)}
                      className="w-full h-11 rounded-lg text-sm font-semibold text-rose-300 hover:bg-rose-500/10 transition active:scale-[0.98]"
                    >
                      退订该创作者
                    </button>
                  ) : (
                    <div>
                      <div className="text-xs text-soft-2 text-center mb-2.5 px-1">
                        确定要退订 <span className="text-foreground font-medium">{sub.title}</span> 吗？退订后将不再接收新推送，但已收到的海报仍会保留。
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setConfirmUnsub(false)}
                          className="flex-1 h-11 rounded-lg text-sm font-medium border border-white/12 bg-glass-1 text-foreground hover:bg-glass-2 transition active:scale-[0.98]"
                        >
                          取消
                        </button>
                        <button
                          onClick={doUnsubscribe}
                          className="flex-1 h-11 rounded-lg text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 transition active:scale-[0.98]"
                        >
                          确认退订
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <SectionLabel>当前状态</SectionLabel>
                <div className="rounded-xl bg-glass-1 border border-white/10 p-4 mb-5">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wider text-soft-2 bg-white/10">
                      已退订
                    </span>
                  </div>
                  <p className="text-sm text-soft-2 leading-relaxed">
                    你已退订 <span className="text-foreground font-medium">{sub.title}</span>。过往收到的海报依然保留在此，可随时投屏展示。
                  </p>
                </div>
                <button
                  onClick={resubscribe}
                  className="w-full h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#1A1A1A] transition active:scale-[0.98]"
                  style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 18px ${CIRCLE_ACCENT}55` }}
                >
                  <RotateCcw className="w-4 h-4" />
                  重新订阅{isPaid ? ` · ${price} 星点 / 30天` : ''}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    <SubscribeSheet
      sub={sub}
      open={checkoutOpen}
      onClose={() => setCheckoutOpen(false)}
      intent={isActive ? 'upgrade' : 'resubscribe'}
    />
    </>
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

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/5 last:border-b-0">
      <div className="pr-2 min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-soft-3 mt-0.5">{hint}</div>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
