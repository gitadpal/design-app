import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Copy, QrCode, Share2, Users, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner@2.0.3';
import type { FriendSeed } from '../../data/seedUniverse';
import { addFriendByHandle } from '../../data/xingwuStore';
import { colorToHsl, useAvatarColor } from '../Circle/avatarColor';

interface AddFriendModalProps {
  open: boolean;
  initialTab?: 'id' | 'qr';
  myHandle: string;
  authenticated: boolean;
  onRequireLogin: () => void;
  onClose: () => void;
  onOpenTouchPair: () => void;
  onAddedAndOpenDm: (friend: FriendSeed) => void;
}

const DEMO_HANDLES = ['胶片漫游#2046', '台北夜车#1991'];

function previewAvatarForHandle(handle: string): string {
  let h = 0;
  for (let i = 0; i < handle.length; i++) h = (h * 31 + handle.charCodeAt(i)) | 0;
  const idx = (Math.abs(h) % 6) + 1;
  return `${import.meta.env.BASE_URL}editorial/fan_portrait_${idx}.jpg`;
}

function FriendConfirmCard({
  handle,
  remark,
  onRemarkChange,
  onConfirm,
}: {
  handle: string;
  remark: string;
  onRemarkChange: (v: string) => void;
  onConfirm: () => void;
}) {
  const avatarUrl = previewAvatarForHandle(handle);
  const themeColor = useAvatarColor(avatarUrl, '#D4883A');
  const [ch, csRaw, clRaw] = colorToHsl(themeColor);
  const cs = Math.min(84, Math.max(42, csRaw));
  const cl = Math.min(58, Math.max(38, clRaw));
  const cardBg = `linear-gradient(135deg, hsla(${ch}, ${cs}%, ${cl}%, 0.18) 0%, hsla(${ch}, ${cs}%, ${cl}%, 0.04) 72%)`;
  const cardBorder = `hsla(${ch}, ${cs}%, 58%, 0.45)`;

  return (
    <div
      className="u-surface border p-4 space-y-3"
      style={{ background: cardBg, borderColor: cardBorder }}
    >
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 ring-1 ring-foreground/15">
          <img src={avatarUrl} alt={handle} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-sm font-semibold tabular-nums text-foreground truncate">
            {handle}
          </div>
          <div className="text-[11px] flex items-center gap-1 text-emerald-600 dark:text-emerald-400 mt-0.5">
            <CheckCircle2 className="w-3 h-3" />
            <span>星坞 ID 已识别</span>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <label className="font-mono text-[10px] tracking-[0.14em] text-soft-3 uppercase">
          好友备注（选填）
        </label>
        <input
          value={remark}
          onChange={(e) => onRemarkChange(e.target.value)}
          placeholder="例如：上海百美汇散场认识"
          maxLength={20}
          className="w-full h-9 px-3 u-input text-xs focus:outline-none focus:border-foreground"
        />
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="w-full py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium"
      >
        加为影友并开始私信 →
      </button>
    </div>
  );
}

/**
 * Add Friend & My QR modal adapted from prior AdPal Circle AddFriend & HandleQrSheet.
 */
export function AddFriendModal({
  open,
  initialTab = 'id',
  myHandle,
  authenticated,
  onRequireLogin,
  onClose,
  onOpenTouchPair,
  onAddedAndOpenDm,
}: AddFriendModalProps) {
  const [tab, setTab] = useState<'id' | 'qr'>(initialTab);
  const [handleInput, setHandleInput] = useState('');
  const [remark, setRemark] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setHandleInput('');
      setRemark('');
    }
  }, [open, initialTab]);

  if (!open) return null;

  const trimmed = handleInput.trim();
  const displayQrHandle = myHandle || '星河小筑#4821';

  const handleCopyMyId = async () => {
    try {
      await navigator.clipboard?.writeText(displayQrHandle);
      toast.success('已复制我的星坞 ID');
    } catch {
      toast.info(`我的星坞 ID：${displayQrHandle}`);
    }
  };

  const handleCopyWechatInvite = async () => {
    const inviteMsg = `来「星坞」和我一起互递电影背屏画幅吧！我的星坞 ID：${displayQrHandle}（暂无背屏硬件也能直接虚拟体验）`;
    try {
      await navigator.clipboard?.writeText(inviteMsg);
      toast.success('已复制微信邀请链接');
    } catch {
      toast.info(`我的星坞 ID：${displayQrHandle}`);
    }
  };

  const handleConfirmAdd = () => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const res = addFriendByHandle({
      handle: trimmed,
      remark,
      metAt: '通过星坞 ID 相遇',
      sharedLove: '独立电影 · 35mm 胶片',
    });
    if (!res.ok || !res.friend) {
      toast.error(res.reason ?? '添加未能完成');
      return;
    }
    toast.success(
      res.alreadyExists
        ? `「${res.friend.nickname}」已是你的同频影友`
        : `已将「${res.friend.nickname}」加为同频影友`,
    );
    onClose();
    onAddedAndOpenDm(res.friend);
  };

  const node = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[900] flex items-end justify-center bg-black/60 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-4 animate-in slide-in-from-bottom duration-200 no-scrollbar"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="editorial-kicker text-signal-red">
              DIRECT CONNECTION · 相遇
            </p>
            <h3 className="font-editorial text-xl font-semibold">
              添加同频影友
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭添加影友"
            className="w-8 h-8 u-icon-btn text-soft-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Face-to-Face Touch Pair Shortcut */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenTouchPair();
          }}
          className="w-full u-surface bg-glass-1 hover:bg-secondary/75 transition-colors px-3.5 py-2.5 flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 u-icon-btn text-signal-red shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-editorial text-xs font-semibold text-foreground truncate">
                散场就在身边？面对面碰一碰
              </p>
              <p className="text-[10.5px] text-soft-3 truncate">
                轻触对方机身，直接加为影友并交换帧卡片
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-signal-red shrink-0">
            去碰一碰 →
          </span>
        </button>

        {/* 2-Tab Segmented Control */}
        <div className="grid grid-cols-2 gap-1 p-1 u-surface bg-glass-1">
          {(
            [
              { id: 'id', label: '输入 ID 添加' },
              { id: 'qr', label: '我的二维码' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-8 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-foreground text-background'
                    : 'text-soft-2 hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'id' ? (
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] tracking-[0.14em] text-soft-3 uppercase">
                星坞 ID
              </label>
              <input
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder="例如：胶片漫游#2046"
                autoComplete="off"
                spellCheck={false}
                className="w-full h-11 px-3.5 u-input font-mono text-sm focus:outline-none focus:border-foreground"
              />
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10.5px] text-soft-3">示例 ID：</span>
                {DEMO_HANDLES.map((demo) => (
                  <button
                    key={demo}
                    type="button"
                    onClick={() => setHandleInput(demo)}
                    className="px-2 py-0.5 u-badge bg-glass-1 font-mono text-[10.5px] text-soft-2 hover:text-foreground"
                  >
                    {demo}
                  </button>
                ))}
              </div>
            </div>

            {trimmed.length >= 2 && (
              <FriendConfirmCard
                handle={trimmed}
                remark={remark}
                onRemarkChange={setRemark}
                onConfirm={handleConfirmAdd}
              />
            )}
          </div>
        ) : (
          <div className="py-2 space-y-4 text-center">
            <div className="flex justify-center">
              <div
                className="rounded-2xl p-3.5 bg-white inline-block"
                style={{
                  border: '2px solid var(--signal-red)',
                  boxShadow:
                    '0 10px 28px color-mix(in srgb, var(--signal-red) 24%, transparent)',
                }}
              >
                <QRCodeSVG
                  value={displayQrHandle}
                  size={176}
                  level="M"
                  marginSize={2}
                  bgColor="#ffffff"
                  fgColor="#1A1A1A"
                />
              </div>
            </div>

            <div className="space-y-1">
              <p className="font-mono text-sm font-semibold text-foreground tabular-nums inline-flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-signal-red" />
                <span>{displayQrHandle}</span>
              </p>
              <p className="text-xs text-soft-3">
                让朋友扫一扫或输入这个 ID，即可在「同频」互递独家画幅。
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyMyId}
                className="py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5 text-signal-red" />
                <span>复制星坞 ID</span>
              </button>
              <button
                type="button"
                onClick={handleCopyWechatInvite}
                className="py-2.5 u-btn-ghost bg-glass-1 text-foreground text-xs font-medium inline-flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5 text-signal-red" />
                <span>复制微信邀请</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const host =
    typeof document !== 'undefined'
      ? document.getElementById('xingwu-overlay-root')
      : null;
  return host ? createPortal(node, host) : node;
}
