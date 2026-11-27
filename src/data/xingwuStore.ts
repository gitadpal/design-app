import { useSyncExternalStore } from 'react';
import type { EditorialCardSpec, EditorialStyle } from '../lib/editorialCanvas';
import {
  AGENT_BLUEPRINTS,
  FAN_GROUPS,
  INITIAL_INBOX,
  INITIAL_STUBS,
  INITIAL_VAULT_CARDS,
  LIVE_RESONANCES,
  OFFICIAL_CHANNELS,
  RANDOM_NEW_FRIENDS,
  SEED_FRIENDS,
  STAR_COLLABS,
  SWAP_MARKET_CARDS,
  UNIVERSE_PROFILES,
  getUniverseProfile,
  type AgentBlueprint,
  type CardRarity,
  type EventStub,
  type FanGroup,
  type FandomCategory,
  type FriendSeed,
  type GoodieItem,
  type InboxArrival,
  type LiveResonance,
  type VaultCard,
} from './seedUniverse';

export type AgentCadence = 'weekly' | 'daily' | 'moment';
export type TasteNudgeId = 'quiet' | 'quote' | 'mono' | 'backstage';

export const ONE_OFF_ROLL_COST = 5;

export const AGENT_CADENCE_PLANS: Record<
  AgentCadence,
  {
    cost: number;
    title: string;
    nextLabel: string;
    detail: string;
  }
> = {
  weekly: {
    cost: 15,
    title: '周末放映',
    nextLabel: '每周五晚 · 新洗一卷',
    detail: '每周五晚 1 卷（3 帧）· 轻松慢追',
  },
  daily: {
    cost: 30,
    title: '每日一帧',
    nextLabel: '每日清晨 · 随天色与影史送达',
    detail: '每周 7 帧 · 随天气与影史日历每日更新',
  },
  moment: {
    cost: 50,
    title: '影展直击',
    nextLabel: '每日更新 + 首映/颁奖/修复实时加印',
    detail: '含每日更新 + 首映 / 颁奖 / 4K 修复实时加印',
  },
};

export interface DarkroomForkSeed {
  curatorName: string;
  sourceTitle: string;
  intentText: string;
  sampleCard?: EditorialCardSpec;
  blueprintId?: string;
}

export interface AgentCompanion {
  id: string;
  blueprintId: string;
  name: string;
  shortLabel?: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  style: EditorialStyle;
  triggers: string[];
  cadence: AgentCadence;
  weeklyCost: number;
  shareAsRecipe: boolean;
  nextMomentLabel: string;
  lastUpdatedLabel?: string;
  tasteNudge?: TasteNudgeId;
  watchSummary?: string;
  isOneOffRoll?: boolean;
  forkedFrom?: {
    curatorName: string;
    sourceTitle: string;
  };
  variantIndex: number;
  latestCard: EditorialCardSpec;
  historyCards?: EditorialCardSpec[];
}

export interface HeartGiftActivity {
  id: string;
  kind: 'gift_in' | 'gift_out';
  title: string;
  detail: string;
  amount: number;
  timestamp: string;
}

export interface PhysicalOrderRecord {
  id: string;
  productTitle: string;
  cardHeadline: string;
  createdAt: string;
  status: string;
}

export interface DirectMessage {
  id: string;
  friendId: string;
  sender: 'me' | 'friend';
  kind: 'text' | 'frame' | 'invite';
  text?: string;
  card?: EditorialCardSpec;
  inviteTime?: string;
  sentAt: string;
  status?: 'sent' | 'delivered' | 'opened';
}

export interface ClubNoteEntry {
  id: string;
  author: string;
  time: string;
  message: string;
  isMe?: boolean;
}

export interface ActiveScreeningCampaign {
  id: string;
  title: string;
  organizerName: string;
  venueLabel: string;
  story: string;
  durationHours: number;
  startedAt: number;
  rewardPoints: number;
  participantCount: number;
  card: EditorialCardSpec;
}

export interface DisplaySource {
  kind: 'campaign' | 'agent' | 'plaza' | 'vault' | 'friend' | 'diy' | 'universe';
  title: string;
  curator?: string;
  story: string;
  updatedAt: number;
  venueOrMeta?: string;
  campaignId?: string;
}

export interface BoundDevice {
  deviceId: string;
  modelLabel: string;
  firmware: string;
  publicKey: string;
  boundAt: number;
}

export interface XingwuState {
  myHandle: string;
  boundDevice: BoundDevice | null;
  balance: number;
  maxAgentSlots: number;
  unlockedAllStyles: boolean;
  currentDisplay: EditorialCardSpec;
  currentDisplaySource: DisplaySource | null;
  lastLitTimestamp: number;
  activeScreening: ActiveScreeningCampaign | null;
  customScreenings: FanGroup[];
  agents: AgentCompanion[];
  inbox: InboxArrival[];
  vault: VaultCard[];
  stubs: EventStub[];
  friends: FriendSeed[];
  directMessages: Record<string, DirectMessage[]>;
  unreadFriendIds: string[];
  acceptedInviteIds: string[];
  friendRemarks: Record<string, string>;
  clubNotes: Record<string, ClubNoteEntry[]>;
  subscribedChannelIds: string[];
  joinedGroupIds: string[];
  joinedCollabIds: string[];
  joinedResonanceIds: string[];
  customResonances: LiveResonance[];
  collabBonusLights: Record<string, number>;
  resonanceBonusLights: Record<string, number>;
  resonanceBonusPool: Record<string, number>;
  physicalOrders: PhysicalOrderRecord[];
  activities: HeartGiftActivity[];
  swappedMarketIds: string[];
}

const STORAGE_KEY = 'xingwu.v4.state';

function createSeedAgentFromBlueprint(
  bp: AgentBlueprint,
  id: string,
  cadence: AgentCadence,
  lastUpdatedLabel: string,
): AgentCompanion {
  const plan = AGENT_CADENCE_PLANS[cadence];
  const cards: EditorialCardSpec[] = bp.variants.slice(0, 4).map((v, idx) => ({
    id: `${id}-card-${idx}`,
    style: bp.style,
    subject: bp.defaultSubject,
    ...v,
    mono: v.mono ?? bp.variants[0]?.mono,
  }));
  return {
    id,
    blueprintId: bp.id,
    name: bp.name,
    shortLabel: bp.shortTabLabel ?? bp.name,
    subject: bp.defaultSubject,
    category: bp.category,
    style: bp.style,
    triggers: bp.triggers,
    cadence,
    weeklyCost: plan.cost,
    shareAsRecipe: false,
    nextMomentLabel: plan.nextLabel,
    lastUpdatedLabel,
    watchSummary: bp.watchSummary ?? bp.description,
    variantIndex: 0,
    latestCard: cards[0],
    historyCards: cards,
  };
}

function createInitialAgents(): AgentCompanion[] {
  const cinemaBp =
    AGENT_BLUEPRINTS.find((b) => b.id === 'bp-cinema-journal') ??
    AGENT_BLUEPRINTS[0];
  const a24Bp =
    AGENT_BLUEPRINTS.find((b) => b.id === 'bp-cinema-festival') ??
    AGENT_BLUEPRINTS[0];
  const musicBp =
    AGENT_BLUEPRINTS.find((b) => b.id === 'bp-concert-mag') ??
    AGENT_BLUEPRINTS[0];
  return [
    createSeedAgentFromBlueprint(
      cinemaBp,
      'agent-seed-cinema',
      'daily',
      '本期',
    ),
    createSeedAgentFromBlueprint(
      a24Bp,
      'agent-seed-cinema-a24',
      'weekly',
      '昨晚',
    ),
    createSeedAgentFromBlueprint(
      musicBp,
      'agent-seed-music',
      'weekly',
      '本期',
    ),
  ];
}

function createInitialActivities(): HeartGiftActivity[] {
  return [
    {
      id: 'act-1',
      kind: 'gift_in',
      title: '参与「后台试音胶片与黑色羽翼」共创',
      detail: '点亮心意回礼',
      amount: 45,
      timestamp: '昨天',
    },
    {
      id: 'act-2',
      kind: 'gift_out',
      title: '开启《微光后台》35mm 限量盲盒',
      detail: '星坞好物馆 · 收藏留念',
      amount: 300,
      timestamp: '2 天前',
    },
    {
      id: 'act-3',
      kind: 'gift_in',
      title: '参加「林鹿上海巡演夜」同频',
      detail: '现场同频心意回礼',
      amount: 50,
      timestamp: '1 周前',
    },
  ];
}

function createInitialDirectMessages(): Record<string, DirectMessage[]> {
  const hoursAgoIso = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  const minsAgoIso = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
  const fr1Card = SEED_FRIENDS[0]?.cinemaDisplayCard;
  const fr2Card = SEED_FRIENDS[1]?.cinemaDisplayCard;
  const fr3Card = SEED_FRIENDS[2]?.cinemaDisplayCard;
  const fr4Card = SEED_FRIENDS[3]?.cinemaDisplayCard;

  return {
    'fr-1': [
      {
        id: 'dm-fr1-1',
        friendId: 'fr-1',
        sender: 'me',
        kind: 'frame',
        card: {
          id: 'dm-fr1-card-0',
          style: 'pure',
          subject: 'IN THE MOOD FOR LOVE · 2000',
          headline: '《花样年华》2046 走廊 4K',
          subline: '“如果多一张船票，你会不会跟我走？”',
          metaLeft: '2000 · HONG KONG',
          metaRight: '4K RESTORED',
          imageUrl: `${import.meta.env.BASE_URL}editorial/films/in_the_mood_for_love.jpg`,
        },
        text: '这卷刚在暗房洗出来，走廊那张留给你',
        sentAt: hoursAgoIso(3),
        status: 'opened',
      },
      {
        id: 'dm-fr1-2',
        friendId: 'fr-1',
        sender: 'friend',
        kind: 'text',
        text: '百美汇刚散场，今晚的 4K 走廊太绝了',
        sentAt: minsAgoIso(38),
      },
      {
        id: 'dm-fr1-3',
        friendId: 'fr-1',
        sender: 'friend',
        kind: 'frame',
        card: fr1Card,
        text: '把《重庆森林》这帧留给你，配今晚的雨声刚刚好',
        sentAt: minsAgoIso(18),
      },
    ],
    'fr-2': [
      {
        id: 'dm-fr2-1',
        friendId: 'fr-2',
        sender: 'friend',
        kind: 'frame',
        card: fr2Card,
        text: '70mm 胶片场散场了，五维书架这张在背屏里颗粒感很舒服',
        sentAt: hoursAgoIso(6),
      },
      {
        id: 'dm-fr2-2',
        friendId: 'fr-2',
        sender: 'me',
        kind: 'text',
        text: '太棒了！周末一起约一场 IMAX 重映',
        sentAt: hoursAgoIso(4),
        status: 'opened',
      },
    ],
    'fr-3': [
      {
        id: 'dm-fr3-1',
        friendId: 'fr-3',
        sender: 'friend',
        kind: 'text',
        text: '最近又重温了《步履不停》，是枝裕和的夏天百看不厌',
        sentAt: hoursAgoIso(14),
      },
      {
        id: 'dm-fr3-2',
        friendId: 'fr-3',
        sender: 'friend',
        kind: 'frame',
        card: fr3Card,
        text: '留一帧镰仓上坡路给你',
        sentAt: hoursAgoIso(12),
      },
    ],
    'fr-4': [
      {
        id: 'dm-fr4-1',
        friendId: 'fr-4',
        sender: 'friend',
        kind: 'invite',
        inviteTime: '今晚 22:00',
        card: fr4Card,
        text: '今晚十点要不要一起把《晒后假日》停在背屏上？',
        sentAt: minsAgoIso(45),
      },
    ],
    'fr-5': [],
    'fr-6': [],
  };
}

function createDefaultState(): XingwuState {
  return {
    myHandle: '星河小筑#4821',
    boundDevice: null,
    balance: 1280,
    maxAgentSlots: 6,
    unlockedAllStyles: false,
    currentDisplay: getUniverseProfile('music').flagshipCard,
    currentDisplaySource: null,
    lastLitTimestamp: 0,
    activeScreening: null,
    customScreenings: [],
    agents: createInitialAgents(),
    inbox: INITIAL_INBOX.map((i) => ({ ...i })),
    vault: INITIAL_VAULT_CARDS.map((v) => ({ ...v })),
    stubs: INITIAL_STUBS.map((s) => ({ ...s })),
    friends: SEED_FRIENDS.map((f) => ({ ...f })),
    directMessages: createInitialDirectMessages(),
    unreadFriendIds: ['fr-1', 'fr-4'],
    acceptedInviteIds: [],
    friendRemarks: {},
    clubNotes: {},
    subscribedChannelIds: ['ch-linlu'],
    joinedGroupIds: ['grp-linlu-sh'],
    joinedCollabIds: [],
    joinedResonanceIds: [],
    customResonances: [],
    collabBonusLights: {},
    resonanceBonusLights: {},
    resonanceBonusPool: {},
    physicalOrders: [],
    activities: createInitialActivities(),
    swappedMarketIds: [],
  };
}

const LEGACY_NEXT_LABELS = new Set([
  '每周五自动更新',
  '明早 08:00 自动送达',
  '首映与热点即时捕捉',
  '每日清晨 · 随节气片单送达',
  '首映 · 颁奖 · 修复自动唤醒',
]);

const LEGACY_PLACEHOLDER_IMAGES = [
  'cinema_neon_still.jpg',
  'cinema_rain_frame.jpg',
  'art_sculpture_gallery.jpg',
  'star_backstage_film.jpg',
];

function hasLegacyPlaceholder(url?: string): boolean {
  if (!url) return false;
  return LEGACY_PLACEHOLDER_IMAGES.some((p) => url.endsWith(p));
}

const LEGACY_REPORT_NOTE_RE =
  /(无字满幅|底片已洗好|满幅小样已洗好|可直接试看|已经洗好|已经为你洗好|纸墨手记版式已排印|纸墨比例校准完毕|已按\s*E-ink|反差与颗粒感已校准|银盐黑白印样|已收起全部文字|已为你补上一句|切换柯达\s*Double-X|已偏向导演与演员|已偏向幕后工作照|刚刚在暗房重新洗出|刚刚为你从|暗房已收入真实|同色温剧照与对白版式|暗房已洗好|首卷胶片已在暗房|首期画幅已为你|已为你自动挑图|挑了一帧|暗房刚显影出|翻出\s*\d{4}|挑出一张|挑出这|原版馆藏里抽出|暗房刚校好|替你放稳|为你留下一格|替你按下一张|从馆藏抽出|从迈阿密海风里裁出|刚从\s*A24|替你留住|帮你压成了|给你准备了|为你保留了|为你洗出|从后台选手通道取回|从孔版画册里加印|从高定工坊档案室挑出|清晨头版已排好|留给你的阅读时刻|把记忆里那段晒过太阳)/;

const ALL_BLUEPRINT_VARIANTS = AGENT_BLUEPRINTS.flatMap((bp) => bp.variants);

function sanitizeEditorialCard(
  card: EditorialCardSpec,
  preferredVariant?: AgentBlueprint['variants'][number],
): EditorialCardSpec {
  const byImage = card.imageUrl
    ? ALL_BLUEPRINT_VARIANTS.find((v) => v.imageUrl === card.imageUrl)
    : undefined;
  const fallbackNote = preferredVariant?.editorialNote ?? byImage?.editorialNote;
  if (card.editorialNote && LEGACY_REPORT_NOTE_RE.test(card.editorialNote)) {
    return {
      ...card,
      editorialNote: fallbackNote,
    };
  }
  if (!card.editorialNote && preferredVariant?.editorialNote) {
    return {
      ...card,
      editorialNote: preferredVariant.editorialNote,
    };
  }
  return card;
}

function sanitizeWatchSummary(
  summary: string | undefined,
  matchedBp?: AgentBlueprint,
  fallbackSubject?: string,
): string | undefined {
  if (!summary) return matchedBp?.watchSummary ?? matchedBp?.description;
  if (/(将为你(?:持续)?(?:追踪|整理|同步)|为你洗出)/.test(summary)) {
    return (
      matchedBp?.watchSummary ??
      (summary.includes('为你洗出')
        ? fallbackSubject
        : summary.replace(/^将为你(?:持续)?(?:追踪|整理|同步)/, ''))
    );
  }
  return summary;
}

function sanitizeInboxItem(item: InboxArrival): InboxArrival {
  const sanitizedCard = sanitizeEditorialCard(item.card);
  const sanitizedNote =
    item.note && LEGACY_REPORT_NOTE_RE.test(item.note)
      ? sanitizedCard.editorialNote ?? sanitizedCard.headline
      : item.note;
  const sanitizedSource = item.sourceLabel.replace(
    /\s*·\s*(刚洗好的单卷|刚洗好的首卷|首期整理完毕|刚换好的新帧)$/,
    '',
  );
  return {
    ...item,
    sourceLabel: sanitizedSource,
    note: sanitizedNote,
    card: sanitizedCard,
  };
}

function loadState(): XingwuState {
  try {
    if (typeof window === 'undefined') return createDefaultState();
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<XingwuState>;
    const base = createDefaultState();
    const migratedAgents: AgentCompanion[] = Array.isArray(parsed.agents)
      ? parsed.agents.map((ag) => {
          const rawCadence = (ag as { cadence?: string }).cadence;
          const normalizedCadence: AgentCadence =
            rawCadence === 'daily' || rawCadence === 'moment'
              ? rawCadence
              : 'weekly';
          const plan = AGENT_CADENCE_PLANS[normalizedCadence];
          const matchedBp = AGENT_BLUEPRINTS.find((b) => b.id === ag.blueprintId);
          const rawCards =
            Array.isArray(ag.historyCards) && ag.historyCards.length > 0
              ? ag.historyCards
              : [ag.latestCard];

          const isOldA24Hero =
            ag.id === 'agent-seed-cinema-a24' &&
            Boolean(rawCards[0]?.imageUrl?.endsWith('past_lives.jpg'));
          const isOldJournalRoll =
            ag.id === 'agent-seed-cinema' &&
            rawCards.some((c) => c.imageUrl?.endsWith('chungking_express.jpg'));

          let hydratedCards: EditorialCardSpec[];
          if ((isOldA24Hero || isOldJournalRoll) && matchedBp) {
            hydratedCards = matchedBp.variants.slice(0, 4).map((v, idx) => ({
              id: `${ag.id}-card-${idx}`,
              style: ag.style,
              subject: ag.subject,
              ...v,
              mono: ag.tasteNudge === 'mono' ? true : v.mono,
            }));
          } else {
            hydratedCards = rawCards.map((c, idx) => {
              const matchedVariant = matchedBp?.variants[idx];
              if (
                ag.category === 'cinema' &&
                matchedVariant &&
                hasLegacyPlaceholder(c.imageUrl)
              ) {
                return {
                  ...c,
                  headline: matchedVariant.headline,
                  subline: matchedVariant.subline,
                  metaLeft: matchedVariant.metaLeft,
                  metaRight: matchedVariant.metaRight,
                  imageUrl: matchedVariant.imageUrl,
                  mono: ag.tasteNudge === 'mono' ? true : matchedVariant.mono,
                  editorialNote: matchedVariant.editorialNote,
                };
              }
              return sanitizeEditorialCard(c, matchedVariant);
            });
          }

          if (
            matchedBp &&
            matchedBp.variants.length >= 3 &&
            hydratedCards.length < 3
          ) {
            const seenImages = new Set(
              hydratedCards.map((c) => c.imageUrl).filter(Boolean),
            );
            const extras: EditorialCardSpec[] = matchedBp.variants
              .filter((v) => !v.imageUrl || !seenImages.has(v.imageUrl))
              .slice(0, 4 - hydratedCards.length)
              .map((v, idx) => ({
                id: `${ag.id}-bp-${idx}`,
                style: ag.style,
                subject: ag.subject,
                ...v,
                mono: ag.tasteNudge === 'mono' ? true : v.mono,
              }));
            hydratedCards = [...hydratedCards, ...extras];
          }

          const nextLabel =
            !ag.isOneOffRoll &&
            (!ag.nextMomentLabel || LEGACY_NEXT_LABELS.has(ag.nextMomentLabel))
              ? plan.nextLabel
              : ag.nextMomentLabel || plan.nextLabel;

          const normalizedUpdatedLabel =
            !ag.lastUpdatedLabel ||
            ag.lastUpdatedLabel === '刚洗好' ||
            ag.lastUpdatedLabel === '刚刚在暗房洗好'
              ? '本期'
              : ag.lastUpdatedLabel;

          return {
            ...ag,
            shortLabel: ag.shortLabel ?? matchedBp?.shortTabLabel ?? ag.name,
            watchSummary: sanitizeWatchSummary(
              ag.watchSummary,
              matchedBp,
              ag.subject,
            ),
            cadence: normalizedCadence,
            weeklyCost: ag.isOneOffRoll ? 0 : ag.weeklyCost || plan.cost,
            nextMomentLabel: nextLabel,
            lastUpdatedLabel: normalizedUpdatedLabel,
            latestCard: hydratedCards[0] ?? sanitizeEditorialCard(ag.latestCard),
            historyCards: hydratedCards,
          };
        })
      : base.agents;

    const { shellPaired: _legacyShellPaired, ...restParsed } = parsed as Partial<XingwuState> & {
      shellPaired?: boolean;
    };

    const migrated: XingwuState = {
      ...base,
      ...restParsed,
      boundDevice:
        parsed.boundDevice &&
        typeof parsed.boundDevice === 'object' &&
        typeof parsed.boundDevice.deviceId === 'string' &&
        parsed.boundDevice.deviceId
          ? parsed.boundDevice
          : null,
      currentDisplay: parsed.currentDisplay
        ? sanitizeEditorialCard(parsed.currentDisplay)
        : base.currentDisplay,
      currentDisplaySource:
        parsed.currentDisplaySource &&
        typeof parsed.currentDisplaySource === 'object'
          ? parsed.currentDisplaySource
          : null,
      activeScreening:
        parsed.activeScreening &&
        typeof parsed.activeScreening === 'object' &&
        parsed.activeScreening.card
          ? {
              ...parsed.activeScreening,
              card: sanitizeEditorialCard(parsed.activeScreening.card),
            }
          : null,
      customScreenings: Array.isArray(parsed.customScreenings)
        ? parsed.customScreenings
        : [],
      maxAgentSlots: Math.max(
        6,
        typeof parsed.maxAgentSlots === 'number' ? parsed.maxAgentSlots : 6,
      ),
      agents: migratedAgents,
      inbox: Array.isArray(parsed.inbox)
        ? parsed.inbox.map(sanitizeInboxItem)
        : base.inbox,
      vault: Array.isArray(parsed.vault)
        ? parsed.vault.map((v) => ({
            ...v,
            card: sanitizeEditorialCard(v.card),
          }))
        : base.vault,
      stubs: Array.isArray(parsed.stubs) ? parsed.stubs : base.stubs,
      friends: Array.isArray(parsed.friends) ? parsed.friends : base.friends,
      directMessages:
        parsed.directMessages &&
        typeof parsed.directMessages === 'object' &&
        !Array.isArray(parsed.directMessages)
          ? parsed.directMessages
          : base.directMessages,
      unreadFriendIds: Array.isArray(parsed.unreadFriendIds)
        ? parsed.unreadFriendIds
        : base.unreadFriendIds,
      acceptedInviteIds: Array.isArray(parsed.acceptedInviteIds)
        ? parsed.acceptedInviteIds
        : [],
      friendRemarks:
        parsed.friendRemarks &&
        typeof parsed.friendRemarks === 'object' &&
        !Array.isArray(parsed.friendRemarks)
          ? parsed.friendRemarks
          : {},
      clubNotes:
        parsed.clubNotes &&
        typeof parsed.clubNotes === 'object' &&
        !Array.isArray(parsed.clubNotes)
          ? parsed.clubNotes
          : {},
      subscribedChannelIds: Array.isArray(parsed.subscribedChannelIds)
        ? parsed.subscribedChannelIds
        : base.subscribedChannelIds,
      joinedGroupIds: Array.isArray(parsed.joinedGroupIds)
        ? parsed.joinedGroupIds
        : base.joinedGroupIds,
      joinedCollabIds: Array.isArray(parsed.joinedCollabIds) ? parsed.joinedCollabIds : [],
      joinedResonanceIds: Array.isArray(parsed.joinedResonanceIds) ? parsed.joinedResonanceIds : [],
      customResonances: Array.isArray(parsed.customResonances) ? parsed.customResonances : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : base.activities,
      physicalOrders: Array.isArray(parsed.physicalOrders) ? parsed.physicalOrders : [],
      swappedMarketIds: Array.isArray(parsed.swappedMarketIds) ? parsed.swappedMarketIds : [],
      collabBonusLights: parsed.collabBonusLights ?? {},
      resonanceBonusLights: parsed.resonanceBonusLights ?? {},
      resonanceBonusPool: parsed.resonanceBonusPool ?? {},
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    } catch {
      // ignore storage quota errors
    }
    return migrated;
  } catch {
    return createDefaultState();
  }
}

let state: XingwuState = loadState();
const listeners = new Set<() => void>();

function emit() {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getSnapshot() {
  return state;
}

export function useXingwuState(): XingwuState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Logged-out privacy selector: when unauthenticated, personal friends, handle,
 * vault cards, stubs, active agents, and point balance return cleanly empty.
 * Public catalogs and virtual `currentDisplay` preview stay fully accessible.
 */
export function useXingwuView(authenticated: boolean) {
  const raw = useXingwuState();
  if (authenticated) return raw;
  return {
    ...raw,
    myHandle: '',
    balance: 0,
    activeScreening: null,
    customScreenings: [],
    agents: [],
    inbox: [],
    vault: [],
    stubs: [],
    friends: [],
    directMessages: {},
    unreadFriendIds: [],
    acceptedInviteIds: [],
    friendRemarks: {},
    clubNotes: {},
    subscribedChannelIds: [],
    joinedGroupIds: [],
    joinedCollabIds: [],
    joinedResonanceIds: [],
    physicalOrders: [],
    activities: [],
  } satisfies XingwuState;
}

export function resolveDisplaySource(s: XingwuState): DisplaySource {
  if (s.activeScreening) {
    return {
      kind: 'campaign',
      title: s.activeScreening.title,
      curator: s.activeScreening.organizerName,
      story: s.activeScreening.story,
      updatedAt: s.activeScreening.startedAt,
      venueOrMeta: s.activeScreening.venueLabel,
      campaignId: s.activeScreening.id,
    };
  }
  if (s.currentDisplaySource) {
    return s.currentDisplaySource;
  }

  const card = s.currentDisplay;
  const img = card.imageUrl;

  for (const ag of s.agents) {
    if (
      ag.latestCard.id === card.id ||
      (img && ag.latestCard.imageUrl === img) ||
      ag.historyCards?.some((hc) => hc.id === card.id || (img && hc.imageUrl === img))
    ) {
      return {
        kind: 'agent',
        title: `「${ag.name}」星灵显影`,
        curator: ag.shortLabel ?? ag.name,
        story:
          card.editorialNote ||
          ag.watchSummary ||
          card.subline ||
          '来自你的暗房星灵定期洗片。',
        updatedAt: s.lastLitTimestamp || Date.now(),
        venueOrMeta: ag.nextMomentLabel,
      };
    }
  }

  const driftMatch = SWAP_MARKET_CARDS.find(
    (m) => m.card.id === card.id || (img && m.card.imageUrl === img),
  );
  if (driftMatch) {
    return {
      kind: 'friend',
      title: `暗房漂流 · ${driftMatch.card.headline}`,
      curator: driftMatch.ownerNickname,
      story:
        driftMatch.card.editorialNote ||
        driftMatch.card.subline ||
        '来自同频影友洗出的银盐底片。',
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: '暗房漂流',
    };
  }

  const channelMatch = OFFICIAL_CHANNELS.find((ch) =>
    ch.latestPosts.some((p) => p.id === card.id || (img && p.imageUrl === img)),
  );
  if (channelMatch) {
    return {
      kind: 'plaza',
      title: channelMatch.name,
      curator: channelMatch.handle,
      story: channelMatch.tagline,
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: '星场官方馆藏',
    };
  }

  const collabMatch = STAR_COLLABS.find((c) =>
    c.frames.some((f) => f.id === card.id || (img && f.imageUrl === img)),
  );
  if (collabMatch) {
    return {
      kind: 'plaza',
      title: collabMatch.title,
      curator: collabMatch.partnerLabel,
      story: collabMatch.posterStory || collabMatch.story,
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: '星场共创',
    };
  }

  const resMatch = [...s.customResonances, ...LIVE_RESONANCES].find(
    (r) => r.card.id === card.id || (img && r.card.imageUrl === img),
  );
  if (resMatch) {
    return {
      kind: 'plaza',
      title: resMatch.title,
      curator: resMatch.cityOrScene,
      story: resMatch.milestoneNote,
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: resMatch.timeWindow,
    };
  }

  const screeningMatch = [...s.customScreenings, ...FAN_GROUPS].find(
    (g) => g.screeningCard?.id === card.id || (img && g.coverUrl === img),
  );
  if (screeningMatch) {
    return {
      kind: 'campaign',
      title: screeningMatch.name,
      curator: screeningMatch.organizerName ?? '同好策展',
      story: screeningMatch.tagline,
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: screeningMatch.venueLabel ?? screeningMatch.badgeText,
      campaignId: screeningMatch.id,
    };
  }

  const uniProfile = UNIVERSE_PROFILES.find(
    (u) => u.flagshipCard.id === card.id || (img && u.flagshipCard.imageUrl === img),
  );
  if (uniProfile) {
    return {
      kind: 'universe',
      title: `${uniProfile.label} · 刊首特辑`,
      curator: uniProfile.styleLabel,
      story: uniProfile.onboardingCaption,
      updatedAt: s.lastLitTimestamp || Date.now(),
      venueOrMeta: uniProfile.enLabel,
    };
  }

  return {
    kind: 'universe',
    title: card.headline,
    curator: card.subject,
    story: card.editorialNote || card.subline,
    updatedAt: s.lastLitTimestamp || Date.now(),
    venueOrMeta: card.metaLeft,
  };
}

export function setCurrentDisplay(
  card: EditorialCardSpec,
  source?: Partial<DisplaySource>,
): boolean {
  if (state.activeScreening !== null) {
    return false;
  }
  const now = Date.now();
  const nextSource: DisplaySource = source?.story
    ? {
        kind: source.kind ?? 'universe',
        title: source.title ?? card.headline,
        curator: source.curator ?? card.subject,
        story: source.story,
        updatedAt: now,
        venueOrMeta: source.venueOrMeta ?? card.metaLeft,
        campaignId: source.campaignId,
      }
    : {
        kind: source?.kind ?? 'universe',
        title: source?.title ?? card.headline,
        curator: source?.curator ?? card.subject,
        story:
          card.editorialNote ||
          card.subline ||
          '停驻在随身纸墨画布的一页静帧。',
        updatedAt: now,
        venueOrMeta: source?.venueOrMeta ?? card.metaLeft,
      };
  state = {
    ...state,
    currentDisplay: card,
    currentDisplaySource: nextSource,
    lastLitTimestamp: now,
  };
  emit();
  return true;
}


function generateDevicePublicKey(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `xw_pk_${hex}`;
}

export function bindHardwareDevice(): BoundDevice {
  const device: BoundDevice = {
    deviceId: 'XINGWU-CN-A7F3',
    modelLabel: '星坞随身纸墨背屏',
    firmware: 'v2.4.1',
    publicKey: generateDevicePublicKey(),
    boundAt: Date.now(),
  };
  state = { ...state, boundDevice: device };
  emit();
  return device;
}

export function rotateDeviceKey(): string | null {
  if (!state.boundDevice) return null;
  const nextKey = generateDevicePublicKey();
  state = {
    ...state,
    boundDevice: {
      ...state.boundDevice,
      publicKey: nextKey,
    },
  };
  emit();
  return nextKey;
}

export function unbindHardwareDevice() {
  state = { ...state, boundDevice: null };
  emit();
}

export function markInboxSeen() {
  if (state.inbox.every((i) => i.seen)) return;
  state = {
    ...state,
    inbox: state.inbox.map((i) => ({ ...i, seen: true })),
  };
  emit();
}

export function addInboxCard(arrival: Omit<InboxArrival, 'id' | 'seen'>) {
  const entry: InboxArrival = {
    ...arrival,
    id: `inb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    seen: false,
  };
  state = {
    ...state,
    inbox: [entry, ...state.inbox],
  };
  emit();
}

function addActivity(kind: 'gift_in' | 'gift_out', title: string, detail: string, amount: number) {
  const act: HeartGiftActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    kind,
    title,
    detail,
    amount,
    timestamp: '刚刚',
  };
  state = {
    ...state,
    balance: kind === 'gift_in' ? state.balance + amount : Math.max(0, state.balance - amount),
    activities: [act, ...state.activities],
  };
}

const CINEMA_BACKSTAGE_POOL: {
  imageUrl: string;
  headline: string;
  subline: string;
  editorialNote: string;
}[] = [
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/wong_kar_wai.jpg`,
    headline: '王家卫 · 银幕之外的墨镜导演',
    subline: '王家卫片场外实拍留影 · 把未剪进正片的夜色留给观众自己续写。',
    editorialNote: '王家卫片场实拍肖像',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/tony_leung.jpg`,
    headline: '梁朝伟 · 戛纳与 2046 影人档案',
    subline: '戏里沉默转身的人，戏外眼神依然带着周慕云的温润克制。',
    editorialNote: '梁朝伟影人档案留影',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/hirokazu_kore_eda.jpg`,
    headline: '是枝裕和 · 埃及剧院映后对谈',
    subline: '“我只是试着把镜头摆在离人稍微近一点、又不会打扰的位置。”',
    editorialNote: '是枝裕和映后交流现场肖像',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/christopher_nolan.jpg`,
    headline: '克里斯托弗·诺兰 · 70mm 实拍手记',
    subline: '坚持用胶片而非绿幕去触摸时间重量的英国导演。',
    editorialNote: '诺兰片场工作肖像',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/celine_song.jpg`,
    headline: 'Celine Song · 《过往人生》编导肖像',
    subline: '从戏剧舞台走进纽约电影节的作者导演 · 在细节里捕捉 Inyeon。',
    editorialNote: 'Celine Song 导演留影',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/willem_dafoe.jpg`,
    headline: '威廉·达福 · 影展与片场纪实',
    subline: '用几乎如木刻版画般的面部线条撑起《灯塔》整座孤岛风浪。',
    editorialNote: '威廉·达福影展肖像',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/films/greta_lee.jpg`,
    headline: '格蕾塔·李 · 《过往人生》主演档案',
    subline: '演活跨越大半个地球依然记得初恋名字的 Nora。',
    editorialNote: '格蕾塔·李影人档案',
  },
];

const GENERAL_BACKSTAGE_POOL: {
  imageUrl: string;
  headline: string;
  subline: string;
  editorialNote: string;
}[] = [
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/star_backstage_film.jpg`,
    headline: '后台镜灯与胶片盒 · 工作照',
    subline: '开场前三十分钟的化妆镜灯与安静候场时刻。',
    editorialNote: '正式登台前的后台微光',
  },
  {
    imageUrl: `${import.meta.env.BASE_URL}editorial/music_vinyl_night.jpg`,
    headline: '试音室暖灯与模拟母带',
    subline: '排练结束后留下的黑胶唱盘与最后一遍微调笔记。',
    editorialNote: '深夜录音室熄灯前的一格底片',
  },
];

export function developOneOffRoll(params: {
  name: string;
  shortLabel?: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  cards: EditorialCardSpec[];
  watchSummary?: string;
  blueprintId?: string;
  forkedFrom?: { curatorName: string; sourceTitle: string };
}): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  if (state.balance < ONE_OFF_ROLL_COST) {
    return {
      ok: false,
      reason: '星点余额不足，可先在「星场」或「同频」获得心意回礼',
    };
  }
  const cleanName = params.name.trim() || params.subject.trim() || '午夜暗房试卷';
  const cleanSubject = params.subject.trim() || cleanName;
  const rollId = `roll-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const preparedCards: EditorialCardSpec[] = params.cards.map((c, idx) => ({
    ...c,
    id: `${rollId}-card-${idx}`,
    subject: cleanSubject,
  }));
  const heroCard = preparedCards[0] ?? getUniverseProfile(params.category).flagshipCard;

  const agent: AgentCompanion = {
    id: rollId,
    blueprintId: params.blueprintId ?? 'one-off-roll',
    name: cleanName,
    shortLabel: params.shortLabel ?? cleanName.slice(0, 10),
    subject: cleanSubject,
    category: params.category,
    style: heroCard.style,
    triggers: ['单卷显影'],
    cadence: 'weekly',
    weeklyCost: 0,
    shareAsRecipe: false,
    nextMomentLabel: '随时重看',
    lastUpdatedLabel: '刚刚',
    watchSummary: params.watchSummary ?? cleanSubject,
    isOneOffRoll: true,
    forkedFrom: params.forkedFrom,
    variantIndex: 0,
    latestCard: heroCard,
    historyCards: preparedCards,
  };

  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  const activityDetail = params.forkedFrom
    ? `微调派生 · 已向原主理人「${params.forkedFrom.curatorName}」流转 5 星点心意`
    : '暗房单卷 · 3 帧试片已上桌';
  addActivity('gift_out', `洗印单卷「${cleanName}」`, activityDetail, ONE_OFF_ROLL_COST);
  addInboxCard({
    sourceLabel: cleanName,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: heroCard.editorialNote ?? heroCard.headline,
    card: heroCard,
  });
  emit();
  return { ok: true, agent };
}

export function subscribeDarkroomRoll(params: {
  name: string;
  shortLabel?: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  cadence: AgentCadence;
  cards: EditorialCardSpec[];
  watchSummary?: string;
  blueprintId?: string;
  forkedFrom?: { curatorName: string; sourceTitle: string };
}): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  const plan = AGENT_CADENCE_PLANS[params.cadence];
  if (state.balance < plan.cost) {
    return {
      ok: false,
      reason: '星点余额不足，可先在「星场」参与同频获得心意回礼',
    };
  }
  const cleanName = params.name.trim() || params.subject.trim() || '私人暗房订阅';
  const cleanSubject = params.subject.trim() || cleanName;
  const rollId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const preparedCards: EditorialCardSpec[] = params.cards.map((c, idx) => ({
    ...c,
    id: `${rollId}-card-${idx}`,
    subject: cleanSubject,
  }));
  const heroCard = preparedCards[0] ?? getUniverseProfile(params.category).flagshipCard;

  const agent: AgentCompanion = {
    id: rollId,
    blueprintId: params.blueprintId ?? 'darkroom-sub',
    name: cleanName,
    shortLabel: params.shortLabel ?? cleanName.slice(0, 10),
    subject: cleanSubject,
    category: params.category,
    style: heroCard.style,
    triggers: ['定期显影', plan.title],
    cadence: params.cadence,
    weeklyCost: plan.cost,
    shareAsRecipe: false,
    nextMomentLabel: plan.nextLabel,
    lastUpdatedLabel: '刚刚',
    watchSummary: params.watchSummary,
    isOneOffRoll: false,
    forkedFrom: params.forkedFrom,
    variantIndex: 0,
    latestCard: heroCard,
    historyCards: preparedCards,
  };

  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  const subDetail = params.forkedFrom
    ? `${plan.detail} · 已向原主理人「${params.forkedFrom.curatorName}」流转 5 星点心意`
    : plan.detail;
  addActivity('gift_out', `订阅「${cleanName}」· ${plan.title}`, subDetail, plan.cost);
  addInboxCard({
    sourceLabel: `${cleanName} · ${plan.title}`,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: heroCard.editorialNote ?? heroCard.headline,
    card: heroCard,
  });
  emit();
  return { ok: true, agent };
}

export function nudgeAgentTaste(
  agentId: string,
  nudge: TasteNudgeId,
): { ok: boolean; reason?: string } {
  const target = state.agents.find((a) => a.id === agentId);
  if (!target) return { ok: false, reason: '未找到该胶片卷' };

  const baseCards =
    target.historyCards && target.historyCards.length > 0
      ? target.historyCards
      : [target.latestCard];

  let nextStyle: EditorialStyle = target.style;
  let updatedCards: EditorialCardSpec[];

  if (nudge === 'quiet') {
    nextStyle = 'pure';
    updatedCards = baseCards.map((c) => ({
      ...c,
      style: 'pure',
      mono: false,
    }));
  } else if (nudge === 'quote') {
    nextStyle = target.category === 'cinema' ? 'cinema' : 'journal';
    updatedCards = baseCards.map((c) => ({
      ...c,
      style: nextStyle,
      mono: false,
    }));
  } else if (nudge === 'mono') {
    updatedCards = baseCards.map((c) => ({
      ...c,
      mono: true,
    }));
  } else {
    const pool =
      target.category === 'cinema' ? CINEMA_BACKSTAGE_POOL : GENERAL_BACKSTAGE_POOL;
    const pick = pool[target.variantIndex % pool.length];
    const backstageLead: EditorialCardSpec = {
      ...baseCards[0],
      id: `nudge-bs-${agentId}-${Date.now()}`,
      style: target.style,
      mono: false,
      imageUrl: pick.imageUrl,
      headline: pick.headline,
      subline: pick.subline,
      metaRight: 'BACKSTAGE 35MM',
      editorialNote: pick.editorialNote,
    };
    updatedCards = [
      backstageLead,
      ...baseCards.slice(0, 3).map((c, idx) => {
        const alt = pool[(target.variantIndex + idx + 1) % pool.length];
        return idx === 1
          ? {
              ...c,
              imageUrl: alt.imageUrl,
              editorialNote: alt.editorialNote,
            }
          : c;
      }),
    ];
  }

  state = {
    ...state,
    agents: state.agents.map((a) =>
      a.id === agentId
        ? {
            ...a,
            style: nextStyle,
            tasteNudge: nudge,
            lastUpdatedLabel: '已按新口味微调',
            latestCard: updatedCards[0],
            historyCards: updatedCards,
          }
        : a,
    ),
  };
  emit();
  return { ok: true };
}

export function adoptAgent(
  blueprint: AgentBlueprint,
  customSubject?: string,
  cadence: AgentCadence = 'weekly',
  customImageUrl?: string,
): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  if (state.agents.length >= state.maxAgentSlots) {
    return {
      ok: false,
      reason: `当前守候席位已满（${state.agents.length}/${state.maxAgentSlots}），可在「我的 → 好物馆」扩容席位`,
    };
  }
  const plan = AGENT_CADENCE_PLANS[cadence];
  if (state.balance < plan.cost) {
    return {
      ok: false,
      reason: '星点余额不足，可先在星场参与同频活动获得心意回礼',
    };
  }
  const subject = customSubject?.trim() || blueprint.defaultSubject;
  const seedId = `agent-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
  const historyCards: EditorialCardSpec[] = blueprint.variants
    .slice(0, 4)
    .map((v, idx) => ({
      id: `${seedId}-card-${idx}`,
      style: blueprint.style,
      subject,
      headline: v.headline,
      subline: v.subline,
      metaLeft: v.metaLeft,
      metaRight: v.metaRight,
      imageUrl: idx === 0 && customImageUrl ? customImageUrl : v.imageUrl,
      accent: v.accent,
      stamp: v.stamp,
      mono: v.mono,
      editorialNote: v.editorialNote,
    }));
  const card = historyCards[0];
  const agent: AgentCompanion = {
    id: seedId,
    blueprintId: blueprint.id,
    name: customSubject?.trim()
      ? `${customSubject.trim()} · ${blueprint.name}`
      : blueprint.name,
    shortLabel: customSubject?.trim()
      ? customSubject.trim().slice(0, 10)
      : blueprint.shortTabLabel ?? blueprint.name,
    subject,
    category: blueprint.category,
    style: blueprint.style,
    triggers: blueprint.triggers,
    cadence,
    weeklyCost: plan.cost,
    shareAsRecipe: false,
    nextMomentLabel: plan.nextLabel,
    lastUpdatedLabel: '刚刚',
    watchSummary: blueprint.watchSummary ?? blueprint.description,
    variantIndex: 0,
    latestCard: card,
    historyCards,
  };
  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  addActivity('gift_out', `订阅「${agent.name}」· ${plan.title}`, plan.detail, plan.cost);
  addInboxCard({
    sourceLabel: agent.name,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: card.editorialNote ?? card.headline,
    card,
  });
  emit();
  return { ok: true, agent };
}

export function createCustomAgent(params: {
  name?: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  style: EditorialStyle;
  triggers: string[];
  cadence: AgentCadence;
  shareAsRecipe: boolean;
  imageUrl?: string;
  headline?: string;
  subline?: string;
}): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  if (state.agents.length >= state.maxAgentSlots) {
    return {
      ok: false,
      reason: `当前守候席位已满（${state.agents.length}/${state.maxAgentSlots}），可在「我的 → 好物馆」扩容`,
    };
  }
  const plan = AGENT_CADENCE_PLANS[params.cadence];
  if (state.balance < plan.cost) {
    return {
      ok: false,
      reason: '星点余额不足，可先在星场参与同频活动获得心意回礼',
    };
  }
  const cleanSubject = params.subject.trim() || 'A24 · MIDNIGHT ARCHIVE';
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;

  const poolBlueprints = AGENT_BLUEPRINTS.filter(
    (b) => b.category === params.category,
  );
  const sourceVariants = (
    poolBlueprints.length > 0 ? poolBlueprints : AGENT_BLUEPRINTS
  ).flatMap((b) => b.variants);

  const agentId = `agent-${Date.now()}`;
  const historyCards: EditorialCardSpec[] = [0, 1, 2].map((idx) => {
    const template = sourceVariants[idx % sourceVariants.length];
    return {
      id: `${agentId}-card-${idx}`,
      style: params.style,
      subject: cleanSubject,
      headline:
        idx === 0 && params.headline
          ? params.headline
          : template?.headline || `${cleanSubject} · 今日精选`,
      subline:
        idx === 0 && params.subline
          ? params.subline
          : template?.subline || '已按你的心愿挑好画幅并完成纸墨排印。',
      metaLeft: idx === 0 ? dateStr : template?.metaLeft || dateStr,
      metaRight: params.triggers[idx % Math.max(1, params.triggers.length)] || '心愿精选',
      imageUrl: idx === 0 && params.imageUrl ? params.imageUrl : template?.imageUrl,
      accent: template?.accent ?? '#E0A44A',
      stamp:
        params.style === 'pure'
          ? undefined
          : params.shareAsRecipe
            ? '可同款配方'
            : '专属守候',
    };
  });

  const agent: AgentCompanion = {
    id: agentId,
    blueprintId: poolBlueprints[0]?.id ?? 'custom',
    name: params.name?.trim() || cleanSubject,
    subject: cleanSubject,
    category: params.category,
    style: params.style,
    triggers: params.triggers,
    cadence: params.cadence,
    weeklyCost: plan.cost,
    shareAsRecipe: params.shareAsRecipe,
    nextMomentLabel: plan.nextLabel,
    lastUpdatedLabel: '刚刚已按心愿整理完成',
    variantIndex: 0,
    latestCard: historyCards[0],
    historyCards,
  };
  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  addActivity('gift_out', `开启「${agent.name}」守候`, plan.detail, plan.cost);
  if (params.shareAsRecipe) {
    addActivity('gift_in', `公开心愿配方「${agent.name}」`, '同好分享心意回礼', 20);
  }
  addInboxCard({
    sourceLabel: agent.name,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: historyCards[0]?.editorialNote ?? historyCards[0]?.headline ?? agent.name,
    card: historyCards[0],
  });
  emit();
  return { ok: true, agent };
}

export function updateAgentIntent(
  agentId: string,
  patch: {
    subject?: string;
    style?: EditorialStyle;
    triggers?: string[];
    cadence?: AgentCadence;
  },
): { ok: boolean; reason?: string } {
  const target = state.agents.find((a) => a.id === agentId);
  if (!target) return { ok: false, reason: '未找到该守候对象' };

  const nextCadence = patch.cadence ?? target.cadence;
  const nextPlan = AGENT_CADENCE_PLANS[nextCadence];
  const costDiff = Math.max(0, nextPlan.cost - target.weeklyCost);
  if (costDiff > 0 && state.balance < costDiff) {
    return {
      ok: false,
      reason: `星点余额不足升级节奏（需补充 ${costDiff} 星点）`,
    };
  }

  const nextSubject = patch.subject?.trim() || target.subject;
  const nextStyle = patch.style ?? target.style;
  const nextTriggers =
    patch.triggers && patch.triggers.length > 0 ? patch.triggers : target.triggers;

  const existingCards =
    target.historyCards && target.historyCards.length > 0
      ? target.historyCards
      : [target.latestCard];
  const updatedCards = existingCards.map((c, idx) => ({
    ...c,
    subject: nextSubject,
    style: nextStyle,
    metaRight: nextTriggers[idx % nextTriggers.length] || c.metaRight,
  }));

  state = {
    ...state,
    agents: state.agents.map((a) =>
      a.id === agentId
        ? {
            ...a,
            name: patch.subject?.trim() ? nextSubject : a.name,
            subject: nextSubject,
            style: nextStyle,
            triggers: nextTriggers,
            cadence: nextCadence,
            weeklyCost: nextPlan.cost,
            nextMomentLabel: nextPlan.nextLabel,
            lastUpdatedLabel: '已按新心愿重新整理',
            latestCard: updatedCards[0],
            historyCards: updatedCards,
          }
        : a,
    ),
  };

  if (costDiff > 0) {
    addActivity('gift_out', `调整「${nextSubject}」守候节奏`, nextPlan.detail, costDiff);
  }
  emit();
  return { ok: true };
}

export function regenerateAgentCard(agentId: string): EditorialCardSpec | null {
  const target = state.agents.find((a) => a.id === agentId);
  if (!target) return null;
  const bp =
    AGENT_BLUEPRINTS.find((b) => b.id === target.blueprintId) ??
    AGENT_BLUEPRINTS.find((b) => b.category === target.category);
  const categoryVariants = AGENT_BLUEPRINTS.filter(
    (b) => b.category === target.category,
  ).flatMap((b) => b.variants);
  const variantPool =
    bp && bp.variants.length > 1
      ? bp.variants
      : categoryVariants.length > 0
        ? categoryVariants
        : bp?.variants ?? [];
  const nextIndex = target.variantIndex + 1;
  const nudge = target.tasteNudge;

  const resolvedStyle: EditorialStyle =
    nudge === 'quiet'
      ? 'pure'
      : nudge === 'quote'
        ? target.category === 'cinema'
          ? 'cinema'
          : 'journal'
        : target.style;
  const isMono = nudge === 'mono';

  let nextCard: EditorialCardSpec;
  if (nudge === 'backstage') {
    const pool =
      target.category === 'cinema' ? CINEMA_BACKSTAGE_POOL : GENERAL_BACKSTAGE_POOL;
    const pick = pool[nextIndex % pool.length];
    nextCard = {
      id: `regen-${agentId}-${Date.now()}`,
      style: resolvedStyle,
      subject: target.subject,
      headline: pick.headline,
      subline: pick.subline,
      metaLeft: `REEL ${String((nextIndex % 9) + 1).padStart(2, '0')}`,
      metaRight: 'BACKSTAGE 35MM',
      imageUrl: pick.imageUrl,
      mono: false,
      editorialNote: pick.editorialNote,
    };
  } else if (variantPool.length > 0) {
    const v = variantPool[nextIndex % variantPool.length];
    nextCard = {
      id: `regen-${agentId}-${Date.now()}`,
      style: resolvedStyle,
      subject: target.subject,
      headline: v.headline,
      subline: v.subline,
      metaLeft: v.metaLeft,
      metaRight:
        target.triggers[nextIndex % Math.max(1, target.triggers.length)] ||
        v.metaRight,
      imageUrl: v.imageUrl,
      accent: v.accent,
      stamp: resolvedStyle === 'pure' ? undefined : v.stamp,
      mono: isMono || Boolean(v.mono),
      editorialNote: v.editorialNote,
    };
  } else {
    nextCard = {
      ...target.latestCard,
      id: `regen-${agentId}-${Date.now()}`,
      style: resolvedStyle,
      mono: isMono || Boolean(target.latestCard.mono),
      metaRight: `第 ${nextIndex + 1} 格底片`,
      editorialNote: target.latestCard.editorialNote,
    };
  }

  const nextHistory = [
    nextCard,
    ...(target.historyCards ?? [target.latestCard]),
  ].slice(0, 5);

  state = {
    ...state,
    agents: state.agents.map((a) =>
      a.id === agentId
        ? {
            ...a,
            variantIndex: nextIndex,
            lastUpdatedLabel: '刚刚换了一帧',
            latestCard: nextCard,
            historyCards: nextHistory,
          }
        : a,
    ),
  };
  addInboxCard({
    sourceLabel: `${target.name} · 新帧`,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: nextCard.editorialNote ?? nextCard.headline,
    card: nextCard,
  });
  emit();
  return nextCard;
}

export function removeAgent(agentId: string) {
  state = {
    ...state,
    agents: state.agents.filter((a) => a.id !== agentId),
  };
  emit();
}

export function joinCollab(
  collabId: string,
  frameIndex = 0,
): { pointsAdded: number; locked?: boolean; lockedTitle?: string } {
  if (state.activeScreening) {
    return {
      pointsAdded: 0,
      locked: true,
      lockedTitle: state.activeScreening.title,
    };
  }
  const collab = STAR_COLLABS.find((c) => c.id === collabId);
  if (!collab) return { pointsAdded: 0 };
  const frame = collab.frames[frameIndex] ?? collab.frames[0];
  const alreadyJoined = state.joinedCollabIds.includes(collabId);
  const now = Date.now();

  state = {
    ...state,
    currentDisplay: frame,
    currentDisplaySource: {
      kind: 'plaza',
      title: collab.title,
      curator: collab.partnerLabel,
      story: collab.posterStory || collab.story,
      updatedAt: now,
      venueOrMeta: '星场共创',
    },
    lastLitTimestamp: now,
    joinedCollabIds: alreadyJoined ? state.joinedCollabIds : [collabId, ...state.joinedCollabIds],
    collabBonusLights: {
      ...state.collabBonusLights,
      [collabId]: (state.collabBonusLights[collabId] ?? 0) + 1,
    },
  };

  let pointsAdded = 0;
  if (!alreadyJoined) {
    pointsAdded = collab.giftPoints;
    addActivity('gift_in', `共同点亮「${collab.title}」`, `${collab.partnerLabel} · 心意回礼`, pointsAdded);
  }
  emit();
  return { pointsAdded, locked: false };
}

export function joinResonance(
  resonanceId: string,
  mode: 'light' | 'chip',
  chipAmount = 50,
  selectedCard?: EditorialCardSpec,
): { ok: boolean; reason?: string; stub?: EventStub } {
  const all = [...state.customResonances, ...LIVE_RESONANCES];
  const res = all.find((r) => r.id === resonanceId);
  if (!res) return { ok: false, reason: '未找到该同频时刻' };
  const targetCard = selectedCard ?? res.card;

  if (mode === 'light' && state.activeScreening) {
    return {
      ok: false,
      reason: `「${state.activeScreening.title}」同屏锁定中，暂不可切换其他画幅`,
    };
  }

  if (mode === 'chip') {
    if (state.balance < chipAmount) {
      return { ok: false, reason: '星点不足以注入该心意池' };
    }
    addActivity('gift_out', `为「${res.title}」注入同频心意`, '社群同频响应池', chipAmount);
    state = {
      ...state,
      resonanceBonusPool: {
        ...state.resonanceBonusPool,
        [resonanceId]: (state.resonanceBonusPool[resonanceId] ?? 0) + chipAmount,
      },
    };
  }

  const alreadyJoined = state.joinedResonanceIds.includes(resonanceId);
  let mintedStub: EventStub | undefined;

  if (mode === 'light') {
    const now = Date.now();
    state = {
      ...state,
      currentDisplay: targetCard,
      currentDisplaySource: {
        kind: 'plaza',
        title: res.title,
        curator: res.cityOrScene,
        story: res.milestoneNote,
        updatedAt: now,
        venueOrMeta: res.timeWindow,
      },
      lastLitTimestamp: now,
    };
  }

  if (!alreadyJoined) {
    mintedStub = {
      id: `stub-${Date.now()}`,
      eventName: res.stubEventName,
      venueOrScene: res.stubVenue,
      dateLabel: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      participantNumber: res.participants + (state.resonanceBonusLights[resonanceId] ?? 0) + 1,
      accent: targetCard.accent || '#D4883A',
      card: targetCard,
    };
    state = {
      ...state,
      joinedResonanceIds: [resonanceId, ...state.joinedResonanceIds],
      resonanceBonusLights: {
        ...state.resonanceBonusLights,
        [resonanceId]: (state.resonanceBonusLights[resonanceId] ?? 0) + 1,
      },
      stubs: [mintedStub, ...state.stubs],
    };
    addActivity('gift_in', `加入「${res.title}」同频`, '留存专属电子票根', 40);
  }

  emit();
  return { ok: true, stub: mintedStub };
}

export function createCustomResonance(params: {
  title: string;
  groupId: string;
  category: Exclude<FandomCategory, 'all'>;
  cityOrScene: string;
  timeWindow: string;
  seedPool: number;
  imageUrl: string;
  subline: string;
}): { ok: boolean; reason?: string; resonance?: LiveResonance } {
  if (state.balance < params.seedPool) {
    return { ok: false, reason: '星点余额不足以注入起始心意池' };
  }
  const id = `res-custom-${Date.now()}`;
  const card: EditorialCardSpec = {
    id: `res-card-${Date.now()}`,
    style: 'polaroid',
    subject: '同频共创 · 发起时刻',
    headline: params.title,
    subline: params.subline || '邀同好一起，在约定的时间点亮同一束微光。',
    metaLeft: '2026.11',
    metaRight: params.timeWindow,
    imageUrl: params.imageUrl,
    accent: '#D4883A',
    stamp: '发起同频',
  };
  const resonance: LiveResonance = {
    id,
    category: params.category,
    groupId: params.groupId,
    title: params.title,
    cityOrScene: params.cityOrScene,
    timeWindow: params.timeWindow,
    participants: 1,
    poolPoints: params.seedPool,
    minToActivate: 50,
    milestoneNote: '社群同好共同发起，达成人数即一起点亮并留存电子票根',
    stubEventName: params.title,
    stubVenue: params.cityOrScene,
    card,
  };
  addActivity('gift_out', `发起同频「${params.title}」`, '起始心意池注资', params.seedPool);
  state = {
    ...state,
    customResonances: [resonance, ...state.customResonances],
    joinedResonanceIds: [id, ...state.joinedResonanceIds],
  };
  emit();
  return { ok: true, resonance };
}

export function subscribeChannel(
  channelId: string,
  channelName: string,
  costPoints: number,
): { ok: boolean; alreadySubbed?: boolean; reason?: string; balance: number } {
  if (state.subscribedChannelIds.includes(channelId)) {
    return { ok: true, alreadySubbed: true, balance: state.balance };
  }
  if (costPoints > 0 && state.balance < costPoints) {
    return {
      ok: false,
      reason: '星点余额不足，参与星场同频可获心意回礼',
      balance: state.balance,
    };
  }
  if (costPoints > 0) {
    addActivity(
      'gift_out',
      `订阅「${channelName}」全库馆藏`,
      '官方星馆 · 解锁全套馆藏画幅',
      costPoints,
    );
  }
  state = {
    ...state,
    subscribedChannelIds: [channelId, ...state.subscribedChannelIds],
  };
  emit();
  return { ok: true, balance: state.balance };
}

export function toggleChannelSub(channelId: string): boolean {
  const exists = state.subscribedChannelIds.includes(channelId);
  state = {
    ...state,
    subscribedChannelIds: exists
      ? state.subscribedChannelIds.filter((id) => id !== channelId)
      : [channelId, ...state.subscribedChannelIds],
  };
  emit();
  return !exists;
}

export function toggleGroupJoin(groupId: string): boolean {
  const exists = state.joinedGroupIds.includes(groupId);
  state = {
    ...state,
    joinedGroupIds: exists
      ? state.joinedGroupIds.filter((id) => id !== groupId)
      : [groupId, ...state.joinedGroupIds],
  };
  emit();
  return !exists;
}

export function joinScreening(params: {
  groupId: string;
  eventName: string;
  organizerName?: string;
  venueLabel: string;
  story: string;
  durationHours?: number;
  rewardPoints?: number;
  baseCount: number;
  card: EditorialCardSpec;
}): { ok: boolean; reason?: string; alreadyJoined?: boolean; stub?: EventStub } {
  if (state.activeScreening && state.activeScreening.id !== params.groupId) {
    return {
      ok: false,
      reason: `已有进行中的「${state.activeScreening.title}」，请先在 LIVE 页完成或离场`,
    };
  }

  const alreadyJoined = state.joinedGroupIds.includes(params.groupId);
  const stubId = `stub-screen-${params.groupId}`;
  const existingStub = state.stubs.find((s) => s.id === stubId);
  const stub: EventStub = existingStub ?? {
    id: stubId,
    eventName: params.eventName,
    venueOrScene: params.venueLabel,
    dateLabel: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    participantNumber: params.baseCount + 1,
    accent: params.card.accent || '#E0A44A',
    card: params.card,
  };

  const now = Date.now();
  const durationHours = params.durationHours ?? 2;
  const rewardPoints = params.rewardPoints ?? durationHours * 15;
  const organizerName = params.organizerName || '同好策展';

  state = {
    ...state,
    joinedGroupIds: alreadyJoined
      ? state.joinedGroupIds
      : [params.groupId, ...state.joinedGroupIds],
    activeScreening: {
      id: params.groupId,
      title: params.eventName,
      organizerName,
      venueLabel: params.venueLabel,
      story: params.story,
      durationHours,
      startedAt: now,
      rewardPoints,
      participantCount: params.baseCount + (alreadyJoined ? 0 : 1),
      card: params.card,
    },
    currentDisplay: params.card,
    currentDisplaySource: {
      kind: 'campaign',
      title: params.eventName,
      curator: organizerName,
      story: params.story,
      updatedAt: now,
      venueOrMeta: params.venueLabel,
      campaignId: params.groupId,
    },
    lastLitTimestamp: now,
    stubs: existingStub ? state.stubs : [stub, ...state.stubs],
  };

  if (!existingStub) {
    addActivity('gift_in', `加入「${params.eventName}」`, '锁定背屏 · 留存编号票根', 20);
  }
  emit();
  return { ok: true, alreadyJoined, stub };
}

export function createScreeningCampaign(params: {
  title: string;
  category: Exclude<FandomCategory, 'all'>;
  venueLabel: string;
  story: string;
  durationHours: number;
  card: EditorialCardSpec;
  organizerAvatar: string;
}): { ok: boolean; reason?: string; group?: FanGroup; stub?: EventStub } {
  if (state.activeScreening) {
    return {
      ok: false,
      reason: `已有进行中的「${state.activeScreening.title}」，请先在 LIVE 页完成或离场`,
    };
  }

  const now = Date.now();
  const id = `grp-user-${now}`;
  const organizerName = state.myHandle.split('#')[0] || '我';
  const durationHours = Math.max(1, params.durationHours);
  const rewardPoints = durationHours * 15;
  const cleanTitle = params.title.trim();
  const cleanVenue = params.venueLabel.trim() || '自建同屏厅';
  const cleanStory =
    params.story.trim() || params.card.editorialNote || params.card.subline;

  const group: FanGroup = {
    id,
    name: cleanTitle,
    category: params.category,
    memberCount: 1,
    tagline: cleanStory,
    badgeText: `放映中 · ${durationHours}h`,
    screeningStatus: 'live',
    screeningTimeLabel: `正在同屏 · 锁屏 ${durationHours} 小时`,
    venueLabel: cleanVenue,
    organizerName,
    durationHours,
    rewardPoints,
    isUserCreated: true,
    coverUrl:
      params.card.imageUrl ??
      getUniverseProfile(params.category).flagshipCard.imageUrl ??
      '',
    screeningCard: params.card,
    attendees: [
      {
        nickname: organizerName,
        avatarUrl: params.organizerAvatar,
        city: '主理人',
        seatLabel: '01排01座',
      },
    ],
    recentNotes: [
      {
        author: organizerName,
        time: '刚刚',
        message: cleanStory,
      },
    ],
  };

  const stub: EventStub = {
    id: `stub-screen-${id}`,
    eventName: cleanTitle,
    venueOrScene: cleanVenue,
    dateLabel: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    participantNumber: 1,
    accent: params.card.accent || '#E0A44A',
    card: params.card,
  };

  state = {
    ...state,
    customScreenings: [group, ...state.customScreenings],
    joinedGroupIds: [id, ...state.joinedGroupIds],
    activeScreening: {
      id,
      title: cleanTitle,
      organizerName,
      venueLabel: cleanVenue,
      story: cleanStory,
      durationHours,
      startedAt: now,
      rewardPoints,
      participantCount: 1,
      card: params.card,
    },
    currentDisplay: params.card,
    currentDisplaySource: {
      kind: 'campaign',
      title: cleanTitle,
      curator: organizerName,
      story: cleanStory,
      updatedAt: now,
      venueOrMeta: cleanVenue,
      campaignId: id,
    },
    lastLitTimestamp: now,
    stubs: [stub, ...state.stubs],
  };

  addActivity('gift_in', `发起「${cleanTitle}」同屏放映`, `主理锁定 ${durationHours} 小时`, 20);
  emit();
  return { ok: true, group, stub };
}

export function completeScreeningCampaign(): {
  ok: boolean;
  rewardPoints?: number;
  title?: string;
} {
  if (!state.activeScreening) return { ok: false };
  const active = state.activeScreening;
  addActivity(
    'gift_in',
    `完成「${active.title}」同屏放映`,
    `锁屏 ${active.durationHours} 小时达成`,
    active.rewardPoints,
  );
  state = {
    ...state,
    activeScreening: null,
  };
  emit();
  return { ok: true, rewardPoints: active.rewardPoints, title: active.title };
}

export function leaveScreening(groupId?: string): void {
  const targetId = groupId ?? state.activeScreening?.id;
  if (!targetId) return;
  const shouldClearLock = state.activeScreening?.id === targetId;
  if (!state.joinedGroupIds.includes(targetId) && !shouldClearLock) return;
  state = {
    ...state,
    joinedGroupIds: state.joinedGroupIds.filter((id) => id !== targetId),
    activeScreening: shouldClearLock ? null : state.activeScreening,
  };
  emit();
}

export function pairNewFriend(): FriendSeed {
  const unused = RANDOM_NEW_FRIENDS.filter(
    (c) => !state.friends.some((f) => f.nickname === c.nickname),
  );
  const pick = unused[0] ?? RANDOM_NEW_FRIENDS[state.friends.length % RANDOM_NEW_FRIENDS.length];
  const suffix = String(Math.floor(1000 + Math.random() * 8999));
  const friendHandle = `${pick.nickname}#${suffix}`;
  const defaultCard = pickCinemaCardForSeed(friendHandle);
  const friend: FriendSeed = {
    id: `fr-${Date.now()}`,
    handle: friendHandle,
    nickname: pick.nickname,
    avatarUrl: pick.avatarUrl,
    pairedAt: '刚刚 碰一碰',
    metAt: pick.metAt,
    sharedLove: pick.sharedLove,
    cinemaMetAt: '刚才散场面对面碰一碰',
    cinemaSharedLove: '独立电影 · 35mm 胶片',
    cinemaMoodLine: '刚刚碰一碰相遇',
    cinemaDisplayCard: defaultCard,
    displayCard: defaultCard,
  };
  state = {
    ...state,
    friends: [friend, ...state.friends],
    directMessages: {
      ...state.directMessages,
      [friend.id]: state.directMessages[friend.id] ?? [],
    },
  };
  emit();
  return friend;
}

export function acceptDirectInvite(messageId: string, friendId: string) {
  const already = state.acceptedInviteIds.includes(messageId);
  const nextUnread = state.unreadFriendIds.filter((id) => id !== friendId);
  if (already && nextUnread.length === state.unreadFriendIds.length) return;
  state = {
    ...state,
    acceptedInviteIds: already
      ? state.acceptedInviteIds
      : [...state.acceptedInviteIds, messageId],
    unreadFriendIds: nextUnread,
  };
  emit();
}

export function sendCardToFriend(friendId: string, card: EditorialCardSpec, note: string) {
  const friend = state.friends.find((f) => f.id === friendId);
  if (!friend) return;
  const trimmedNote = note.trim();
  const dm: DirectMessage = {
    id: `dm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    friendId,
    sender: 'me',
    kind: 'frame',
    card,
    text: trimmedNote || undefined,
    sentAt: new Date().toISOString(),
    status: 'delivered',
  };
  const prevThread = state.directMessages[friendId] ?? [];
  state = {
    ...state,
    directMessages: {
      ...state.directMessages,
      [friendId]: [...prevThread, dm],
    },
    unreadFriendIds: state.unreadFriendIds.filter((id) => id !== friendId),
  };
  addActivity('gift_in', `送给「${friend.nickname}」一页画面`, trimmedNote || card.headline, 10);
  emit();
}

function deterministicHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function normalizeHandleInput(raw: string): { handle: string; nickname: string } {
  const cleaned = raw.trim();
  if (!cleaned) return { handle: '', nickname: '' };
  if (cleaned.includes('#')) {
    const [prefix, suffix = ''] = cleaned.split('#');
    const cleanPrefix = prefix.trim() || '星坞影友';
    const digits = suffix.replace(/\D/g, '').slice(0, 4);
    const finalTag =
      digits.length === 4
        ? digits
        : String(2046 + (deterministicHash(cleanPrefix) % 7900));
    return { handle: `${cleanPrefix}#${finalTag}`, nickname: cleanPrefix };
  }
  const tag = String(2046 + (deterministicHash(cleaned) % 7900));
  return { handle: `${cleaned}#${tag}`, nickname: cleaned };
}

function pickAvatarForSeed(seed: string): string {
  const idx = (deterministicHash(seed) % 6) + 1;
  return `${import.meta.env.BASE_URL}editorial/fan_portrait_${idx}.jpg`;
}

function pickCinemaCardForSeed(seed: string): EditorialCardSpec | undefined {
  const pool = SEED_FRIENDS.map((f) => f.cinemaDisplayCard).filter(
    (c): c is EditorialCardSpec => Boolean(c),
  );
  if (pool.length === 0) return undefined;
  return pool[deterministicHash(seed) % pool.length];
}

export function markFriendRead(friendId: string) {
  if (!state.unreadFriendIds.includes(friendId)) return;
  state = {
    ...state,
    unreadFriendIds: state.unreadFriendIds.filter((id) => id !== friendId),
  };
  emit();
}

export function setFriendRemark(friendId: string, remark: string) {
  const trimmed = remark.trim();
  const nextRemarks = { ...state.friendRemarks };
  if (!trimmed) {
    delete nextRemarks[friendId];
  } else {
    nextRemarks[friendId] = trimmed;
  }
  state = {
    ...state,
    friendRemarks: nextRemarks,
  };
  emit();
}

export function sendDirectMessage(
  friendId: string,
  payload: {
    kind: 'text' | 'frame' | 'invite';
    text?: string;
    card?: EditorialCardSpec;
    inviteTime?: string;
  },
): DirectMessage | null {
  const friend = state.friends.find((f) => f.id === friendId);
  if (!friend) return null;
  const trimmedText = payload.text?.trim();
  if (payload.kind === 'text' && !trimmedText) return null;

  const dm: DirectMessage = {
    id: `dm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    friendId,
    sender: 'me',
    kind: payload.kind,
    text: trimmedText || undefined,
    card: payload.card,
    inviteTime: payload.inviteTime,
    sentAt: new Date().toISOString(),
    status: 'delivered',
  };
  const prevThread = state.directMessages[friendId] ?? [];
  state = {
    ...state,
    directMessages: {
      ...state.directMessages,
      [friendId]: [...prevThread, dm],
    },
    unreadFriendIds: state.unreadFriendIds.filter((id) => id !== friendId),
  };
  if (payload.kind === 'frame' && payload.card) {
    addActivity(
      'gift_in',
      `送给「${friend.nickname}」一页画面`,
      trimmedText || payload.card.headline,
      10,
    );
  }
  emit();
  return dm;
}

export function receiveFriendReply(friendId: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const prevThread = state.directMessages[friendId] ?? [];
  const markedOpened = prevThread.map((m) =>
    m.sender === 'me' ? { ...m, status: 'opened' as const } : m,
  );
  const reply: DirectMessage = {
    id: `dm-reply-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    friendId,
    sender: 'friend',
    kind: 'text',
    text: trimmed,
    sentAt: new Date().toISOString(),
  };
  state = {
    ...state,
    directMessages: {
      ...state.directMessages,
      [friendId]: [...markedOpened, reply],
    },
  };
  emit();
}

export function addFriendByHandle(params: {
  handle: string;
  remark?: string;
  metAt?: string;
  sharedLove?: string;
}): {
  ok: boolean;
  friend?: FriendSeed;
  alreadyExists?: boolean;
  reason?: string;
} {
  const { handle, nickname } = normalizeHandleInput(params.handle);
  if (!handle || nickname.length < 1) {
    return { ok: false, reason: '请输入有效的星坞 ID 或昵称' };
  }
  if (handle === state.myHandle || nickname === state.myHandle.split('#')[0]) {
    return { ok: false, reason: '不能添加自己为同频好友' };
  }

  const existing = state.friends.find(
    (f) => f.handle === handle || f.nickname === nickname,
  );
  if (existing) {
    if (params.remark?.trim()) {
      setFriendRemark(existing.id, params.remark);
    }
    return { ok: true, friend: existing, alreadyExists: true };
  }

  const newFriend: FriendSeed = {
    id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    handle,
    nickname,
    avatarUrl: pickAvatarForSeed(handle),
    pairedAt: '刚刚通过 ID 相遇',
    metAt: params.metAt ?? '通过星坞 ID 相遇',
    sharedLove: params.sharedLove ?? '独立电影 · 35mm 胶片',
    cinemaMetAt: params.metAt ?? '通过星坞 ID 相遇',
    cinemaSharedLove: params.sharedLove ?? '独立电影 · 35mm 胶片',
    cinemaMoodLine: '刚加上同频好友',
    cinemaDisplayCard: pickCinemaCardForSeed(handle),
    displayCard: pickCinemaCardForSeed(handle),
  };

  const nextRemarks = { ...state.friendRemarks };
  if (params.remark?.trim()) {
    nextRemarks[newFriend.id] = params.remark.trim();
  }

  state = {
    ...state,
    friends: [newFriend, ...state.friends],
    directMessages: {
      ...state.directMessages,
      [newFriend.id]: state.directMessages[newFriend.id] ?? [],
    },
    friendRemarks: nextRemarks,
  };
  emit();
  return { ok: true, friend: newFriend };
}

export function ensureFriendForPerson(params: {
  nickname: string;
  avatarUrl?: string;
  metAt: string;
  sharedLove: string;
  starterCard?: EditorialCardSpec;
  starterMessage?: string;
}): FriendSeed {
  const cleanName = params.nickname.trim() || '同频影友';
  let friend = state.friends.find((f) => f.nickname === cleanName);

  if (!friend) {
    const tag = String(2046 + (deterministicHash(cleanName) % 7900));
    friend = {
      id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      handle: `${cleanName}#${tag}`,
      nickname: cleanName,
      avatarUrl: params.avatarUrl || pickAvatarForSeed(cleanName),
      pairedAt: '刚刚结识',
      metAt: params.metAt,
      sharedLove: params.sharedLove,
      cinemaMetAt: params.metAt,
      cinemaSharedLove: params.sharedLove,
      cinemaMoodLine: params.metAt,
      cinemaDisplayCard: params.starterCard ?? pickCinemaCardForSeed(cleanName),
      displayCard: params.starterCard ?? pickCinemaCardForSeed(cleanName),
    };
    state = {
      ...state,
      friends: [friend, ...state.friends],
    };
  }

  const existingThread = state.directMessages[friend.id] ?? [];
  if (
    existingThread.length === 0 &&
    (params.starterCard || params.starterMessage)
  ) {
    const starter: DirectMessage = {
      id: `dm-seed-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      friendId: friend.id,
      sender: 'friend',
      kind: params.starterCard ? 'frame' : 'text',
      card: params.starterCard,
      text: params.starterMessage,
      sentAt: new Date().toISOString(),
    };
    state = {
      ...state,
      directMessages: {
        ...state.directMessages,
        [friend.id]: [starter],
      },
    };
  } else if (!state.directMessages[friend.id]) {
    state = {
      ...state,
      directMessages: {
        ...state.directMessages,
        [friend.id]: [],
      },
    };
  }

  emit();
  return friend;
}

export function postClubNote(
  groupId: string,
  message: string,
): ClubNoteEntry | null {
  const trimmed = message.trim();
  if (!trimmed) return null;
  const author = state.myHandle.split('#')[0] || '我';
  const entry: ClubNoteEntry = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    author,
    time: '刚刚',
    message: trimmed,
    isMe: true,
  };
  const existing = state.clubNotes[groupId] ?? [];
  state = {
    ...state,
    clubNotes: {
      ...state.clubNotes,
      [groupId]: [entry, ...existing],
    },
  };
  emit();
  return entry;
}

export function toggleCardSwapFlag(cardId: string) {
  state = {
    ...state,
    vault: state.vault.map((v) => (v.id === cardId ? { ...v, swappable: !v.swappable } : v)),
  };
  emit();
}

export function executeCardSwap(myCardId: string, marketItemId: string): boolean {
  const myCard = state.vault.find((v) => v.id === myCardId);
  const marketItem = SWAP_MARKET_CARDS.find((m) => m.id === marketItemId);
  if (!myCard || !marketItem) return false;

  const acquired: VaultCard = {
    id: `vault-swap-${Date.now()}`,
    seriesTitle: `互换所得 · ${marketItem.card.subject}`,
    creatorLabel: `来自 ${marketItem.ownerNickname}`,
    rarity: marketItem.rarity,
    serial: marketItem.serial,
    sealed: false,
    acquiredAt: '刚刚互换',
    card: marketItem.card,
  };
  state = {
    ...state,
    vault: [acquired, ...state.vault.filter((v) => v.id !== myCardId)],
    swappedMarketIds: [...state.swappedMarketIds, marketItemId],
  };
  emit();
  return true;
}

export function unsealVaultCard(cardId: string): VaultCard | null {
  const target = state.vault.find((v) => v.id === cardId);
  if (!target) return null;

  const pool: CardRarity[] = ['common', 'rare', 'gold', 'secret'];
  const nextRarity =
    target.rarity || pool[Math.floor(Math.random() * pool.length)];
  const nextSerial =
    target.serial || `No. ${String(Math.floor(1 + Math.random() * 99)).padStart(3, '0')} / 100`;

  const updated: VaultCard = {
    ...target,
    sealed: false,
    rarity: nextRarity,
    serial: nextSerial,
    acquiredAt: '刚刚显影',
    card: {
      ...target.card,
      serial: nextSerial,
    },
  };
  const now = Date.now();
  const canUpdateDisplay = state.activeScreening === null;
  state = {
    ...state,
    vault: state.vault.map((v) => (v.id === cardId ? updated : v)),
    ...(canUpdateDisplay
      ? {
          currentDisplay: updated.card,
          currentDisplaySource: {
            kind: 'vault' as const,
            title: `${updated.seriesTitle} · ${nextSerial}`,
            curator: updated.creatorLabel,
            story:
              updated.card.editorialNote ||
              updated.card.subline ||
              '私人片库揭幕的限量编号画幅。',
            updatedAt: now,
            venueOrMeta: '私人典藏',
          },
          lastLitTimestamp: now,
        }
      : {}),
  };
  emit();
  return updated;
}

export function buyGoodie(
  item: GoodieItem,
  selectedCard?: EditorialCardSpec,
): { ok: boolean; reason?: string; newVaultCard?: VaultCard } {
  if (state.balance < item.pricePoints) {
    return { ok: false, reason: `星点不足，还差 ${item.pricePoints - state.balance} 星点` };
  }

  let newVaultCard: VaultCard | undefined;

  if (item.actionType === 'unlock_slot') {
    state = { ...state, maxAgentSlots: state.maxAgentSlots + 1 };
    addActivity('gift_out', item.title, '星灵席位永久扩容', item.pricePoints);
  } else if (item.actionType === 'unlock_styles') {
    state = { ...state, unlockedAllStyles: true };
    addActivity('gift_out', item.title, '解锁六大排版大师包', item.pricePoints);
  } else if (item.actionType === 'unlock_schedule') {
    addActivity('gift_out', item.title, '30 天清晨自动送达生效', item.pricePoints);
  } else if (item.actionType === 'blind_box') {
    const roll = Math.random();
    const rarity: CardRarity =
      roll < 0.08 ? 'secret' : roll < 0.28 ? 'gold' : roll < 0.65 ? 'rare' : 'common';
    const serialNum = String(Math.floor(1 + Math.random() * 98)).padStart(3, '0');
    const serial = `No. ${serialNum} / 100`;
    const stampLabel =
      rarity === 'secret' ? '亲签隐藏' : rarity === 'gold' ? '鎏金珍藏' : rarity === 'rare' ? '稀有款' : '典藏款';
    newVaultCard = {
      id: `vault-box-${Date.now()}`,
      seriesTitle: item.seriesTitle || item.title,
      creatorLabel: '星坞好物馆',
      rarity,
      serial,
      sealed: true,
      acquiredAt: '待显影盲盒',
      card: {
        ...(item.sampleCard ?? getUniverseProfile('cinema').flagshipCard),
        id: `box-card-${Date.now()}`,
        serial,
        stamp: stampLabel,
      },
    };
    state = {
      ...state,
      vault: [newVaultCard, ...state.vault],
    };
    addActivity('gift_out', `请回「${item.title}」`, '待点亮显影', item.pricePoints);
  } else if (item.actionType === 'physical_print') {
    const chosen = selectedCard ?? state.currentDisplay;
    const order: PhysicalOrderRecord = {
      id: `ord-${Date.now()}`,
      productTitle: item.title,
      cardHeadline: chosen.headline,
      createdAt: '刚刚提交',
      status: '排期印制中 · 约 3 日寄出',
    };
    state = {
      ...state,
      physicalOrders: [order, ...state.physicalOrders],
    };
    addActivity('gift_out', `${item.title} · ${chosen.headline}`, '实体好物印制中', item.pricePoints);
  }

  emit();
  return { ok: true, newVaultCard };
}

export function resetXingwuStore() {
  state = createDefaultState();
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn());
}
