import { useEffect, useState } from 'react';
import { Check, Sparkles, Users, X } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { pairNewFriend } from '../../data/xingwuStore';
import type { FriendSeed, UniverseId } from '../../data/seedUniverse';

interface TouchPairModalProps {
  open: boolean;
  authenticated: boolean;
  activeUniverse?: UniverseId;
  onRequireLogin: () => void;
  onClose: () => void;
  onPaired?: (friend: FriendSeed) => void;
  onStartDm?: (friend: FriendSeed) => void;
}

export function TouchPairModal({
  open,
  authenticated,
  activeUniverse,
  onRequireLogin,
  onClose,
  onPaired,
  onStartDm,
}: TouchPairModalProps) {
  const [stage, setStage] = useState<'ready' | 'confirm' | 'done'>('ready');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [candidate, setCandidate] = useState<FriendSeed | null>(null);

  useEffect(() => {
    if (!open) {
      setStage('ready');
      setSecondsLeft(30);
      setCandidate(null);
      return;
    }
    if (stage !== 'ready') return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 30 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [open, stage]);

  if (!open) return null;

  const handleSimulateTouch = () => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    setStage('confirm');
  };

  const handleConfirmPair = () => {
    const newFriend = pairNewFriend();
    setCandidate(newFriend);
    setStage('done');
    onPaired?.(newFriend);
    toast.success(`已与「${newFriend.nickname}」成为同频好友`, {
      description: '现在可以直接送给Ta一页画面，或邀Ta一起换上同款了。',
    });
  };

  return (
    <div className="fixed inset-0 z-[950] flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-[448px] u-modal-sheet shadow-2xl px-6 pt-5 pb-8 animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-signal-red" />
            <span className="editorial-kicker text-signal-red">
              IN-PERSON ENCOUNTER · 碰一碰
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭"
            className="w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {stage === 'ready' && (
          <div className="flex flex-col items-center text-center py-4 space-y-5">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-foreground/20 animate-ping" />
              <span className="absolute inset-3 rounded-full border border-foreground/25" />
              <div className="w-20 h-20 rounded-full border border-foreground flex flex-col items-center justify-center">
                <Sparkles className="w-5 h-5 text-signal-red mb-1" />
                <span className="text-[11px] font-mono tabular-nums text-foreground">
                  0:{String(secondsLeft).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl font-semibold">
                把手机背面轻轻贴近彼此
              </h3>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[290px]">
                {activeUniverse === 'cinema'
                  ? '在影院散场、影展偶遇同好时轻触一次，互信相遇，没有陌生人打扰。'
                  : activeUniverse === 'music'
                    ? '在演唱会散场、音乐节偶遇同好时轻触一次，互信相遇，没有陌生人打扰。'
                    : activeUniverse === 'anime'
                      ? '在漫展、剧场版点映偶遇同担时轻触一次，互信相遇，没有陌生人打扰。'
                      : activeUniverse === 'sport'
                        ? '在球场看台、赛后聚会偶遇同袍时轻触一次，互信相遇，没有陌生人打扰。'
                        : activeUniverse === 'gaming'
                          ? '在决赛观赛场、线下赛点偶遇战友时轻触一次，互信相遇，没有陌生人打扰。'
                          : activeUniverse === 'fashion'
                            ? '在美术馆特展、秀场外偶遇同好时轻触一次，互信相遇，没有陌生人打扰。'
                            : activeUniverse === 'public'
                              ? '在竞选集会、峰会论坛或书店对谈偶遇同频支持者时轻触一次，互信相遇，没有陌生人打扰。'
                              : '在演出散场、看展或看球偶遇同好时轻触一次，互信相遇，没有陌生人打扰。'}
              </p>
            </div>

            <button
              onClick={handleSimulateTouch}
              className="w-full py-3.5 u-btn-primary bg-foreground text-background text-xs uppercase font-medium hover:opacity-90"
            >
              {authenticated ? '模拟轻触 · 完成碰一碰' : '登录后开启碰一碰'}
            </button>
          </div>
        )}

        {stage === 'confirm' && (
          <div className="flex flex-col items-center text-center py-4 space-y-5">
            <div className="w-14 h-14 rounded-full border border-foreground flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-signal-red" />
            </div>
            <div className="space-y-1.5">
              <p className="editorial-kicker text-signal-red">SIGNAL DETECTED</p>
              <h3 className="font-editorial text-xl font-semibold">
                确认加为同频好友？
              </h3>
              <p className="text-xs text-soft-2">
                成为同频好友后，可以悄悄送给Ta一页画面，或邀Ta一起换上同款。
              </p>
            </div>
            <div className="flex gap-2.5 w-full">
              <button
                onClick={onClose}
                className="flex-1 py-3 u-btn-ghost text-foreground font-medium text-xs"
              >
                暂不添加
              </button>
              <button
                onClick={handleConfirmPair}
                className="flex-1 py-3 u-btn-primary bg-foreground text-background font-medium text-xs"
              >
                确认相遇
              </button>
            </div>
          </div>
        )}

        {stage === 'done' && candidate && (
          <div className="flex flex-col items-center text-center py-4 space-y-5">
            <div className="relative">
              <img
                src={candidate.avatarUrl}
                alt={candidate.nickname}
                className="w-20 aspect-[5/7] u-media-frame object-cover border border-foreground"
              />
              <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 u-badge bg-signal-red text-white flex items-center justify-center">
                <Check className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="space-y-1">
              <h3 className="font-editorial text-xl font-semibold">
                已与 {candidate.nickname} 相遇
              </h3>
              <p className="text-xs text-soft-3">
                共同热爱 ·{' '}
                {activeUniverse === 'music'
                  ? (candidate.musicSharedLove ?? candidate.sharedLove)
                  : activeUniverse === 'cinema'
                    ? (candidate.cinemaSharedLove ?? candidate.sharedLove)
                    : activeUniverse === 'anime'
                      ? (candidate.animeSharedLove ?? candidate.sharedLove)
                      : activeUniverse === 'sport'
                        ? (candidate.sportSharedLove ?? candidate.sharedLove)
                        : activeUniverse === 'gaming'
                          ? (candidate.gamingSharedLove ?? candidate.sharedLove)
                          : activeUniverse === 'fashion'
                            ? (candidate.fashionSharedLove ?? candidate.sharedLove)
                            : activeUniverse === 'public'
                              ? (candidate.publicSharedLove ?? candidate.sharedLove)
                              : candidate.sharedLove}
              </p>
            </div>
            {onStartDm ? (
              <div className="flex gap-2.5 w-full">
                <button
                  onClick={onClose}
                  className="flex-1 py-3.5 u-btn-ghost text-foreground font-medium text-xs"
                >
                  回到星坞
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onStartDm(candidate);
                  }}
                  className="flex-[1.4] py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs"
                >
                  马上打个招呼 →
                </button>
              </div>
            ) : (
              <button
                onClick={onClose}
                className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase"
              >
                回到星坞
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
