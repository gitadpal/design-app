import { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Pencil, QrCode, Users } from 'lucide-react';
import { Switch } from '../ui/switch';
import { CIRCLE_ACCENT } from './constants';
import { HandleQrSheet } from './HandleQrSheet';
import { EditHandleSheet } from './EditHandleSheet';
import { BlockListSheet } from './BlockListSheet';
import { useMyHandle } from './meHandleStore';
import { useBlockedHandles } from './blockStore';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

interface CircleSettingsProps {
  onBack: () => void;
}

type GiftPolicy = 'friends' | 'links' | 'anyone';

const CIRCLE_SETTINGS_KEY = 'xingwu.circleSettings.v1';

interface PersistedCircleSettings {
  notifGifts: boolean;
  notifSubs: boolean;
  giftPolicy: GiftPolicy;
}

function loadCircleSettings(): PersistedCircleSettings {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(CIRCLE_SETTINGS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          notifGifts: p.notifGifts ?? true,
          notifSubs: p.notifSubs ?? true,
          giftPolicy: p.giftPolicy ?? 'friends',
        };
      }
    }
  } catch {
    // ignore
  }
  return { notifGifts: true, notifSubs: true, giftPolicy: 'friends' };
}

export function CircleSettings({ onBack }: CircleSettingsProps) {
  const { authenticated, login } = useAuth();
  const initial = loadCircleSettings();
  const [notifGifts, setNotifGifts] = useState(initial.notifGifts);
  const [notifSubs, setNotifSubs] = useState(initial.notifSubs);
  const [giftPolicy, setGiftPolicy] = useState<GiftPolicy>(initial.giftPolicy);
  const [qrOpen, setQrOpen] = useState(false);
  const [editHandleOpen, setEditHandleOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const handle = useMyHandle();
  const blocked = useBlockedHandles();

  if (!authenticated) {
    return (
      <div className="pb-6 min-h-screen flex flex-col">
        <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={onBack} className="text-foreground" aria-label="返回">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-base font-semibold tracking-tight text-foreground">
              圈子设置
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/20 bg-glass-1 p-6 text-center space-y-4">
            <p className="text-sm text-soft-2 leading-relaxed">登录后管理你的专属 ID、传图隐私与黑名单设置。</p>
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

  const updateSetting = (patch: Partial<PersistedCircleSettings>) => {
    const next: PersistedCircleSettings = {
      notifGifts,
      notifSubs,
      giftPolicy,
      ...patch,
    };
    if (patch.notifGifts !== undefined) setNotifGifts(patch.notifGifts);
    if (patch.notifSubs !== undefined) setNotifSubs(patch.notifSubs);
    if (patch.giftPolicy !== undefined) setGiftPolicy(patch.giftPolicy);
    try {
      window.localStorage.setItem(CIRCLE_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(handle);
    toast.success('已复制我的ID');
  };

  return (
    <div className="pb-6 min-h-screen">
      <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={onBack} className="text-foreground" aria-label="返回">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: CIRCLE_ACCENT }}
            >
              <Users className="w-3.5 h-3.5 text-[#1A1A1A]" />
            </div>
            <div className="text-base font-semibold tracking-tight text-foreground">
              圈子设置
            </div>
          </div>
        </div>
      </div>

      <Section title="身份信息">
        <Row
          label="我的ID"
          detail={handle}
          trailing={
            <div className="flex items-center gap-1.5">
              <IconChip icon={<Pencil className="w-3.5 h-3.5" />} label="编辑" onClick={() => setEditHandleOpen(true)} />
              <IconChip icon={<QrCode className="w-3.5 h-3.5" />} label="二维码" onClick={() => setQrOpen(true)} />
              <IconChip icon={<Copy className="w-3.5 h-3.5" />} label="复制" onClick={handleCopy} />
            </div>
          }
        />
      </Section>

      <Section title="消息通知">
        <ToggleRow
          label="好友发图提醒"
          hint="当好友给你发送新图片时提醒。"
          checked={notifGifts}
          onChange={(v) => updateSetting({ notifGifts: v })}
        />
        <ToggleRow
          label="订阅更新提醒"
          hint="当关注的明星或创作者发布新海报时提醒。"
          checked={notifSubs}
          onChange={(v) => updateSetting({ notifSubs: v })}
        />
      </Section>

      <Section title="隐私设置">
        <div className="px-4 py-3 border-b border-white/5">
          <div className="text-sm text-foreground font-medium mb-2">谁可以给我发图</div>
          <div className="space-y-2">
            {(
              [
                { v: 'friends', label: '仅好友', hint: '默认推荐，陌生人无法向你发图。' },
                { v: 'links',   label: '好友及我的ID分享', hint: '通过你分享的 ID 添加的好友可向你发图。' },
                { v: 'anyone',  label: '所有人', hint: '知道你 ID 的人均可发图。' },
              ] as { v: GiftPolicy; label: string; hint: string }[]
            ).map((opt) => (
              <label key={opt.v} className="flex items-start gap-3 cursor-pointer py-1">
                <input
                  type="radio"
                  name="who-can"
                  checked={giftPolicy === opt.v}
                  onChange={() => updateSetting({ giftPolicy: opt.v })}
                  className="mt-1 accent-amber-500"
                />
                <div>
                  <div className="text-sm text-foreground">{opt.label}</div>
                  <div className="text-xs text-soft-3">{opt.hint}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        <Row
          label="黑名单"
          detail={blocked.length === 0 ? '暂无拉黑对象' : `已拉黑 ${blocked.length} 人`}
          chevron
          onClick={() => setBlockOpen(true)}
        />
      </Section>

      <HandleQrSheet open={qrOpen} onClose={() => setQrOpen(false)} />
      <EditHandleSheet open={editHandleOpen} onClose={() => setEditHandleOpen(false)} />
      <BlockListSheet open={blockOpen} onClose={() => setBlockOpen(false)} />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <div className="px-4 mb-2 text-[10px] tracking-[0.16em] text-amber-400/70">
        {title}
      </div>
      <div className="mx-4 rounded-xl overflow-hidden bg-glass-1 border border-white/10">
        {children}
      </div>
    </div>
  );
}

function Row({
  label,
  detail,
  chevron,
  trailing,
  muted,
  onClick,
}: {
  label: string;
  detail?: string;
  chevron?: boolean;
  trailing?: React.ReactNode;
  muted?: boolean;
  onClick?: () => void;
}) {
  const base = 'flex items-center justify-between px-4 py-3 border-b border-white/5 last:border-b-0';
  const inner = (
    <>
      <div className="pr-3 min-w-0 text-left">
        <div className={`text-sm font-medium ${muted ? 'text-soft-2' : 'text-foreground'}`}>{label}</div>
        {detail && (
          <div className="text-xs text-soft-3 mt-0.5 truncate">{detail}</div>
        )}
      </div>
      {trailing ?? (chevron ? <ChevronRight className="w-4 h-4 text-soft-4 flex-shrink-0" /> : null)}
    </>
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${base} w-full hover:bg-soft-3 active:bg-soft-2 transition-colors`}
      >
        {inner}
      </button>
    );
  }
  return <div className={base}>{inner}</div>;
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
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 last:border-b-0">
      <div className="pr-3 min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-soft-3 mt-0.5">{hint}</div>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function IconChip({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-black/25 border border-white/10 text-foreground hover:border-amber-400/40 transition"
    >
      {icon}
      {label}
    </button>
  );
}
