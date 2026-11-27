import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  GitFork,
  Lock,
  MessageCircle,
  Plus,
  QrCode,
  Search,
  Send,
  Ticket,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  AGENT_BLUEPRINTS,
  FAN_GROUPS,
  SWAP_MARKET_CARDS,
  type FanGroup,
  type FriendSeed,
  type ScreeningAttendee,
  type SwapMarketItem,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  createScreeningCampaign,
  ensureFriendForPerson,
  joinScreening,
  leaveScreening,
  postClubNote,
  type DarkroomForkSeed,
  type DirectMessage,
  type XingwuState,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { colorToHsl, useAvatarColor, warmAvatarColors } from '../Circle/avatarColor';
import { useMyAvatar } from '../Circle/meAvatarStore';
import { AddFriendModal } from './AddFriendModal';
import { EditorialCardView } from './EditorialCardView';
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
  onGoToAgents?: () => void;
  onForkTaste?: (seed: DarkroomForkSeed) => void;
}

const DRIFT_ASPECTS = ['aspect-[5/7]', 'aspect-[4/5]', 'aspect-[2/3]', 'aspect-[5/6]'];
const DRIFT_GUIDE_KEY = 'xingwu.drift.actions.guided.v1';
const AMBIENT_PRIMARY_BTN =
  'bg-[#E0A44A]/18 hover:bg-[#E0A44A]/26 border border-[#E0A44A]/40 text-foreground';
const AMBIENT_ACTIVE_CHIP =
  'bg-foreground/[0.12] border border-foreground/25 text-foreground font-medium';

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
  currentDisplay,
  messages,
  hasUnread,
  onOpenDm,
  onOpenPreview,
}: {
  friend: FriendSeed;
  remark?: string;
  isCinema: boolean;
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
    : friend.displayCard ?? currentDisplay;
  const fallbackLine = isCinema
    ? friend.cinemaMoodLine ?? friend.cinemaSharedLove ?? friend.sharedLove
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
            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#E0A44A] ring-2 ring-background"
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
          aria-label={`试看 ${displayName} 的背屏`}
          className="relative w-9 aspect-[5/7] u-media-frame overflow-hidden border border-foreground/15 hover:border-[#E0A44A] transition-colors"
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
  initialDmFriendId,
  onClearInitialDm,
  onRequireLogin,
  onOpenTouchPair,
  onOpenNowSheet,
  onOpenPreview,
  onGoToAgents,
  onForkTaste,
}: ResonateTabProps) {
  const isCinema = activeUniverse === 'cinema';
  const myAvatar = useMyAvatar();

  const [friendQuery, setFriendQuery] = useState('');
  const [allFriendsOpen, setAllFriendsOpen] = useState(false);
  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [addFriendTab, setAddFriendTab] = useState<'id' | 'qr'>('id');

  const [selectedGroup, setSelectedGroup] = useState<FanGroup | null>(null);
  const [clubNoteDraft, setClubNoteDraft] = useState('');
  const [createScreeningOpen, setCreateScreeningOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftVenue, setDraftVenue] = useState('');
  const [draftStory, setDraftStory] = useState('');
  const [draftDurationHours, setDraftDurationHours] = useState(2);
  const [draftCardIdx, setDraftCardIdx] = useState(0);
  const [driftGuided, setDriftGuided] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        window.localStorage.getItem(DRIFT_GUIDE_KEY) === '1'
      );
    } catch {
      return false;
    }
  });

  const dismissDriftGuide = () => {
    setDriftGuided(true);
    try {
      window.localStorage.setItem(DRIFT_GUIDE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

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

  const allUniverseScreenings = useMemo(
    () =>
      [...state.customScreenings, ...FAN_GROUPS].filter(
        (g) => g.category === activeUniverse,
      ),
    [state.customScreenings, activeUniverse],
  );
  const filteredGroups = allUniverseScreenings;
  const universeAgents = state.agents.filter(
    (a) => a.category === activeUniverse,
  );

  const giftableCards: GiftableCardOption[] = useMemo(
    () => [
      ...universeAgents.map((a) => ({
        label: `星灵新出 · ${a.latestCard.headline}`,
        card: a.latestCard,
        fromDarkroom: true,
      })),
      {
        label: `此刻 · ${state.currentDisplay.headline}`,
        card: state.currentDisplay,
      },
      ...state.vault
        .filter((v) => !v.sealed)
        .map((v) => ({ label: v.card.headline, card: v.card })),
    ],
    [universeAgents, state.currentDisplay, state.vault],
  );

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

  const handleOpenCuratorDm = (item: SwapMarketItem) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const friend = ensureFriendForPerson({
      nickname: item.ownerNickname,
      avatarUrl: item.ownerAvatar,
      metAt: '暗房漂流相遇',
      sharedLove: item.card.subject,
      starterCard: item.card,
      starterMessage: `这张「${item.card.headline}」是我最近在暗房洗出来的，你也喜欢这部吗？`,
    });
    setActiveFriendId(friend.id);
  };

  const handleForkDriftTaste = (item: SwapMarketItem) => {
    const seed: DarkroomForkSeed = {
      curatorName: item.ownerNickname,
      sourceTitle: item.card.headline,
      intentText: `${item.card.headline} · ${item.card.subline}`,
      sampleCard: item.card,
    };
    if (onForkTaste) {
      onForkTaste(seed);
      return;
    }
    onGoToAgents?.();
  };

  const resolveScreeningCard = (grp: FanGroup): EditorialCardSpec => {
    if (grp.screeningCard) return grp.screeningCard;
    const bp = grp.recommendedBlueprintId
      ? AGENT_BLUEPRINTS.find((b) => b.id === grp.recommendedBlueprintId)
      : undefined;
    if (bp?.variants[0]) {
      return {
        id: `screen-card-${grp.id}`,
        style: bp.style,
        subject: bp.defaultSubject,
        ...bp.variants[0],
        imageUrl: grp.coverUrl || bp.variants[0].imageUrl,
      };
    }
    return {
      id: `screen-card-${grp.id}`,
      style: 'cinema',
      subject: grp.badgeText,
      headline: grp.name,
      subline: grp.tagline,
      metaLeft: grp.badgeText,
      metaRight: 'SYNC SCREENING',
      imageUrl: grp.coverUrl,
      accent: '#E0A44A',
    };
  };

  const resolveScreeningAttendees = (grp: FanGroup): ScreeningAttendee[] => {
    if (grp.attendees && grp.attendees.length > 0) return grp.attendees;
    const baseCities = ['上海', '北京', '深圳', '杭州'];
    return grp.recentNotes.map((n, idx) => ({
      nickname: n.author,
      avatarUrl: `${import.meta.env.BASE_URL}editorial/fan_portrait_${(idx % 6) + 1}.jpg`,
      city: baseCities[idx % baseCities.length],
      seatLabel: `0${idx + 2}排0${idx + 5}座`,
    }));
  };

  const handleConnectClubMember = (
    group: FanGroup,
    author: string,
    avatarUrl?: string,
    starterCard?: EditorialCardSpec,
  ) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const existing = state.friends.find((f) => f.nickname === author);
    const friend = ensureFriendForPerson({
      nickname: author,
      avatarUrl,
      metAt: `${group.name} 同屏相遇`,
      sharedLove: starterCard?.headline ?? group.name,
      starterCard,
      starterMessage: `嗨！刚才在「${group.name}」同一时间停驻了这一帧，散场聊聊～`,
    });
    if (!existing) {
      toast.success(`已将「${author}」加为同频影友`);
    }
    setSelectedGroup(null);
    setActiveFriendId(friend.id);
  };

  const handlePostClubNote = (groupId: string) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const created = postClubNote(groupId, clubNoteDraft);
    if (!created) return;
    setClubNoteDraft('');
    toast.success('已贴出散场纸条');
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
                  className="w-7 h-7 rounded-md border border-border/80 bg-glass-1 flex items-center justify-center hover:border-[#E0A44A] transition-colors shrink-0"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#E0A44A]" />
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
                    {idx === 0 ? '35MM' : idx === 1 ? '4K DM' : '碰一碰'}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <p className="font-mono text-[10px] tracking-wider text-[#E0A44A]">
                实时背屏互看 · 一对一私信 · 散场碰一碰
              </p>
              <h3 className="font-editorial text-base font-semibold">
                {isCinema
                  ? '与同频影友私信聊电影，互递背屏底片'
                  : '与同频好友直接私信，互递喜欢的画面'}
              </h3>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[270px] mx-auto">
                登录后即可生成你的专属星坞 ID，查看好友此刻背屏、一对一私信，或在散场时面对面碰一碰加友。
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
                  查看全部 {sortedFriends.length} 位{isCinema ? '影友' : '好友'}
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
      </section>

      {/* ================================================================= */}
      {/* LAYER B — 「限时同屏放映」 (Timed Synchronized Screening Rituals) */}
      {/* ================================================================= */}
      {(() => {
        const liveScreeningsCount = filteredGroups.filter(
          (g) => g.screeningStatus === 'live',
        ).length;
        return (
          <section className="pt-5 hairline-fade-t space-y-3">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.2em] text-signal-red uppercase">
                  SYNC SCREENINGS · {liveScreeningsCount > 0 ? `${liveScreeningsCount} LIVE` : `${filteredGroups.length} 场`}
                </p>
                <h2 className="font-editorial text-lg font-semibold text-foreground">
                  {isCinema ? '限时同屏放映' : '限时同屏场'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!authenticated) {
                    onRequireLogin();
                    return;
                  }
                  setDraftTitle('');
                  setDraftVenue('');
                  setDraftStory('');
                  setDraftDurationHours(2);
                  setDraftCardIdx(0);
                  setCreateScreeningOpen(true);
                }}
                className="inline-flex items-center gap-1 h-7 px-2.5 u-btn-ghost text-[11px] font-medium text-foreground shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-signal-red" />
                <span>发起同屏</span>
              </button>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
              {filteredGroups.map((grp) => {
                const isLockedThis = state.activeScreening?.id === grp.id;
                const joined =
                  isLockedThis || state.joinedGroupIds.includes(grp.id);
                const isLive = grp.screeningStatus === 'live';
                const liveCount = grp.memberCount + (joined && !grp.isUserCreated ? 1 : 0);
                const attendees = resolveScreeningAttendees(grp);
                const fan = [
                  { rotate: -2.5, x: -4, y: 4 },
                  { rotate: 2.5, x: 4, y: 2 },
                ];
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => {
                      setClubNoteDraft('');
                      setSelectedGroup(grp);
                    }}
                    className="relative shrink-0 w-[156px] aspect-[5/7] overflow-hidden active:scale-[0.97] transition-transform text-left"
                  >
                    <div className="absolute inset-[8px]">
                      {fan.map((f, i) => (
                        <div
                          key={i}
                          aria-hidden="true"
                          className="absolute inset-0 u-media-frame overflow-hidden"
                          style={{
                            transform: `translate(${f.x}px, ${f.y}px) rotate(${f.rotate}deg)`,
                            boxShadow: 'var(--deck-sheet-shadow)',
                          }}
                        >
                          <img
                            src={grp.fanCovers?.[i] ?? grp.coverUrl}
                            alt=""
                            className="w-full h-full object-cover scale-105"
                          />
                          <div
                            className="absolute inset-0"
                            style={{ background: 'var(--deck-sheet-dim)' }}
                          />
                        </div>
                      ))}

                      <div
                        className="relative w-full h-full u-media-frame overflow-hidden"
                        style={{
                          background: 'var(--deck-front-bg)',
                          boxShadow: 'var(--deck-front-shadow)',
                        }}
                      >
                        <img
                          src={grp.coverUrl}
                          alt={grp.name}
                          className="w-full h-full object-cover"
                        />
                        <div
                          className="absolute inset-x-0 bottom-0 h-3/5 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.62) 48%, rgba(8,8,8,0.95) 100%)',
                          }}
                        />
                        {isLive ? (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 u-badge bg-black/70 backdrop-blur-sm font-mono text-[8px] text-[#F5F5F3] inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse shrink-0" />
                            <span>放映中</span>
                          </span>
                        ) : (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 u-badge bg-black/60 backdrop-blur-sm font-mono text-[8px] text-[#F5F5F3] max-w-[92px] truncate">
                            {grp.badgeText}
                          </span>
                        )}
                        {isLockedThis ? (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 u-badge bg-signal-red text-white font-mono text-[8px] font-semibold inline-flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" />
                            <span>LIVE 锁屏</span>
                          </span>
                        ) : joined ? (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 u-badge bg-[#E0A44A] text-[#141413] font-mono text-[8px] font-semibold">
                            {isLive ? '已同屏' : '已预约'}
                          </span>
                        ) : null}
                        <div className="absolute inset-x-0 bottom-0 p-2.5 text-[#F5F5F3]">
                          <h3 className="font-editorial text-[12.5px] font-bold leading-snug line-clamp-2">
                            {grp.name}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1">
                            <div className="flex items-center shrink-0">
                              {attendees.slice(0, 3).map((att) => (
                                <img
                                  key={att.nickname}
                                  src={att.avatarUrl}
                                  alt=""
                                  className="w-4 h-4 rounded-full object-cover ring-1 ring-black/60 -ml-1 first:ml-0"
                                />
                              ))}
                            </div>
                            <p className="text-[10px] text-white/80 truncate">
                              {liveCount.toLocaleString()} 人{isLive ? '同屏' : '已预约'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* ================================================================= */}
      {/* LAYER C — Submerged Ocean Typography + Floating Drift Masonry       */}
      {/* ================================================================= */}
      <section className="relative pt-2 pb-2">

        {!driftGuided && (
          <div className="relative z-10 mb-3 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#E0A44A]/12 border border-[#E0A44A]/30 text-[11px] text-foreground/90">
            <span>轻点海报右上角可「顺着微调」或「私信」同好</span>
            <button
              type="button"
              onClick={dismissDriftGuide}
              className="font-medium text-[#E0A44A] hover:opacity-80 shrink-0"
            >
              知道了
            </button>
          </div>
        )}

        {(() => {
          const renderDriftTile = (item: SwapMarketItem, idx: number) => {
            const coCount = 18 + ((idx * 17) % 48);
            const forkCount = 3 + ((idx * 5) % 14);
            const aspectClass = DRIFT_ASPECTS[idx % DRIFT_ASPECTS.length];
            const showGuideLabels = !driftGuided && idx === 0;
            return (
              <div key={item.id} className="relative z-10 space-y-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    onOpenPreview({
                      card: item.card,
                      actionLabel: '长按显影试看',
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenPreview({
                        card: item.card,
                        actionLabel: '长按显影试看',
                      });
                    }
                  }}
                  className={`relative ${aspectClass} w-full u-media-frame overflow-hidden ring-1 ring-foreground/[0.06] shadow-[0_14px_32px_rgba(0,0,0,0.20)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.62)] block group cursor-pointer transition-transform duration-500 hover:-translate-y-0.5`}
                >
                  <EditorialCardView
                    spec={item.card}
                    className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                  />

                  {/* Ambient Top-Right Overlay Actions (textual labels on first-time guidance) */}
                  <div className="absolute top-2 right-2 z-10 flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      aria-label="顺着微调"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismissDriftGuide();
                        handleForkDriftTaste(item);
                      }}
                      className={`bg-black/45 backdrop-blur-md border border-white/15 text-white/90 hover:bg-black/65 transition-all inline-flex items-center justify-center ${
                        showGuideLabels
                          ? 'h-6 px-2 rounded-full gap-1 text-[10px] font-medium'
                          : 'w-7 h-7 rounded-full'
                      }`}
                    >
                      <GitFork className="w-3 h-3 text-[#E0A44A] shrink-0" />
                      {showGuideLabels && <span>顺着微调</span>}
                    </button>
                    <button
                      type="button"
                      aria-label="私信同好"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismissDriftGuide();
                        handleOpenCuratorDm(item);
                      }}
                      className={`bg-black/45 backdrop-blur-md border border-white/15 text-white/90 hover:bg-black/65 transition-all inline-flex items-center justify-center ${
                        showGuideLabels
                          ? 'h-6 px-2 rounded-full gap-1 text-[10px] font-medium'
                          : 'w-7 h-7 rounded-full'
                      }`}
                    >
                      <MessageCircle className="w-3 h-3 text-white/90 shrink-0" />
                      {showGuideLabels && <span>私信</span>}
                    </button>
                  </div>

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
                    {coCount} 人共养 · {forkCount} 次微调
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
                      renderSubmergedTitle('同频显影', '35MM ARCHIVE', 'left', false, -2.1)}
                  </div>
                ))}
              </div>
              <div className="pt-3 flex flex-col gap-6">
                {renderSubmergedTitle(
                  isCinema ? '暗房漂流' : '口味漂流',
                  isCinema ? 'DARKROOM DRIFT' : 'TASTE DRIFT',
                  'right',
                  true,
                  0,
                )}
                {rightCol.map(({ item, idx }, colIdx) => (
                  <div key={item.id} className="contents">
                    {renderDriftTile(item, idx)}
                    {colIdx === 1 &&
                      rightCol.length > 2 &&
                      renderSubmergedTitle('银盐微光', 'CURATED PRINTS', 'right', false, -4.2)}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* ================================================================= */}
      {/* Modal 1: Synchronized Screening Hall Sheet (z-[900])              */}
      {/* ================================================================= */}
      {selectedGroup &&
        renderOverlay(
          (() => {
            const screenCard = resolveScreeningCard(selectedGroup);
            const attendees = resolveScreeningAttendees(selectedGroup);
            const isLive = selectedGroup.screeningStatus === 'live';
            const isLockedThis = state.activeScreening?.id === selectedGroup.id;
            const lockedByOther = Boolean(
              state.activeScreening && state.activeScreening.id !== selectedGroup.id,
            );
            const clubJoined =
              isLockedThis || state.joinedGroupIds.includes(selectedGroup.id);
            const liveMemberCount =
              selectedGroup.memberCount +
              (clubJoined && !selectedGroup.isUserCreated ? 1 : 0);
            const existingStub = state.stubs.find(
              (s) => s.id === `stub-screen-${selectedGroup.id}`,
            );
            const stubNumber = existingStub?.participantNumber ?? liveMemberCount;
            const venueText = selectedGroup.venueLabel ?? selectedGroup.badgeText;
            const durationHours = selectedGroup.durationHours ?? 2;
            const rewardPoints = selectedGroup.rewardPoints ?? durationHours * 15;
            const organizerName = selectedGroup.organizerName ?? '同好策展';

            const combinedNotes = [
              ...(state.clubNotes[selectedGroup.id] ?? []),
              ...selectedGroup.recentNotes.map((n, idx) => ({
                id: `seed-note-${selectedGroup.id}-${idx}`,
                author: n.author,
                time: n.time,
                message: n.message,
                isMe: false,
              })),
            ];

            return (
              <div
                onClick={() => setSelectedGroup(null)}
                className="fixed inset-0 z-[900] flex items-end justify-center bg-black/60 backdrop-blur-sm"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex flex-col w-full max-w-[448px] max-h-[88%] bg-background u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
                >
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar">
                    <div className="relative px-5 pt-5 pb-5 overflow-hidden">
                      <img
                        src={selectedGroup.coverUrl}
                        alt=""
                        aria-hidden
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        style={{ filter: 'var(--hero-img-filter)' }}
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 pointer-events-none"
                        style={{ background: 'var(--hero-scrim)' }}
                      />
                      <button
                        onClick={() => setSelectedGroup(null)}
                        aria-label="关闭放映厅"
                        className="relative z-10 ml-auto w-8 h-8 u-icon-btn bg-glass-1 text-soft-2 mb-1.5"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <p className="relative z-10 editorial-kicker text-signal-red inline-flex items-center gap-1.5">
                        {isLive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                        )}
                        <span>
                          {selectedGroup.screeningTimeLabel ?? selectedGroup.badgeText}
                          {' · '}
                          {venueText}
                        </span>
                      </p>
                      <h3 className="relative z-10 font-editorial text-2xl font-bold mt-0.5">
                        {selectedGroup.name}
                      </h3>
                      <p className="relative z-10 text-xs text-soft-2 mt-1.5 leading-relaxed">
                        {selectedGroup.tagline}
                      </p>
                      <div className="relative z-10 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-soft-3">
                        <span>发起 · {organizerName}</span>
                        <span>锁屏 {durationHours}h</span>
                        <span className="text-[#E0A44A]">
                          编号票根 + {rewardPoints} 星点
                        </span>
                      </div>

                      {/* Featured Screening Frame Row */}
                      <div className="relative z-10 mt-4 u-surface bg-glass-1 p-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPreview({
                              card: screenCard,
                              actionLabel: '长按停驻此帧',
                            })
                          }
                          aria-label={`预览 ${screenCard.headline}`}
                          className="w-[78px] aspect-[5/7] u-media-frame overflow-hidden border border-foreground/15 shrink-0 hover:border-[#E0A44A] transition-colors"
                        >
                          <EditorialCardView
                            spec={screenCard}
                            className="w-full h-full"
                          />
                        </button>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div>
                            <p className="font-editorial text-base font-bold text-foreground truncate">
                              {screenCard.headline}
                            </p>
                            <p className="text-[11px] text-soft-2 line-clamp-2 mt-0.5 leading-relaxed">
                              {screenCard.subline}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPreview({
                                  card: screenCard,
                                  actionLabel: '长按停驻此帧',
                                })
                              }
                              className="px-2.5 py-1 u-btn-ghost bg-background/70 text-[11px] font-medium text-foreground inline-flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3 text-[#E0A44A]" />
                              <span>显影预览</span>
                            </button>
                            {onForkTaste && (
                              <button
                                type="button"
                                onClick={() => {
                                  const seed: DarkroomForkSeed = {
                                    curatorName: selectedGroup.name,
                                    sourceTitle: screenCard.headline,
                                    intentText: `${screenCard.headline} · ${screenCard.subline}`,
                                    sampleCard: screenCard,
                                    blueprintId: selectedGroup.recommendedBlueprintId,
                                  };
                                  setSelectedGroup(null);
                                  onForkTaste(seed);
                                }}
                                className="px-2.5 py-1 u-btn-ghost bg-background/70 text-[11px] font-medium text-foreground inline-flex items-center gap-1"
                              >
                                <GitFork className="w-3 h-3 text-signal-red" />
                                <span>顺着微调</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Hardware Sync Ritual CTA / Numbered Ticket Stub */}
                      {isLockedThis ? (
                        <div className="relative z-10 mt-3 border border-dashed border-signal-red/45 bg-signal-red/[0.08] rounded-xl p-3 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-signal-red/15 flex items-center justify-center shrink-0">
                                <Lock className="w-4 h-4 text-signal-red" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-semibold text-foreground truncate">
                                  LIVE 锁屏进行中 · NO.{String(stubNumber).padStart(4, '0')}
                                </p>
                                <p className="text-[10.5px] text-soft-2 truncate mt-0.5">
                                  {venueText} · 锁屏期间暂停其他画面切换
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedGroup(null);
                                onOpenNowSheet();
                              }}
                              className={`flex-1 py-2 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
                            >
                              前往 LIVE 实况页
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                leaveScreening(selectedGroup.id);
                                toast.info('已提前离场并解锁背屏，票根仍保留在票夹中');
                              }}
                              className="px-3 py-2 u-btn-ghost bg-background/60 text-xs font-medium text-signal-red"
                            >
                              提前离场
                            </button>
                          </div>
                        </div>
                      ) : lockedByOther ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGroup(null);
                            onOpenNowSheet();
                          }}
                          className="relative z-10 mt-3 w-full py-2.5 px-3 u-surface bg-signal-red/[0.08] border border-signal-red/35 text-xs font-medium text-signal-red inline-flex items-center justify-center gap-1.5"
                        >
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            已有进行中的「{state.activeScreening?.title}」· 前往 LIVE 查看
                          </span>
                        </button>
                      ) : (
                        <div className="relative z-10 mt-3 space-y-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (!authenticated) {
                                onRequireLogin();
                                return;
                              }
                              const res = joinScreening({
                                groupId: selectedGroup.id,
                                eventName: selectedGroup.name,
                                organizerName,
                                venueLabel: venueText,
                                story: selectedGroup.tagline,
                                durationHours,
                                rewardPoints,
                                baseCount: selectedGroup.memberCount,
                                card: screenCard,
                              });
                              if (!res.ok) {
                                toast.error(res.reason ?? '当前无法加入该同屏场');
                                return;
                              }
                              const stubNo = String(
                                res.stub?.participantNumber ?? liveMemberCount,
                              ).padStart(4, '0');
                              toast.success(
                                `已同步并锁定此帧 ${durationHours} 小时 · 票根 NO.${stubNo}`,
                                {
                                  description: '锁屏期间将暂停其他画面切换，可在右上角 LIVE 查看倒计时。',
                                },
                              );
                            }}
                            className={`w-full py-2.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium tracking-wider inline-flex items-center justify-center gap-1.5`}
                          >
                            <Ticket className="w-3.5 h-3.5 text-[#E0A44A]" />
                            <span>
                              {isLive
                                ? `加入同屏 · 锁屏 ${durationHours}h 领票根`
                                : `提前开启同屏 · 锁屏 ${durationHours}h 领票根`}
                            </span>
                          </button>
                          <p className="text-[10.5px] text-center text-soft-3">
                            加入后背屏将专一停驻本场画幅 {durationHours} 小时（期间可随时离场解锁）
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="px-5 pt-4 pb-6 space-y-5">
                      {/* Co-Screeners Strip */}
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="editorial-kicker text-soft-3">
                            {isLive ? '此刻同屏影友' : '同场已预约'} ·{' '}
                            {liveMemberCount.toLocaleString()} 人
                          </p>
                          <span className="font-mono text-[10px] text-soft-4">
                            轻点可结识影友
                          </span>
                        </div>
                        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                          {clubJoined && (
                            <div className="w-[116px] shrink-0 u-surface bg-glass-1 p-2.5 flex flex-col gap-1.5 border border-[#E0A44A]/35">
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={myAvatar}
                                  alt="我"
                                  className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-[#E0A44A]/60"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-foreground truncate">
                                    我
                                  </p>
                                  <p className="font-mono text-[9.5px] text-[#E0A44A] truncate">
                                    已同屏
                                  </p>
                                </div>
                              </div>
                              <p className="font-mono text-[9.5px] text-soft-3 truncate">
                                NO.{String(stubNumber).padStart(4, '0')}
                              </p>
                            </div>
                          )}
                          {attendees.map((att) => {
                            const alreadyFriend = state.friends.some(
                              (f) => f.nickname === att.nickname,
                            );
                            return (
                              <div
                                key={att.nickname}
                                className="w-[116px] shrink-0 u-surface bg-glass-1 p-2.5 flex flex-col gap-1.5"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <img
                                    src={att.avatarUrl}
                                    alt={att.nickname}
                                    className="w-7 h-7 rounded-full object-cover shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-foreground truncate">
                                      {att.nickname}
                                    </p>
                                    <p className="font-mono text-[9px] text-soft-3 truncate">
                                      {att.city} · {att.seatLabel}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleConnectClubMember(
                                      selectedGroup,
                                      att.nickname,
                                      att.avatarUrl,
                                      screenCard,
                                    )
                                  }
                                  className="w-full py-1 rounded-full bg-background/60 border border-border/70 text-[10px] font-medium text-foreground hover:border-[#E0A44A] transition-colors inline-flex items-center justify-center gap-1"
                                >
                                  {alreadyFriend ? (
                                    <>
                                      <MessageCircle className="w-2.5 h-2.5 text-signal-red" />
                                      <span>私信</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserPlus className="w-2.5 h-2.5 text-[#E0A44A]" />
                                      <span>+ 影友</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Post-Screening Notes + 1-Tap Connect Member */}
                      <div className="space-y-1.5">
                        <p className="editorial-kicker text-soft-3 mb-2">
                          AFTERGLOW NOTES · 散场纸条
                        </p>
                        {combinedNotes.map((n) => {
                          const alreadyFriend = state.friends.some(
                            (f) => f.nickname === n.author,
                          );
                          const matchedAvatar = attendees.find(
                            (a) => a.nickname === n.author,
                          )?.avatarUrl;
                          return (
                            <div
                              key={n.id}
                              className="py-2.5 hairline-fade-b text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="font-medium text-foreground truncate">
                                    {n.author}
                                  </span>
                                  {n.isMe && (
                                    <span
                                      className={`px-1.5 py-0.2 rounded ${AMBIENT_ACTIVE_CHIP} font-mono text-[9px] leading-tight shrink-0`}
                                    >
                                      我
                                    </span>
                                  )}
                                  <span className="font-mono text-[10px] text-soft-4 shrink-0">
                                    {n.time}
                                  </span>
                                </div>
                                {!n.isMe && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleConnectClubMember(
                                        selectedGroup,
                                        n.author,
                                        matchedAvatar,
                                        screenCard,
                                      )
                                    }
                                    className="shrink-0 px-2 py-0.5 rounded-full bg-glass-1 border border-border/70 text-[10px] font-medium text-foreground hover:border-[#E0A44A] transition-colors inline-flex items-center gap-1"
                                  >
                                    {alreadyFriend ? (
                                      <>
                                        <MessageCircle className="w-2.5 h-2.5 text-signal-red" />
                                        <span>私信</span>
                                      </>
                                    ) : (
                                      <>
                                        <UserPlus className="w-2.5 h-2.5 text-[#E0A44A]" />
                                        <span>+ 影友</span>
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                              <p className="text-soft-2 leading-relaxed">
                                {n.message}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Sticky Bottom Post-Screening Note Composer */}
                  <div className="shrink-0 border-t border-border bg-card px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={clubNoteDraft}
                        onChange={(e) => setClubNoteDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            handlePostClubNote(selectedGroup.id);
                          }
                        }}
                        placeholder="留一张散场纸条…"
                        maxLength={120}
                        className="flex-1 min-w-0 h-10 px-3.5 u-input text-xs focus:outline-none focus:border-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => handlePostClubNote(selectedGroup.id)}
                        className={`h-10 px-3.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium inline-flex items-center gap-1 shrink-0`}
                      >
                        <Send className="w-3 h-3 text-[#E0A44A]" />
                        <span>发布</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
        )}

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
                      全部{isCinema ? '影友' : '好友'}{' '}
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
                      未找到匹配的{isCinema ? '影友' : '好友'}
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
      {/* Modal 1B: Create Self-Organized Screening Campaign (z-[900])      */}
      {/* ================================================================= */}
      {createScreeningOpen &&
        renderOverlay(
          <div
            onClick={() => setCreateScreeningOpen(false)}
            className="fixed inset-0 z-[900] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col w-full max-w-[448px] max-h-[88%] bg-background u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
            >
              <div className="shrink-0 px-5 pt-4 pb-3 hairline-fade-b flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[9.5px] tracking-[0.18em] text-signal-red uppercase">
                    HOST A SCREENING
                  </p>
                  <h3 className="font-editorial text-lg font-bold text-foreground">
                    发起限时同屏放映
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateScreeningOpen(false)}
                  aria-label="关闭发起同屏"
                  className="w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 space-y-4 no-scrollbar">
                {state.activeScreening && (
                  <div className="u-surface bg-signal-red/[0.08] border border-signal-red/35 p-3 text-xs text-signal-red flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      当前「{state.activeScreening.title}」正在锁屏中，请先在 LIVE 完成或离场。
                    </span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] tracking-wider text-soft-3 uppercase">
                    选择本次主视觉帧
                  </label>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
                    {giftableCards.map((opt, idx) => (
                      <button
                        key={`${opt.card.id}-${idx}`}
                        type="button"
                        onClick={() => setDraftCardIdx(idx)}
                        className={`shrink-0 w-16 space-y-1 text-left ${
                          idx === draftCardIdx ? 'opacity-100' : 'opacity-60'
                        }`}
                      >
                        <div
                          className={`w-16 aspect-[5/7] u-media-frame overflow-hidden border transition-all ${
                            idx === draftCardIdx
                              ? 'border-signal-red ring-2 ring-signal-red/40'
                              : 'border-border'
                          }`}
                        >
                          <EditorialCardView
                            spec={opt.card}
                            className="w-full h-full"
                          />
                        </div>
                        <p className="text-[10px] text-foreground truncate">
                          {opt.card.headline}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] tracking-wider text-soft-3 uppercase">
                    同屏场次标题
                  </label>
                  <input
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder={`例如：今夜 ${giftableCards[draftCardIdx]?.card.headline ?? '《重庆森林》'} 午夜加映`}
                    maxLength={40}
                    className="w-full h-10 px-3.5 u-input text-xs focus:outline-none focus:border-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] tracking-wider text-soft-3 uppercase">
                      虚拟放映厅 / 城市
                    </label>
                    <input
                      value={draftVenue}
                      onChange={(e) => setDraftVenue(e.target.value)}
                      placeholder="例如：上海复兴厅"
                      maxLength={24}
                      className="w-full h-10 px-3.5 u-input text-xs focus:outline-none focus:border-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] tracking-wider text-soft-3 uppercase">
                      专一锁屏时长
                    </label>
                    <div className="grid grid-cols-4 gap-1 h-10">
                      {[1, 2, 3, 6].map((hr) => (
                        <button
                          key={hr}
                          type="button"
                          onClick={() => setDraftDurationHours(hr)}
                          className={`rounded-md font-mono text-[11px] font-medium transition-colors ${
                            draftDurationHours === hr
                              ? AMBIENT_ACTIVE_CHIP
                              : 'bg-foreground/[0.04] border border-border text-soft-2'
                          }`}
                        >
                          {hr}h
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] tracking-wider text-soft-3 uppercase">
                    发起策展手记（将呈现在 LIVE 故事卡）
                  </label>
                  <textarea
                    value={draftStory}
                    onChange={(e) => setDraftStory(e.target.value)}
                    placeholder="写下今晚为什么想和大家同一时间停驻这一帧…"
                    rows={3}
                    maxLength={140}
                    className="w-full p-3 u-input text-xs focus:outline-none focus:border-foreground resize-none leading-relaxed"
                  />
                </div>
              </div>

              <div className="shrink-0 border-t border-border bg-card px-5 py-3 space-y-2">
                <p className="text-[10.5px] text-soft-3 text-center">
                  发起后将锁定你的背屏 {draftDurationHours} 小时（期间暂停其他画幅切换，完场奖励 +{draftDurationHours * 15} 星点）
                </p>
                <button
                  type="button"
                  disabled={Boolean(state.activeScreening)}
                  onClick={() => {
                    const chosenOpt = giftableCards[draftCardIdx] ?? giftableCards[0];
                    if (!chosenOpt) return;
                    const finalTitle =
                      draftTitle.trim() || `${chosenOpt.card.headline} · 限时同屏场`;
                    const res = createScreeningCampaign({
                      title: finalTitle,
                      category: activeUniverse,
                      venueLabel: draftVenue.trim() || '自建同屏厅',
                      story:
                        draftStory.trim() ||
                        chosenOpt.card.editorialNote ||
                        chosenOpt.card.subline,
                      durationHours: draftDurationHours,
                      card: chosenOpt.card,
                      organizerAvatar: myAvatar,
                    });
                    if (!res.ok) {
                      toast.error(res.reason ?? '发起未能完成');
                      return;
                    }
                    setCreateScreeningOpen(false);
                    toast.success(`已发起并锁定「${finalTitle}」`, {
                      description: `编号 NO.0001 票根已存好，正在前往 LIVE 实况页。`,
                    });
                    onOpenNowSheet();
                  }}
                  className={`w-full py-2.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium disabled:opacity-45 disabled:cursor-not-allowed`}
                >
                  发起并锁定背屏 · 进入 LIVE
                </button>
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
        isCinema={isCinema}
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
