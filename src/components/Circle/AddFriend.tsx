import { useCallback, useState } from 'react';
import { ChevronLeft, QrCode, Copy, Share2, CheckCircle2, Sparkles } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { seedTint, avatarForHandle, type Friend } from '../../data/circleData';
import { CIRCLE_ACCENT } from './constants';
import { useAvatarColor, colorToHsl } from './avatarColor';
import { useMyHandle, HANDLE_RE, isMyHandle } from './meHandleStore';
import { addFriend, findFriend, getFriends } from './friendsStore';
import { isBlocked } from './blockStore';
import { setRemark as setFriendRemark } from './remarksStore';
import { HandleQrSheet } from './HandleQrSheet';
import { QrScanner } from './QrScanner';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

interface AddFriendProps {
  onBack: () => void;
  onAdded: (handle: string) => void;
}

type Mode = 'scan' | 'paste';

const DEMO_SCAN_HANDLES = [
  '清风小溪', '雪松飞鸟', '海港云雀', '墨玉青荷',
  '初夏原野', '青梅竹马', '白鹭洲畔', '红枫知更',
];

export function AddFriend({ onBack, onAdded }: AddFriendProps) {
  const { authenticated, login } = useAuth();
  const myHandle = useMyHandle();
  const [mode, setMode] = useState<Mode>('scan');
  const [pasted, setPasted] = useState('');
  const [remark, setRemark] = useState('');
  const [qrOpen, setQrOpen] = useState(false);
  const [scanned, setScanned] = useState<string | null>(null);
  const trimmed = pasted.trim();
  const valid = HANDLE_RE.test(trimmed);

  if (!authenticated) {
    return (
      <div className="pb-6 min-h-screen flex flex-col">
        <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={onBack} className="text-foreground" aria-label="返回">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="text-base font-semibold tracking-tight text-foreground">
              添加好友
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/20 bg-glass-1 p-6 text-center space-y-4">
            <p className="text-sm text-soft-2 leading-relaxed">登录后生成你的专属 ID，即可添加好友并互传海报。</p>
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

  const selectMode = (m: Mode) => {
    setMode(m);
    setScanned(null);
  };

  const handleScanDetect = useCallback((value: string): boolean => {
    const candidate = value.split('/').pop()?.trim() ?? '';
    if (!HANDLE_RE.test(candidate)) return false;
    setScanned(candidate);
    setRemark('');
    toast.success(`已识别 ${candidate} — 请确认添加`);
    return true;
  }, []);

  const mockScan = () => {
    const takenBases = new Set(getFriends().map((f) => f.handle.split('#')[0]));
    const pool = DEMO_SCAN_HANDLES.filter((b) => !takenBases.has(b));
    const bases = pool.length ? pool : DEMO_SCAN_HANDLES;
    const base = bases[Math.floor(Math.random() * bases.length)];
    const tag = String(Math.floor(1000 + Math.random() * 9000));
    handleScanDetect(`${base}#${tag}`);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(myHandle);
    toast.success('已复制我的ID');
  };

  const handleShareLink = () => {
    navigator.clipboard?.writeText(myHandle);
    toast.info(`已复制我的ID：${myHandle}`);
  };

  const addHandle = (handle: string) => {
    if (isMyHandle(handle)) {
      toast.error('不能添加自己为好友');
      return;
    }
    if (isBlocked(handle)) {
      toast.error('该账号已被拉黑，请先在黑名单中解除');
      return;
    }
    const existing = findFriend(handle);
    if (existing) {
      const r = remark.trim();
      if (r) setFriendRemark(handle, r);
      toast.info(`${handle} 已是你的好友`);
      onAdded(handle);
      return;
    }
    const newFriend: Friend = {
      handle,
      avatarSeed: handle.split('#')[0] || handle,
      avatarUrl: avatarForHandle(handle),
      addedAt: new Date().toISOString(),
      sentCount: 0,
      receivedCount: 0,
    };
    addFriend(newFriend);
    const r = remark.trim();
    if (r) setFriendRemark(handle, r);
    toast.success(`已将 ${handle} 添加为好友`);
    onAdded(handle);
  };

  return (
    <div className="pb-6 min-h-screen">
      <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={onBack} className="text-foreground" aria-label="返回">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-base font-semibold tracking-tight text-foreground">
            添加好友
          </div>
        </div>
      </div>

      <div className="px-4 pt-5">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-glass-1 border border-white/10">
          {(['scan', 'paste'] as Mode[]).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                onClick={() => selectMode(m)}
                className={`h-9 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-amber-500 text-[#1A1A1A] shadow'
                    : 'text-soft-2 hover:text-foreground'
                }`}
              >
                {m === 'scan' ? '扫码添加' : '输入 ID'}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'scan' ? (
        <div className="px-4 pt-5">
          {scanned ? (
            <>
              <div className="flex items-center gap-1.5 mb-3 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                二维码已识别 — 请确认添加
              </div>
              <FriendConfirmCard
                handle={scanned}
                remark={remark}
                onRemarkChange={setRemark}
                onAdd={() => addHandle(scanned)}
                secondary={{ label: '重新扫码', onClick: () => { setScanned(null); setRemark(''); } }}
              />
            </>
          ) : (
            <>
              <QrScanner active={mode === 'scan'} onDetect={handleScanDetect} />
              <p className="text-center text-sm text-soft-3 mt-4">
                对准好友的圈子二维码
              </p>
              <button
                onClick={mockScan}
                className="mt-3 w-full h-10 flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium border border-dashed border-white/15 text-soft-2 hover:text-foreground hover:border-amber-400/40 transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> 模拟扫码（演示）
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="px-4 pt-5">
          <label className="text-[10px] tracking-[0.16em] text-soft-3">
            好友 ID
          </label>
          <input
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder="例如：晚风轻语#9182"
            autoComplete="off"
            spellCheck={false}
            className="mt-1.5 w-full h-12 px-4 rounded-xl bg-glass-1 border border-white/10 text-foreground placeholder:text-soft-4 font-mono text-sm focus:outline-none focus:border-amber-400/50"
          />
          <p className="mt-2 text-xs text-soft-3 leading-relaxed">
            好友 ID 格式如 <span className="font-mono text-soft-2">昵称#1234</span>，可请好友在「圈子 → 我的ID」中复制发给你。
          </p>

          {valid && (
            <div className="mt-5">
              <FriendConfirmCard
                handle={trimmed}
                remark={remark}
                onRemarkChange={setRemark}
                onAdd={() => addHandle(trimmed)}
              />
            </div>
          )}
        </div>
      )}

      <div className="mx-4 my-6 border-t border-white/10" />
      <div className="px-4">
        <div className="text-[10px] tracking-[0.16em] text-soft-3 mb-2">
          或分享我的ID
        </div>
        <div className="rounded-2xl border border-white/10 bg-glass-1 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="font-mono text-sm text-foreground tabular-nums">
              {myHandle}
            </div>
            <button
              onClick={() => setQrOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/25 border border-white/10 text-foreground hover:bg-black/40"
            >
              <QrCode className="w-3.5 h-3.5" />
              二维码
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={handleCopy}
              className="h-9 flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium bg-black/25 border border-white/10 text-foreground hover:bg-black/40 transition"
            >
              <Copy className="w-3.5 h-3.5" /> 复制
            </button>
            <button
              onClick={handleShareLink}
              className="h-9 flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium bg-black/25 border border-white/10 text-foreground hover:bg-black/40 transition"
            >
              <Share2 className="w-3.5 h-3.5" /> 分享我的ID
            </button>
          </div>
        </div>
      </div>

      <HandleQrSheet open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

function FriendConfirmCard({
  handle,
  remark,
  onRemarkChange,
  onAdd,
  secondary,
}: {
  handle: string;
  remark: string;
  onRemarkChange: (v: string) => void;
  onAdd: () => void;
  secondary?: { label: string; onClick: () => void };
}) {
  const avatarUrl = avatarForHandle(handle);
  const themeColor = useAvatarColor(avatarUrl, seedTint(handle || 'preview'));
  const [ch, csRaw, clRaw] = colorToHsl(themeColor);
  const cs = Math.min(90, Math.max(45, csRaw));
  const cl = Math.min(62, Math.max(38, clRaw));
  const cardBg = `linear-gradient(135deg, hsla(${ch}, ${cs}%, ${cl}%, 0.24) 0%, hsla(${ch}, ${cs}%, ${cl}%, 0.06) 70%), var(--tint-card-base)`;
  const cardBorder = `hsla(${ch}, ${cs}%, 62%, 0.45)`;

  return (
    <div
      className="rounded-2xl border p-4 flex flex-col gap-3 backdrop-blur-sm"
      style={{ background: cardBg, borderColor: cardBorder }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 ring-1 ring-black/10 dark:ring-white/15"
          style={{ background: seedTint(handle) }}
        >
          <ImageWithFallback src={avatarUrl} alt={handle} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold tabular-nums text-foreground truncate">{handle}</div>
          <div className="text-[11px] flex items-center gap-1 text-emerald-600 dark:text-emerald-400 mt-0.5">
            <CheckCircle2 className="w-3 h-3" />
            ID 已核验
          </div>
        </div>
      </div>

      <div>
        <label className="text-[10px] tracking-[0.16em] text-soft-3">好友备注</label>
        <input
          value={remark}
          onChange={(e) => onRemarkChange(e.target.value)}
          placeholder="设置备注名（选填）"
          className="mt-1.5 w-full h-10 px-3 rounded-lg bg-soft-2 border border-soft-2 text-sm text-foreground placeholder:text-soft-4 focus:outline-none focus:border-amber-400/50"
        />
      </div>

      {secondary ? (
        <div className="flex gap-2">
          <button
            onClick={secondary.onClick}
            className="flex-1 h-11 rounded-xl text-sm font-medium border border-white/10 bg-black/20 text-foreground hover:bg-black/30 transition active:scale-95"
          >
            {secondary.label}
          </button>
          <button
            onClick={onAdd}
            className="flex-1 h-11 rounded-xl text-sm font-semibold text-[#1A1A1A] transition active:scale-95"
            style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 18px ${CIRCLE_ACCENT}55` }}
          >
            加为好友 →
          </button>
        </div>
      ) : (
        <button
          onClick={onAdd}
          className="w-full h-11 rounded-xl text-sm font-semibold text-[#1A1A1A] transition active:scale-95"
          style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 18px ${CIRCLE_ACCENT}55` }}
        >
          加为好友 →
        </button>
      )}
    </div>
  );
}
