import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  QrCode,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  SWAP_MARKET_CARDS,
  getUniverseProfile,
  type FriendSeed,
  type SwapMarketItem,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  type DirectMessage,
  type XingwuState,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { colorToHsl, useAvatarColor, warmAvatarColors } from '../Circle/avatarColor';
import { useMyAvatar } from '../Circle/meAvatarStore';
import { AddFriendModal } from './AddFriendModal';
import { EditorialCardView } from './EditorialCardView';
import { NowMiniTrigger } from './UniverseChrome';
import {
  FriendDirectDrawer,
  type GiftableCardOption,
} from './FriendDirectDrawer';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';

interface ResonateTabProps {
  state: XingwuState;
  authenticated: boolean;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  initialDmFriendId?: string | null;
  onClearInitialDm?: () => void;
  onRequireLogin: () => void;
  onOpenTouchPair: () => void;
  onOpenNowSheet: () => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
  onOpenDeviceBinding?: () => void;
  onGoToAgents?: () => void;
}

const DRIFT_ASPECTS = ['aspect-[5/7]', 'aspect-[4/5]', 'aspect-[2/3]', 'aspect-[5/6]'];
const AMBIENT_PRIMARY_BTN =
  'bg-signal-red/18 hover:bg-signal-red/26 border border-signal-red/40 text-foreground';

const UNIVERSE_RESONATE_META: Record<
  UniverseId,
  {
    friendNoun: string;
    stripTags: [string, string, string];
    loggedOutTitle: string;
    wallSubA: [string, string];
    wallSubB: [string, string];
    topicPhrase: string;
    frameNoun: string;
  }
> = {
  cinema: {
    friendNoun: '影友',
    stripTags: ['35MM', '4K DM', '碰一碰'],
    loggedOutTitle: '与同频影友私信聊电影，互递背屏底片',
    wallSubA: ['同屏光影', '35MM ARCHIVE'],
    wallSubB: ['银盐微光', 'CURATED PRINTS'],
    topicPhrase: '喜欢的电影瞬间',
    frameNoun: '剧照',
  },
  music: {
    friendNoun: '乐友',
    stripTags: ['LIVE', '独家写真', '碰一碰'],
    loggedOutTitle: '与同频乐友私信聊演出，互递背屏胶片',
    wallSubA: ['现场声浪', 'TOUR ARCHIVE'],
    wallSubB: ['独家写真', 'STAR PHOTOBOOK'],
    topicPhrase: '喜欢的明星独家写真与演出幕后',
    frameNoun: '演出胶片',
  },
  anime: {
    friendNoun: '同担',
    stripTags: ['RISO', '原画直传', '碰一碰'],
    loggedOutTitle: '与同担好友私信聊番剧，互递孔版原画',
    wallSubA: ['次元共鸣', 'RISO ARTBOOK'],
    wallSubB: ['特典画幅', 'CURATED PRINTS'],
    topicPhrase: '喜欢的角色原画与名台词',
    frameNoun: '原画特绘',
  },
  sport: {
    friendNoun: '球友',
    stripTags: ['MATCHDAY', '战报直传', '碰一碰'],
    loggedOutTitle: '与看台球友私信约球，互递赛场特刊',
    wallSubA: ['主场荣光', 'MATCHDAY ARCHIVE'],
    wallSubB: ['传奇底片', 'CLUB PRINTS'],
    topicPhrase: '主队比赛日与传奇瞬间',
    frameNoun: '赛场特刊',
  },
  gaming: {
    friendNoun: '队友',
    stripTags: ['ARENA', '高光直传', '碰一碰'],
    loggedOutTitle: '与战区队友私信组队，互递冠军高光',
    wallSubA: ['冠军穹顶', 'ARENA TELEMETRY'],
    wallSubB: ['高光定格', 'MVP PRINTS'],
    topicPhrase: '喜欢的战队高光与冠军时刻',
    frameNoun: '高光画幅',
  },
  fashion: {
    friendNoun: '同好',
    stripTags: ['RUNWAY', '印样直传', '碰一碰'],
    loggedOutTitle: '与审美同好私信看展，互递高定印样',
    wallSubA: ['廓形美学', 'GALLERY PLATE'],
    wallSubB: ['极简留白', 'ATELIER PRINTS'],
    topicPhrase: '高定秀场与当代艺术摄影',
    frameNoun: '秀场印样',
  },
  public: {
    friendNoun: '同频读者',
    stripTags: ['CAMPAIGN', '海报直传', '碰一碰'],
    loggedOutTitle: '与全球同频读者私信共读，互递竞选海报与头版',
    wallSubA: ['全球同频', 'CAMPAIGN SYNC'],
    wallSubB: ['时代铅字', 'SUMMIT PRESS'],
    topicPhrase: '在任领袖头版、竞选集会海报与世纪演说',
    frameNoun: '头版海报',
  },
};

function formatRelativeSnippetTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60_000);
  if (diffMin < 1) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}小时前`;
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function summarizeLastMessage(
  messages: DirectMessage[],
  fallbackLine: string,
): { text: string; time: string } {
  if (messages.length === 0) {
    return { text: fallbackLine, time: '' };
  }
  const last = messages[messages.length - 1];
  const time = formatRelativeSnippetTime(last.sentAt);
  if (last.kind === 'frame') {
    const label = last.card?.headline ? `《${last.card.headline.replace(/[《》]/g, '')}》` : '一帧画面';
    const prefix = last.sender === 'friend' ? '[递来一帧]' : '[已递一帧]';
    return {
      text: last.text ? `${prefix} ${last.text}` : `${prefix} ${label}`,
      time,
    };
  }
  if (last.kind === 'invite') {
    return {
      text: `[同屏邀约] ${last.inviteTime ?? '今晚'} · ${last.text ?? last.card?.headline ?? '一起显影'}`,
      time,
    };
  }
  return {
    text: last.text ?? fallbackLine,
    time,
  };
}

function FriendDmRow({
  friend,
  remark,
  isCinema,
  isMusic,
  isAnime,
  isSport,
  isGaming,
  isFashion,
  isPublic,
  currentDisplay,
  messages,
  hasUnread,
  onOpenDm,
  onOpenPreview,
}: {
  friend: FriendSeed;
  remark?: string;
  isCinema: boolean;
  isMusic: boolean;
  isAnime: boolean;
  isSport: boolean;
  isGaming: boolean;
  isFashion: boolean;
  isPublic: boolean;
  currentDisplay: EditorialCardSpec;
  messages: DirectMessage[];
  hasUnread: boolean;
  onOpenDm: () => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
}) {
  const theme = useAvatarColor(friend.avatarUrl, '#D4883A');
  const [th, tsRaw, tlRaw] = useMemo(() => colorToHsl(theme), [theme]);
  const ts = Math.min(86, Math.max(44, tsRaw));
  const tl = Math.min(60, Math.max(38, tlRaw));
  const h2 = (th + 26) % 360;

  // Softer chromatic whisper for clean borderless hairline rows.
  const diffraction =
    `radial-gradient(48% 135% at 0% 50%, hsla(${th}, ${ts}%, ${tl}%, 0.09) 0%, transparent 64%), ` +
    `radial-gradient(36% 105% at 14% 50%, hsla(${h2}, ${ts}%, ${tl}%, 0.05) 0%, transparent 56%)`;
  const ring = `0 0 0 1.5px hsla(${th}, ${ts}%, ${tl}%, 0.56), 0 0 6px hsla(${th}, ${ts}%, ${tl}%, 0.18)`;

  const displayName = remark ?? friend.nickname;
  const suffix = friend.handle.split('#')[1] ?? '';
  const friendCard = isCinema
    ? friend.cinemaDisplayCard ?? friend.displayCard ?? currentDisplay
    : isMusic
      ? friend.musicDisplayCard ?? friend.displayCard ?? currentDisplay
      : isAnime
        ? friend.animeDisplayCard ?? friend.displayCard ?? currentDisplay
        : isSport
          ? friend.sportDisplayCard ?? friend.displayCard ?? currentDisplay
          : isGaming
            ? friend.gamingDisplayCard ?? friend.displayCard ?? currentDisplay
            : isFashion
              ? friend.fashionDisplayCard ?? friend.displayCard ?? currentDisplay
              : isPublic
                ? friend.publicDisplayCard ?? friend.displayCard ?? currentDisplay
                : friend.displayCard ?? currentDisplay;
  const fallbackLine = isCinema
    ? friend.cinemaMoodLine ?? friend.cinemaSharedLove ?? friend.sharedLove
    : isMusic
      ? friend.musicMoodLine ?? friend.musicSharedLove ?? friend.sharedLove
      : isAnime
        ? friend.animeMoodLine ?? friend.animeSharedLove ?? friend.sharedLove
        : isSport
          ? friend.sportMoodLine ?? friend.sportSharedLove ?? friend.sharedLove
          : isGaming
            ? friend.gamingMoodLine ?? friend.gamingSharedLove ?? friend.sharedLove
            : isFashion
              ? friend.fashionMoodLine ?? friend.fashionSharedLove ?? friend.sharedLove
              : isPublic
                ? friend.publicMoodLine ?? friend.publicSharedLove ?? friend.sharedLove
                : friend.metAt;
  const { text: previewLine, time: lastTime } = summarizeLastMessage(
    messages,
    fallbackLine,
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpenDm}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenDm();
        }
      }}
      className="group relative w-full px-1 py-3 flex items-center gap-3 text-left transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.05] overflow-hidden cursor-pointer"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ background: diffraction }}
      />

      {/* Avatar + Unread Pulse */}
      <div className="relative z-10 shrink-0">
        <div
          className="w-12 h-12 rounded-full overflow-hidden"
          style={{ boxShadow: ring }}
        >
          <img
            src={friend.avatarUrl}
            alt={displayName}
            className="w-full h-full object-cover"
          />
        </div>
        {hasUnread && (
          <motion.span
            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-signal-red ring-2 ring-background"
            animate={{ scale: [1, 1.32, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="未读私信"
          />
        )}
      </div>

      {/* Name, Handle, Last Message */}
      <div className="relative z-10 flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-editorial text-sm font-semibold text-foreground truncate">
              {displayName}
            </span>
            {suffix && (
              <span className="font-mono text-[10px] text-soft-3 tabular-nums shrink-0">
                #{suffix}
              </span>
            )}
          </div>
          {lastTime && (
            <span className="font-mono text-[9.5px] text-soft-3 shrink-0">
              {lastTime}
            </span>
          )}
        </div>
        <p
          className={`text-[11.5px] truncate mt-0.5 ${
            hasUnread ? 'text-foreground font-medium' : 'text-soft-2'
          }`}
        >
          {previewLine}
        </p>
      </div>

      {/* Friend's Live Back-Screen Micro Preview */}
      <div className="relative z-10 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenPreview({
              card: friendCard,
              actionLabel: '长按显影同款画面',
            });
          }}
          aria-label={`显影预览 ${displayName} 的画幅`}
          className="relative w-9 aspect-[5/7] u-media-frame overflow-hidden border border-foreground/15 hover:border-signal-red transition-colors"
        >
          <EditorialCardView spec={friendCard} className="w-full h-full" />
        </button>
        <ChevronRight className="w-4 h-4 text-soft-4" />
      </div>
    </div>
  );
}

export function ResonateTab({
  state,
  authenticated,
  activeUniverse,
  currentDisplay,
  unseenCount,
  initialDmFriendId,
  onClearInitialDm,
  onRequireLogin,
  onOpenTouchPair,
  onOpenNowSheet,
  onOpenPreview,
}: ResonateTabProps) {
  const isCinema = activeUniverse === 'cinema';
  const isMusic = activeUniverse === 'music';
  const isAnime = activeUniverse === 'anime';
  const isSport = activeUniverse === 'sport';
  const isGaming = activeUniverse === 'gaming';
  const isFashion = activeUniverse === 'fashion';
  const isPublic = activeUniverse === 'public';
  const universeProfile = getUniverseProfile(activeUniverse);
  const resonateMeta = UNIVERSE_RESONATE_META[activeUniverse];
  const myAvatar = useMyAvatar();

  const [friendQuery, setFriendQuery] = useState('');
  const [allFriendsOpen, setAllFriendsOpen] = useState(false);
  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [addFriendTab, setAddFriendTab] = useState<'id' | 'qr'>('id');

  useEffect(() => {
    warmAvatarColors(state.friends.map((f) => f.avatarUrl));
  }, [state.friends]);

  useEffect(() => {
    if (initialDmFriendId && authenticated) {
      setActiveFriendId(initialDmFriendId);
      onClearInitialDm?.();
    }
  }, [initialDmFriendId, authenticated, onClearInitialDm]);

  const renderOverlay = (node: ReactNode) => {
    const host =
      typeof document !== 'undefined'
        ? document.getElementById('xingwu-overlay-root')
        : null;
    return host ? createPortal(node, host) : node;
  };

  const universeAgents = state.agents.filter(
    (a) => a.category === activeUniverse,
  );

  const giftableCards: GiftableCardOption[] = useMemo(() => {
    const unsealed = state.vault.filter((v) => !v.sealed);
    const raw: GiftableCardOption[] = [
      ...universeAgents.map((a) => ({
        label: `${universeProfile.darkroomTabLabel}新片 · ${a.latestCard.headline}`,
        card: a.latestCard,
        fromDarkroom: true,
      })),
      {
        label: `LIVE · ${state.currentDisplay.headline}`,
        card: state.currentDisplay,
      },
      ...unsealed.map((v) => ({
        label: v.card.headline,
        card: v.card,
      })),
    ];
    const seen = new Set<string>();
    return raw.filter((item) => {
      const key = `${item.card.id}|${item.card.imageUrl ?? ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [universeAgents, state.currentDisplay, state.vault]);

  const sortedFriends = useMemo(() => {
    return state.friends
      .map((f, idx) => {
        const thread = state.directMessages[f.id] ?? [];
        const lastIso = thread[thread.length - 1]?.sentAt;
        const lastMs = lastIso ? new Date(lastIso).getTime() : 0;
        return {
          f,
          idx,
          unread: state.unreadFriendIds.includes(f.id) ? 0 : 1,
          lastMs: Number.isNaN(lastMs) ? 0 : lastMs,
        };
      })
      .sort((a, b) => a.unread - b.unread || b.lastMs - a.lastMs || a.idx - b.idx)
      .map((x) => x.f);
  }, [state.friends, state.unreadFriendIds, state.directMessages]);

  const filteredFriends = useMemo(() => {
    const q = friendQuery.trim().toLowerCase();
    if (!q) return sortedFriends;
    return sortedFriends.filter((f) => {
      const remark = state.friendRemarks[f.id]?.toLowerCase() ?? '';
      return (
        f.nickname.toLowerCase().includes(q) ||
        f.handle.toLowerCase().includes(q) ||
        remark.includes(q)
      );
    });
  }, [sortedFriends, state.friendRemarks, friendQuery]);

  const previewFriends = sortedFriends.slice(0, 3);

  const activeDmFriend = useMemo(
    () => state.friends.find((f) => f.id === activeFriendId) ?? null,
    [state.friends, activeFriendId],
  );

  const universeDrift = SWAP_MARKET_CARDS.filter(
    (m) => m.category === activeUniverse,
  );
  const visibleDrift =
    universeDrift.length >= 3
      ? universeDrift
      : [...SWAP_MARKET_CARDS].sort(
          (a, b) =>
            (a.category === activeUniverse ? 0 : 1) -
            (b.category === activeUniverse ? 0 : 1),
        );

  const handleCopyMyHandle = async () => {
    if (!state.myHandle) return;
    try {
      await navigator.clipboard?.writeText(state.myHandle);
      toast.success('已复制我的星坞 ID');
    } catch {
      toast.info(`我的星坞 ID：${state.myHandle}`);
    }
  };

  const handleCopyWechatInvite = async () => {
    const handle = state.myHandle || '星河小筑#4821';
    const inviteText = `我在「星坞」用随身背屏记录${resonateMeta.topicPhrase}，即使暂无硬件也能直接虚拟体验。加我星坞 ID：${handle}，一起互递${resonateMeta.frameNoun}到背屏！`;
    try {
      await navigator.clipboard?.writeText(inviteText);
      toast.success('已复制微信同频邀请', {
        description: '发给好友即可直接体验并互递画幅（无需硬件也能先虚拟同频）。',
      });
    } catch {
      toast.info('已生成同频邀请，可发送你的星坞 ID 给微信好友');
    }
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-7">
      {/* ================================================================= */}
      {/* LAYER A — Identity Bar + Recent Pals + "See All Pals" Entry       */}
      {/* ================================================================= */}
      <section className="space-y-3">
        {/* Single-Row Top Bar: [Avatar + My ID + Copy + QR] | [+ 添加] */}
        <div className="flex items-center justify-between gap-2 pb-1">
          {authenticated ? (
            <div className="min-w-0 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-foreground/15 shrink-0 bg-card">
                <img
                  src={myAvatar}
                  alt="我的头像"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: 'center 28%', transform: 'scale(1.12)' }}
                />
              </div>
              <div className="min-w-0 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyMyHandle}
                  aria-label="复制我的星坞 ID"
                  className="min-w-0 inline-flex items-center gap-1.5 text-left group"
                >
                  <span className="font-mono text-sm font-semibold text-foreground tabular-nums truncate">
                    {state.myHandle}
                  </span>
                  <Copy className="w-3.5 h-3.5 text-soft-3 group-hover:text-foreground shrink-0 transition-colors" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddFriendTab('qr');
                    setAddFriendOpen(true);
                  }}
                  aria-label="我的二维码"
                  className="w-7 h-7 rounded-md border border-border/80 bg-glass-1 flex items-center justify-center hover:border-signal-red transition-colors shrink-0"
                >
                  <QrCode className="w-3.5 h-3.5 text-signal-red" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequireLogin}
              className={`px-3 py-1.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium shrink-0`}
            >
              登录星坞 ID
            </button>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!authenticated) {
                  onRequireLogin();
                  return;
                }
                setAddFriendTab('id');
                setAddFriendOpen(true);
              }}
              className="inline-flex items-center gap-1 h-8 px-2.5 u-btn-ghost text-[11px] font-medium text-foreground shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-signal-red" />
              <span>添加</span>
            </button>
            <NowMiniTrigger
              currentDisplay={currentDisplay}
              isLive={Boolean(state.activeScreening)}
              unseenCount={unseenCount}
              onOpen={onOpenNowSheet}
            />
          </div>
        </div>

        {!authenticated ? (
          <div className="u-surface bg-glass-1 py-6 px-5 text-center space-y-4">
            {/* Tasteful non-personal visual preview strip */}
            <div className="flex items-center justify-center gap-2.5 pt-1">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="relative w-14 aspect-[5/7] u-media-frame overflow-hidden border border-foreground/15 bg-card/70 shadow-sm"
                  style={{
                    transform:
                      idx === 0
                        ? 'rotate(-4deg) translateY(2px)'
                        : idx === 2
                          ? 'rotate(4deg) translateY(2px)'
                          : 'none',
                  }}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}editorial/fan_portrait_${idx + 1}.jpg`}
                    alt=""
                    aria-hidden
                    className="w-full h-full object-cover opacity-55 blur-[2px] scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <span className="absolute bottom-1.5 inset-x-1 text-center font-mono text-[8px] text-white/90">
                    {resonateMeta.stripTags[idx] ?? '碰一碰'}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <p className="font-mono text-[10px] tracking-wider text-signal-red">
                实时背屏互看 · 一对一私信 · 散场碰一碰
              </p>
              <h3 className="font-editorial text-base font-semibold">
                {resonateMeta.loggedOutTitle}
              </h3>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[270px] mx-auto">
                登录后即可生成你的专属星坞 ID，查看好友 LIVE 背屏、一对一私信，或在散场时面对面碰一碰加友。
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onRequireLogin}
                className={`px-5 py-2.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium uppercase`}
              >
                立即登录星坞
              </button>
              <button
                type="button"
                onClick={onOpenTouchPair}
                className="px-4 py-2.5 u-btn-ghost bg-background/70 text-foreground text-xs font-medium"
              >
                了解碰一碰
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-foreground/[0.08] hairline-fade-t hairline-fade-b">
            {previewFriends.map((fr) => (
              <FriendDmRow
                key={fr.id}
                friend={fr}
                remark={state.friendRemarks[fr.id]}
                isCinema={isCinema}
                isMusic={isMusic}
                isAnime={isAnime}
                isSport={isSport}
                isGaming={isGaming}
                isFashion={isFashion}
                isPublic={isPublic}
                currentDisplay={currentDisplay}
                messages={state.directMessages[fr.id] ?? []}
                hasUnread={state.unreadFriendIds.includes(fr.id)}
                onOpenDm={() => setActiveFriendId(fr.id)}
                onOpenPreview={onOpenPreview}
              />
            ))}

            {sortedFriends.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFriendQuery('');
                  setAllFriendsOpen(true);
                }}
                className="w-full px-1 py-3 hover:bg-foreground/[0.03] transition-colors flex items-center justify-between gap-2 text-left"
              >
                <span className="text-xs font-medium text-foreground truncate">
                  查看全部 {sortedFriends.length} 位{resonateMeta.friendNoun}
                </span>
                <div className="flex items-center gap-2 text-soft-3 shrink-0">
                  {state.unreadFriendIds.length > 0 && (
                    <span
                      aria-label={`${state.unreadFriendIds.length} 条未读私信`}
                      className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#D96B52] text-[#FAF9F7] font-mono text-[10px] font-semibold inline-flex items-center justify-center tabular-nums"
                    >
                      {state.unreadFriendIds.length}
                    </span>
                  )}
                  <Search className="w-3.5 h-3.5" />
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleCopyWechatInvite}
          className="w-full px-3.5 py-2.5 u-surface bg-glass-1 hover:bg-secondary/75 transition-colors flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Share2 className="w-4 h-4 text-signal-red shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                微信邀请好友同频（Ta 无需硬件也能虚拟接收）
              </p>
              <p className="text-[10.5px] text-soft-3 truncate">
                复制邀请口令发给亲近的人，互相递帧到背屏
              </p>
            </div>
          </div>
          <span className="font-mono text-[10.5px] text-signal-red shrink-0">
            复制邀请 →
          </span>
        </button>
      </section>

      {/* ================================================================= */}
      {/* LAYER B — Community Inspiration Wall (同好精选)                    */}
      {/* ================================================================= */}
      <section className="relative pt-4 hairline-fade-t pb-2">
        {(() => {
          const renderDriftTile = (item: SwapMarketItem, idx: number) => {
            const coCount = 18 + ((idx * 17) % 48);
            const aspectClass = DRIFT_ASPECTS[idx % DRIFT_ASPECTS.length];
            return (
              <div key={item.id} className="relative z-10 space-y-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    onOpenPreview({
                      card: item.card,
                      actionLabel: state.boundDevice ? '长按显影至背屏' : '长按显影至虚拟背屏',
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenPreview({
                        card: item.card,
                        actionLabel: state.boundDevice ? '长按显影至背屏' : '长按显影至虚拟背屏',
                      });
                    }
                  }}
                  className={`relative ${aspectClass} w-full u-media-frame overflow-hidden ring-1 ring-foreground/[0.06] shadow-[0_14px_32px_rgba(0,0,0,0.20)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.62)] block group cursor-pointer transition-transform duration-500 hover:-translate-y-0.5`}
                >
                  <EditorialCardView
                    spec={item.card}
                    className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                  />

                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(8,7,6,0.82) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5 min-w-0">
                    <img
                      src={item.ownerAvatar}
                      alt={item.ownerNickname}
                      className="w-4 h-4 rounded-full object-cover ring-1 ring-white/30 shrink-0"
                    />
                    <span className="text-[10px] font-medium text-[#F5F5F3] truncate">
                      {item.ownerNickname}
                    </span>
                  </div>
                </div>

                <div className="px-0.5 space-y-0.5">
                  <h3 className="font-editorial text-[13px] font-semibold text-foreground truncate leading-snug">
                    {item.card.headline}
                  </h3>
                  <p className="font-mono text-[10px] text-soft-3 tabular-nums truncate">
                    {coCount} 人收藏 · {item.card.metaLeft}
                  </p>
                </div>
              </div>
            );
          };

          const leftCol = visibleDrift
            .map((item, idx) => ({ item, idx }))
            .filter(({ idx }) => idx % 2 === 0);
          const rightCol = visibleDrift
            .map((item, idx) => ({ item, idx }))
            .filter(({ idx }) => idx % 2 === 1);

          const renderSubmergedTitle = (
            title: string,
            sub: string,
            align: 'left' | 'right',
            large = false,
            delaySec = 0,
          ) => (
            <div
              aria-hidden="true"
              style={{ animationDelay: `${delaySec}s` }}
              className={`pointer-events-none select-none relative z-0 -mb-2 px-0.5 submerged-float ${
                align === 'right' ? 'text-right' : 'text-left'
              }`}
            >
              <p
                className={`font-editorial font-black leading-[0.95] tracking-[0.06em] blur-[0.3px] ${
                  large
                    ? 'text-[26px] text-foreground/[0.12]'
                    : 'text-[22px] text-foreground/[0.10]'
                }`}
              >
                {title}
              </p>
              <p className="font-mono text-[8px] tracking-[0.28em] text-foreground/[0.16] uppercase mt-0.5">
                {sub}
              </p>
            </div>
          );

          return (
            <div className="relative z-10 grid grid-cols-2 gap-x-4 items-start">
              <div className="pt-4 flex flex-col gap-6">
                {leftCol.map(({ item, idx }, colIdx) => (
                  <div key={item.id} className="contents">
                    {renderDriftTile(item, idx)}
                    {colIdx === 0 &&
                      leftCol.length > 1 &&
                      renderSubmergedTitle(
                        resonateMeta.wallSubA[0],
                        resonateMeta.wallSubA[1],
                        'left',
                        false,
                        -2.1,
                      )}
                  </div>
                ))}
              </div>
              <div className="pt-3 flex flex-col gap-6">
                {renderSubmergedTitle(
                  '同好精选',
                  'COMMUNITY PRINTS',
                  'right',
                  true,
                  0,
                )}
                {rightCol.map(({ item, idx }, colIdx) => (
                  <div key={item.id} className="contents">
                    {renderDriftTile(item, idx)}
                    {colIdx === 1 &&
                      rightCol.length > 2 &&
                      renderSubmergedTitle(
                        resonateMeta.wallSubB[0],
                        resonateMeta.wallSubB[1],
                        'right',
                        false,
                        -4.2,
                      )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* ================================================================= */}
      {/* Modal 0: Full Searchable "See All Pals" Sheet (z-[890])           */}
      {/* ================================================================= */}
      {allFriendsOpen &&
        renderOverlay(
          <div
            onClick={() => setAllFriendsOpen(false)}
            className="fixed inset-0 z-[890] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col w-full max-w-[448px] h-[92%] bg-background u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
            >
              <div className="shrink-0 backdrop-blur-md bg-background/85 border-b border-border px-4 pt-4 pb-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setAllFriendsOpen(false)}
                      aria-label="返回"
                      className="w-8 h-8 u-icon-btn text-foreground shrink-0"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <h3 className="font-editorial text-base font-semibold text-foreground truncate">
                      全部{resonateMeta.friendNoun}{' '}
                      <span className="font-mono text-xs font-normal text-soft-3">
                        ({state.friends.length})
                      </span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddFriendTab('id');
                      setAddFriendOpen(true);
                    }}
                    className="inline-flex items-center gap-1 h-8 px-2.5 u-btn-ghost text-[11px] font-medium text-foreground shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 text-signal-red" />
                    <span>添加</span>
                  </button>
                </div>

                <div className="h-9 px-3 u-surface bg-glass-1 flex items-center gap-2 focus-within:border-foreground/50 transition-colors">
                  <Search className="w-3.5 h-3.5 text-soft-3 shrink-0" />
                  <input
                    value={friendQuery}
                    onChange={(e) => setFriendQuery(e.target.value)}
                    placeholder="搜索备注、昵称或星坞 ID"
                    className="flex-1 min-w-0 bg-transparent text-xs text-foreground placeholder:text-soft-4 focus:outline-none"
                  />
                  {friendQuery && (
                    <button
                      type="button"
                      onClick={() => setFriendQuery('')}
                      aria-label="清空搜索"
                      className="text-soft-3 hover:text-foreground shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 py-1 divide-y divide-foreground/[0.08] no-scrollbar">
                {filteredFriends.length === 0 ? (
                  <div className="py-16 text-center space-y-1.5">
                    <p className="text-xs font-medium text-foreground">
                      未找到匹配的{resonateMeta.friendNoun}
                    </p>
                    <p className="text-[11px] text-soft-3">
                      试试换个备注或星坞 ID 关键词。
                    </p>
                  </div>
                ) : (
                  filteredFriends.map((fr) => (
                    <FriendDmRow
                      key={fr.id}
                      friend={fr}
                      remark={state.friendRemarks[fr.id]}
                      isCinema={isCinema}
                      isMusic={isMusic}
                      isAnime={isAnime}
                      isSport={isSport}
                      isGaming={isGaming}
                      isFashion={isFashion}
                      isPublic={isPublic}
                      currentDisplay={currentDisplay}
                      messages={state.directMessages[fr.id] ?? []}
                      hasUnread={state.unreadFriendIds.includes(fr.id)}
                      onOpenDm={() => setActiveFriendId(fr.id)}
                      onOpenPreview={onOpenPreview}
                    />
                  ))
                )}
              </div>
            </div>
          </div>,
        )}

      {/* ================================================================= */}
      {/* Modal 3: 1-on-1 Direct Message Drawer (z-[900])                   */}
      {/* ================================================================= */}
      <FriendDirectDrawer
        friend={activeDmFriend}
        remark={
          activeDmFriend ? state.friendRemarks[activeDmFriend.id] : undefined
        }
        messages={
          activeDmFriend ? state.directMessages[activeDmFriend.id] ?? [] : []
        }
        acceptedInviteIds={state.acceptedInviteIds}
        activeUniverse={activeUniverse}
        isCinema={isCinema}
        isMusic={isMusic}
        currentDisplay={currentDisplay}
        giftableCards={giftableCards}
        onClose={() => setActiveFriendId(null)}
        onOpenPreview={onOpenPreview}
      />

      {/* ================================================================= */}
      {/* Modal 4: Add Friend & My QR Modal (z-[900])                       */}
      {/* ================================================================= */}
      <AddFriendModal
        open={addFriendOpen}
        initialTab={addFriendTab}
        myHandle={state.myHandle}
        authenticated={authenticated}
        onRequireLogin={onRequireLogin}
        onClose={() => setAddFriendOpen(false)}
        onOpenTouchPair={onOpenTouchPair}
        onAddedAndOpenDm={(friend) => setActiveFriendId(friend.id)}
      />
    </div>
  );
}
