import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Hammer, CreditCard, Nfc, ShieldCheck, Check } from 'lucide-react';
import { DROPS_PRISM, DROPS_MINT } from '../constants';
import type { Drop } from '../../../data/dropsData';
import { toast } from 'sonner@2.0.3';

const WAITLIST_IDS = new Set<string>();

interface MakeRealSheetProps {
  open: boolean;
  onClose: () => void;
  drop?: Drop | null;
}

export function MakeRealSheet({ open, onClose, drop }: MakeRealSheetProps) {
  const key = drop?.id ?? '__generic__';
  const [joined, setJoined] = useState(() => WAITLIST_IDS.has(key));

  useEffect(() => {
    setJoined(WAITLIST_IDS.has(key));
  }, [key, open]);

  const points = [
    { Icon: CreditCard, title: '精印收藏小卡', desc: '高阶磨砂工艺精印小卡，把你喜欢的墨水屏形象握在手心。' },
    { Icon: Nfc, title: 'NFC 一碰验真', desc: '内置加密 NFC 标签，手机轻碰即可核验编号并关联电子藏品。' },
    { Icon: ShieldCheck, title: '认证印厂按需定制', desc: '合作优质印刷工厂，下单后再排产制作，环保不浪费。' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center"
          style={{ background: 'var(--modal-scrim)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-md rounded-t-3xl px-5 pt-5 pb-9"
            style={{ background: 'var(--card)', borderTop: '1px solid var(--border)' }}
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            exit={{ y: 200 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: DROPS_PRISM }}>
                  <Hammer className="w-4 h-4 text-[#08110f]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] tracking-[0.16em] text-soft-3 leading-none mb-1">实体定制 · 二期上线</div>
                  <div className="text-base font-semibold text-foreground truncate leading-tight">
                    {drop ? `定制「${drop.name}」实体小卡` : '定制专属 NFC 实体小卡'}
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 -mr-1 flex items-center justify-center rounded-lg text-soft-3 hover:text-foreground transition flex-shrink-0" aria-label="关闭">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-soft-2 mb-4">
              特别喜欢某一张藏品？二期开放后可直接下单制成实体收藏小卡，让线上陪伴与线下周边合二为一。
            </p>

            <div className="grid gap-2.5 mb-5">
              {points.map(({ Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-glass-1 p-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(0,255,194,0.12)' }}>
                    <Icon className="w-4 h-4" style={{ color: DROPS_MINT }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground">{title}</div>
                    <div className="text-[11px] text-soft-3">{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                WAITLIST_IDS.add(key);
                setJoined(true);
                toast.success('已加入实体卡预约名单', { description: '开放定制后我们将第一时间通知你。' });
              }}
              disabled={joined}
              className="w-full h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-[#08110f] transition active:scale-[0.98] disabled:opacity-70"
              style={{ background: DROPS_PRISM, boxShadow: '0 8px 22px rgba(0,255,194,0.28)' }}
            >
              {joined ? (<><Check className="w-4 h-4" /> 已加入预约名单</>) : '加入实体卡预约名单'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
