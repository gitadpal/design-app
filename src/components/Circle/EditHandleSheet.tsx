import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AtSign, CheckCircle2, Shuffle } from 'lucide-react';
import { CIRCLE_ACCENT } from './constants';
import { useMyHandle, setMyHandle, HANDLE_RE } from './meHandleStore';
import { findFriend } from './friendsStore';
import { toast } from 'sonner@2.0.3';

interface EditHandleSheetProps {
  open: boolean;
  onClose: () => void;
}

function randomTag(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function EditHandleSheet({ open, onClose }: EditHandleSheetProps) {
  const current = useMyHandle();
  const [value, setValue] = useState(current);

  useEffect(() => {
    if (open) setValue(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const normalized = value.trim();
  const wellFormed = HANDLE_RE.test(normalized);
  const unchanged = normalized === current;
  const taken = wellFormed && !unchanged && Boolean(findFriend(normalized));
  const canSave = wellFormed && !unchanged && !taken;

  const shuffleTag = () => {
    const base = /^[\u4e00-\u9fa5a-z0-9_-]{2,16}/i.exec(normalized)?.[0] ?? current.split('#')[0];
    setValue(`${base}#${randomTag()}`);
  };

  const handleSave = () => {
    if (!canSave) return;
    setMyHandle(normalized);
    toast.success('我的ID 已更新');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center"
          style={{ background: 'var(--modal-scrim)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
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
                  <AtSign className="w-4 h-4 text-[#1A1A1A]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] tracking-[0.16em] text-soft-3 leading-none mb-1">
                    我的ID
                  </div>
                  <div className="text-base font-semibold text-foreground truncate leading-tight">
                    编辑我的ID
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

            <SectionLabel>当前 ID</SectionLabel>
            <div className="rounded-xl bg-glass-1 border border-glass px-4 py-3 mb-5">
              <div className="font-mono text-sm font-semibold text-foreground tabular-nums">
                {current}
              </div>
            </div>

            <SectionLabel>新 ID</SectionLabel>
            <div className="flex items-center gap-2">
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="星河小筑#4821"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                className="flex-1 min-w-0 h-12 px-4 rounded-xl bg-glass-1 border border-glass text-foreground placeholder:text-soft-4 font-mono text-sm focus:outline-none focus:border-amber-400/50"
              />
              <button
                onClick={shuffleTag}
                className="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-xl bg-glass-1 border border-glass text-soft-2 hover:text-foreground hover:border-amber-400/40 transition active:scale-95"
                aria-label="随机更换尾号"
                title="随机生成 4 位尾号"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-1.5 min-h-[1rem]">
              {normalized.length > 0 && !wellFormed && (
                <p className="text-xs text-rose-500 dark:text-rose-400">
                  格式需为「2~16位昵称 + # + 4位数字」，例如 星河小筑#4821。
                </p>
              )}
              {taken && (
                <p className="text-xs text-rose-500 dark:text-rose-400">
                  该 ID 已被使用，可以点击右侧按钮随机更换尾号。
                </p>
              )}
              {unchanged && normalized.length > 0 && (
                <p className="text-xs text-soft-3">这正是你当前使用的 ID。</p>
              )}
              {canSave && (
                <p className="text-xs flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  可以使用
                </p>
              )}
            </div>

            <p className="mt-3 text-xs text-soft-3 leading-relaxed">
              好友可以通过你的 ID 找到你并发送海报图片。修改 ID 不会影响你已有的好友关系、收发记录与订阅。
            </p>

            <div className="flex gap-2 mt-6">
              <button
                onClick={onClose}
                className="flex-1 h-12 rounded-xl text-sm font-medium border border-glass bg-glass-1 text-foreground hover:bg-glass-2 transition active:scale-[0.98]"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={!canSave}
                className="flex-1 h-12 rounded-xl text-sm font-semibold text-[#1A1A1A] transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100"
                style={{ background: CIRCLE_ACCENT, boxShadow: canSave ? `0 6px 18px ${CIRCLE_ACCENT}55` : 'none' }}
              >
                保存我的ID
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SectionLabel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`px-1 mb-2 text-[10px] tracking-[0.16em] text-amber-400/70 ${className}`}>
      {children}
    </div>
  );
}
