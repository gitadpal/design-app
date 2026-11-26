import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { CirclePlus, QrCode, Copy, UserCog, MoreHorizontal, ChevronRight, Camera, Compass, LogIn, Users, Sparkles } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import {
  getSubCovers,
  type Friend,
  type Subscription,
} from '../../data/circleData';
import { CIRCLE_ACCENT, CIRCLE_ACCENT_BADGE, CIRCLE_TILE_ASPECT } from './constants';
import { useRemarks } from './remarksStore';
import { useFriends } from './friendsStore';
import { useSubscriptions } from './subsStore';
import { useMyAvatar, setMyAvatar } from './meAvatarStore';
import { useMyHandle } from './meHandleStore';
import { warmAvatarColors } from './avatarColor';
import { HandleQrSheet } from './HandleQrSheet';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

const FRIEND_GRID_COLS = 4;
const FRIEND_GRID_ROWS = 3;
const FRIEND_GRID_CAPACITY = FRIEND_GRID_COLS * FRIEND_GRID_ROWS;

interface CircleHubProps {
  onOpenAddFriend: () => void;
  onOpenFriend: (handle: string) => void;
  onOpenSubscription: (handle: string) => void;
  onOpenExplore: () => void;
  onOpenSettings: () => void;
  onOpenFriendList: () => void;
}

function FriendTile({ friend, onClick }: { friend: Friend; onClick: () => void }) {
  const remarks = useRemarks();
  const remark = remarks[friend.handle];
  const [prefix, suffix] = friend.handle.split('#');
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full transition active:scale-[0.97]"
    >
      <Card className={`relative ${CIRCLE_TILE_ASPECT} w-full overflow-hidden border border-white/10 hover:border-amber-400/50 transition-colors bg-[#111]`}>
        <ImageWithFallback
          src={friend.avatarUrl}
          alt={remark ?? friend.handle}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.85) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 px-1 pb-1 text-center"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.75)' }}
        >
          {remark ? (
            <div className="font-sans font-bold text-[10px] leading-tight tracking-[0.02em] text-white truncate">
              {remark}
            </div>
          ) : (
            <>
              <div className="font-sans font-bold text-[10px] leading-tight tracking-[0.02em] text-white truncate">
                {prefix}
              </div>
              <div className="font-mono text-[8px] leading-tight text-white/75 tabular-nums truncate">
                #{suffix}
              </div>
            </>
          )}
        </div>
        {friend.hasNewGift && (
          <motion.span
            className="absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ring-black/40"
            style={{ background: CIRCLE_ACCENT_BADGE }}
            animate={{
              scale: [1, 1.4, 1],
              boxShadow: [
                `0 0 4px ${CIRCLE_ACCENT_BADGE}`,
                `0 0 10px ${CIRCLE_ACCENT_BADGE}`,
                `0 0 4px ${CIRCLE_ACCENT_BADGE}`,
              ],
            }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="收到新图片"
          />
        )}
      </Card>
    </button>
  );
}

function MoreTile({ hiddenCount, onClick }: { hiddenCount: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full transition active:scale-[0.97]"
    >
      <Card className={`relative ${CIRCLE_TILE_ASPECT} w-full overflow-hidden border border-dashed border-white/20 hover:border-amber-400/60 bg-glass-1 transition-colors flex flex-col items-center justify-center gap-1`}>
        <MoreHorizontal className="w-4 h-4 text-soft-2" />
        <div className="font-sans font-bold text-[10px] leading-tight text-soft-2">
          更多
        </div>
        {hiddenCount > 0 && (
          <div className="text-[9px] font-mono text-soft-3 tabular-nums">
            +{hiddenCount}
          </div>
        )}
      </Card>
    </button>
  );
}

function SubTile({
  sub,
  covers,
  coverIdx,
  onClick,
}: {
  sub: Subscription;
  covers: string[];
  coverIdx: number;
  onClick: () => void;
}) {
  const front = covers[coverIdx % Math.max(1, covers.length)];
  const behind = covers.slice(1, 3);
  const fan = [
    { rotate: -3, x: -5, y: 5 },
    { rotate: 3, x: 5, y: 3 },
  ];
  const inactive = sub.active === false;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative ${CIRCLE_TILE_ASPECT} w-full overflow-hidden transition active:scale-[0.97]`}
    >
      <div
        className="absolute inset-[10px]"
        style={inactive ? { filter: 'grayscale(1) brightness(0.72)' } : undefined}
      >
      {behind.map((url, i) => {
        const f = fan[Math.min(i, fan.length - 1)];
        return (
          <div
            key={i}
            aria-hidden="true"
            className="absolute inset-0 rounded-xl overflow-hidden border"
            style={{
              transform: `translate(${f.x}px, ${f.y}px) rotate(${f.rotate}deg)`,
              borderColor: 'rgba(245,158,11,0.42)',
              boxShadow: 'var(--deck-sheet-shadow)',
              zIndex: 0,
            }}
          >
            <ImageWithFallback
              src={url}
              alt=""
              className="w-full h-full object-cover"
              style={{ transform: 'scale(1.2)' }}
            />
            <div className="absolute inset-0" style={{ background: 'var(--deck-sheet-dim)' }} />
          </div>
        );
      })}
      <Card
        className="relative w-full h-full overflow-hidden border border-amber-500/50 hover:border-amber-400/80 transition-colors"
        style={{ background: 'var(--deck-front-bg)', boxShadow: 'var(--deck-front-shadow)' }}
      >
        <AnimatePresence>
          <motion.div
            key={coverIdx}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          >
            {front && (
              <ImageWithFallback
                src={front}
                alt={sub.title}
                className="absolute inset-0 w-full h-full object-cover origin-center"
                style={{ transform: 'scale(1.85)' }}
              />
            )}
          </motion.div>
        </AnimatePresence>
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.9) 100%)',
          }}
        />
        {!inactive && sub.unreadCount > 0 && (
          <span
            className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-[#1A1A1A] flex items-center justify-center"
            style={{ background: CIRCLE_ACCENT_BADGE, boxShadow: `0 0 8px ${CIRCLE_ACCENT_BADGE}99` }}
          >
            {sub.unreadCount}
          </span>
        )}
        <div
          className="absolute inset-x-0 bottom-0 p-2"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
        >
          <span
            className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider mb-1 ${
              sub.tier === 'paid'
                ? 'text-[#1A1A1A] bg-amber-400'
                : 'text-white/90 bg-white/20'
            }`}
          >
            {sub.tier === 'paid' ? '✦ 星点' : '免费'}
          </span>
          <div className="text-[12px] font-bold leading-tight text-white truncate">
            {sub.title}
          </div>
          {sub.tagline && (
            <div className="text-[9px] leading-tight text-white/75 line-clamp-2 mt-0.5">
              {sub.tagline.split('。')[0]}
            </div>
          )}
        </div>
      </Card>
      </div>
      {inactive && (
        <span
          className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider text-white bg-black/70 border border-white/25"
        >
          已退订
        </span>
      )}
    </button>
  );
}

export function CircleHub({ onOpenAddFriend, onOpenFriend, onOpenSubscription, onOpenExplore, onOpenSettings, onOpenFriendList }: CircleHubProps) {
  const { authenticated, login } = useAuth();
  const friends = useFriends();
  const handle = useMyHandle();
  const [qrOpen, setQrOpen] = useState(false);

  const myAvatar = useMyAvatar();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const onPickAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMyAvatar(reader.result);
        toast.success('头像已更新');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const subs = useSubscriptions();
  const subCovers = useMemo(
    () => subs.map((s) => getSubCovers(s.creatorHandle, 4)),
    [subs]
  );
  const [coverIdxes, setCoverIdxes] = useState<number[]>(() => subs.map(() => 0));
  useEffect(() => {
    const cyclable = subCovers
      .map((c, i) => (c.length > 1 ? i : -1))
      .filter((i) => i >= 0);
    if (cyclable.length === 0) return;
    const id = setInterval(() => {
      const pick = cyclable[Math.floor(Math.random() * cyclable.length)];
      setCoverIdxes((prev) => {
        const next = prev.slice();
        next[pick] = ((next[pick] ?? 0) + 1) % subCovers[pick].length;
        return next;
      });
    }, 3400);
    return () => clearInterval(id);
  }, [subCovers]);

  const overflow = friends.length > FRIEND_GRID_CAPACITY;
  const visibleFriends = overflow
    ? friends.slice(0, FRIEND_GRID_CAPACITY - 1)
    : friends;
  const hiddenCount = friends.length - visibleFriends.length;

  useEffect(() => {
    warmAvatarColors(friends.map((f) => f.avatarUrl));
  }, [friends]);

  const visibleFriendCount = authenticated ? friends.length : 0;
  const activeSubsCount = authenticated ? subs.filter((s) => s.active !== false).length : 0;

  return (
    <div className="pb-6">
      <div className="px-4 pt-5 pb-4">
        {!authenticated ? (
          <div className="rounded-xl border border-amber-500/20 bg-glass-1 backdrop-blur-sm p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(245,158,11,0.14)', border: `1px solid ${CIRCLE_ACCENT}55` }}
              >
                <Users className="w-5 h-5" style={{ color: CIRCLE_ACCENT }} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground truncate">未登录星坞账号</div>
                <div className="text-xs text-soft-3 mt-0.5 leading-snug">
                  登录后生成专属 ID，添加好友并同步订阅
                </div>
              </div>
            </div>
            <button
              onClick={() => login()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] flex-shrink-0 transition active:scale-95"
              style={{ background: CIRCLE_ACCENT, boxShadow: `0 4px 14px ${CIRCLE_ACCENT}44` }}
            >
              <LogIn className="w-3.5 h-3.5" />
              立即登录
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-500/20 bg-glass-1 backdrop-blur-sm p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => avatarInputRef.current?.click()}
                className="relative flex-shrink-0 transition active:scale-95"
                aria-label="更换头像"
              >
                <div
                  className="w-14 h-14 rounded-full overflow-hidden"
                  style={{ boxShadow: `0 0 0 1.5px ${CIRCLE_ACCENT}99, 0 0 10px ${CIRCLE_ACCENT}44` }}
                >
                  <ImageWithFallback
                    src={myAvatar}
                    alt="我的头像"
                    className="w-full h-full object-cover"
                    style={{ transform: 'scale(1.12)', objectPosition: 'center 28%' }}
                  />
                </div>
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2"
                  style={{ background: CIRCLE_ACCENT, borderColor: 'var(--backdrop-base, #0b0b0d)' }}
                >
                  <Camera className="w-3 h-3 text-[#1A1A1A]" />
                </span>
              </button>

              <div className="flex-1 min-w-0">
                <div className="text-[10px] tracking-[0.14em] text-soft-3 mb-1">我的ID</div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="text-base font-semibold tracking-tight text-foreground tabular-nums truncate">
                      {handle}
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(handle);
                        toast.success('已复制我的ID');
                      }}
                      className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-md text-soft-3 hover:text-amber-300 hover:bg-white/5 transition"
                      aria-label="复制我的ID"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => setQrOpen(true)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-[#1A1A1A] transition active:scale-95"
                      style={{ background: CIRCLE_ACCENT, boxShadow: `0 4px 14px ${CIRCLE_ACCENT}55` }}
                      aria-label="分享二维码"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button
                      onClick={onOpenSettings}
                      className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 bg-black/20 text-soft-2 hover:text-foreground hover:border-amber-400/40 transition"
                      aria-label="圈子设置"
                    >
                      <UserCog className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickAvatar}
            />
          </div>
        )}
      </div>

      {/* 好友 */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              if (!authenticated) {
                toast.info('请先登录账号后再查看好友列表');
                login();
                return;
              }
              onOpenFriendList();
            }}
            className="flex items-center gap-0.5 group"
          >
            <h3 className="font-semibold tracking-tight text-foreground">
              好友 <span className="text-soft-3 font-normal">({visibleFriendCount})</span>
            </h3>
            <ChevronRight className="w-4 h-4 text-soft-3 group-hover:text-amber-300 transition-colors" />
          </button>
          <button
            onClick={() => {
              if (!authenticated) {
                toast.info('请先登录账号后再添加好友');
                login();
                return;
              }
              onOpenAddFriend();
            }}
            className="flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
          >
            <CirclePlus className="w-4 h-4" />
            添加
          </button>
        </div>

        {!authenticated ? (
          <div className="rounded-xl border border-amber-500/20 bg-glass-1 p-5 text-center space-y-3">
            <p className="text-xs text-soft-3">登录后添加好友，互相发送喜欢的海报到对方手机壳。</p>
            <button
              onClick={() => login()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#1A1A1A] transition active:scale-95"
              style={{ background: CIRCLE_ACCENT }}
            >
              <LogIn className="w-3.5 h-3.5" />
              登录查看好友
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {visibleFriends.map((friend) => (
              <FriendTile
                key={friend.handle}
                friend={friend}
                onClick={() => onOpenFriend(friend.handle)}
              />
            ))}
            {overflow && (
              <MoreTile
                hiddenCount={hiddenCount}
                onClick={onOpenFriendList}
              />
            )}
          </div>
        )}
      </div>

      {/* 明星与创作者私域订阅 */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold tracking-tight text-foreground">
            我的订阅 <span className="text-soft-3 font-normal">({activeSubsCount})</span>
          </h3>
          <button
            onClick={onOpenExplore}
            className="flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
          >
            <Compass className="w-4 h-4" />
            发现
          </button>
        </div>
        {!authenticated ? (
          <div className="rounded-xl border border-amber-500/20 bg-glass-1 p-5 text-center space-y-3">
            <p className="text-xs text-soft-3">暂无个人订阅，可先前往发现广场浏览明星与创作者。</p>
            <button
              onClick={onOpenExplore}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-amber-400/40 bg-amber-500/10 text-amber-400 transition active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              浏览发现广场
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 pr-2">
            {subs.map((sub, i) => (
              <SubTile
                key={sub.creatorHandle}
                sub={sub}
                covers={subCovers[i]}
                coverIdx={coverIdxes[i] ?? 0}
                onClick={() => onOpenSubscription(sub.creatorHandle)}
              />
            ))}
          </div>
        )}
      </div>

      <HandleQrSheet open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
