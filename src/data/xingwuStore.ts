import { useSyncExternalStore } from 'react';
import type { EditorialCardSpec, EditorialStyle } from '../lib/editorialCanvas';
import {
  AGENT_BLUEPRINTS,
  INITIAL_INBOX,
  INITIAL_STUBS,
  INITIAL_VAULT_CARDS,
  LIVE_RESONANCES,
  RANDOM_NEW_FRIENDS,
  SEED_FRIENDS,
  STAR_COLLABS,
  SWAP_MARKET_CARDS,
  getUniverseProfile,
  type AgentBlueprint,
  type CardRarity,
  type EventStub,
  type FandomCategory,
  type FriendSeed,
  type GoodieItem,
  type InboxArrival,
  type LiveResonance,
  type VaultCard,
} from './seedUniverse';

export interface AgentCompanion {
  id: string;
  blueprintId: string;
  name: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  style: EditorialStyle;
  triggers: string[];
  cadence: 'manual' | 'daily' | 'moment';
  weeklyCost: number;
  shareAsRecipe: boolean;
  nextMomentLabel: string;
  variantIndex: number;
  latestCard: EditorialCardSpec;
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

export interface XingwuState {
  myHandle: string;
  shellPaired: boolean;
  balance: number;
  maxAgentSlots: number;
  unlockedAllStyles: boolean;
  currentDisplay: EditorialCardSpec;
  lastLitTimestamp: number;
  agents: AgentCompanion[];
  inbox: InboxArrival[];
  vault: VaultCard[];
  stubs: EventStub[];
  friends: FriendSeed[];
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

function createInitialAgents(): AgentCompanion[] {
  const bp = AGENT_BLUEPRINTS[0];
  const firstVar = bp.variants[0];
  return [
    {
      id: 'agent-seed-1',
      blueprintId: bp.id,
      name: bp.name,
      subject: bp.defaultSubject,
      category: bp.category,
      style: bp.style,
      triggers: bp.triggers,
      cadence: 'daily',
      weeklyCost: 15,
      shareAsRecipe: false,
      nextMomentLabel: '明早 08:00 自动送达',
      variantIndex: 0,
      latestCard: {
        id: 'agent-seed-card-1',
        style: bp.style,
        subject: bp.defaultSubject,
        ...firstVar,
      },
    },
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

function createDefaultState(): XingwuState {
  return {
    myHandle: '星河小筑#4821',
    shellPaired: false,
    balance: 1280,
    maxAgentSlots: 2,
    unlockedAllStyles: false,
    currentDisplay: getUniverseProfile('music').flagshipCard,
    lastLitTimestamp: 0,
    agents: createInitialAgents(),
    inbox: INITIAL_INBOX.map((i) => ({ ...i })),
    vault: INITIAL_VAULT_CARDS.map((v) => ({ ...v })),
    stubs: INITIAL_STUBS.map((s) => ({ ...s })),
    friends: SEED_FRIENDS.map((f) => ({ ...f })),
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

function loadState(): XingwuState {
  try {
    if (typeof window === 'undefined') return createDefaultState();
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<XingwuState>;
    const base = createDefaultState();
    return {
      ...base,
      ...parsed,
      agents: Array.isArray(parsed.agents) ? parsed.agents : base.agents,
      inbox: Array.isArray(parsed.inbox) ? parsed.inbox : base.inbox,
      vault: Array.isArray(parsed.vault) ? parsed.vault : base.vault,
      stubs: Array.isArray(parsed.stubs) ? parsed.stubs : base.stubs,
      friends: Array.isArray(parsed.friends) ? parsed.friends : base.friends,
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
    agents: [],
    inbox: [],
    vault: [],
    stubs: [],
    friends: [],
    subscribedChannelIds: [],
    joinedGroupIds: [],
    joinedCollabIds: [],
    joinedResonanceIds: [],
    physicalOrders: [],
    activities: [],
  } satisfies XingwuState;
}

export function setCurrentDisplay(card: EditorialCardSpec) {
  state = {
    ...state,
    currentDisplay: card,
    lastLitTimestamp: Date.now(),
  };
  emit();
}

export function setShellPaired(paired: boolean) {
  state = { ...state, shellPaired: paired };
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

export function adoptAgent(
  blueprint: AgentBlueprint,
  customSubject?: string,
  customImageUrl?: string,
): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  if (state.agents.length >= state.maxAgentSlots) {
    return {
      ok: false,
      reason: `当前星灵席位已满（${state.agents.length}/${state.maxAgentSlots}），可在「我的 → 好物馆」扩容席位`,
    };
  }
  const subject = customSubject?.trim() || blueprint.defaultSubject;
  const v = blueprint.variants[0];
  const card: EditorialCardSpec = {
    id: `ag-card-${Date.now()}`,
    style: blueprint.style,
    subject,
    headline: v.headline,
    subline: v.subline,
    metaLeft: v.metaLeft,
    metaRight: v.metaRight,
    imageUrl: customImageUrl || v.imageUrl,
    accent: v.accent,
    stamp: v.stamp,
  };
  const agent: AgentCompanion = {
    id: `agent-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    blueprintId: blueprint.id,
    name: customSubject?.trim() ? `${customSubject.trim()} · ${blueprint.name}` : blueprint.name,
    subject,
    category: blueprint.category,
    style: blueprint.style,
    triggers: blueprint.triggers,
    cadence: 'daily',
    weeklyCost: 15,
    shareAsRecipe: false,
    nextMomentLabel: blueprint.cadenceLabel,
    variantIndex: 0,
    latestCard: card,
  };
  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  addInboxCard({
    sourceLabel: `${agent.name} · 刚领养的星灵`,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: '第一页已备好，随时可以点亮。',
    card,
  });
  emit();
  return { ok: true, agent };
}

export function createCustomAgent(params: {
  name: string;
  subject: string;
  category: Exclude<FandomCategory, 'all'>;
  style: EditorialStyle;
  triggers: string[];
  cadence: 'manual' | 'daily' | 'moment';
  shareAsRecipe: boolean;
  imageUrl: string;
  headline: string;
  subline: string;
}): { ok: boolean; reason?: string; agent?: AgentCompanion } {
  if (state.agents.length >= state.maxAgentSlots) {
    return {
      ok: false,
      reason: `当前星灵席位已满（${state.agents.length}/${state.maxAgentSlots}），可在「我的 → 好物馆」扩容`,
    };
  }
  const weeklyCost = params.cadence === 'manual' ? 0 : params.cadence === 'daily' ? 15 : 30;
  if (weeklyCost > 0 && state.balance < weeklyCost) {
    return { ok: false, reason: '星点不足，可先选择免费手动版或在星场参与联名企划' };
  }
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  const card: EditorialCardSpec = {
    id: `custom-ag-${Date.now()}`,
    style: params.style,
    subject: params.subject,
    headline: params.headline || `${params.subject} · 今日陪伴页`,
    subline: params.subline || '把每天喜欢的那束星光，按喜欢的方式安放身边。',
    metaLeft: dateStr,
    metaRight: params.triggers[0] || '星灵手作',
    imageUrl: params.imageUrl,
    accent: '#D4883A',
    stamp: params.shareAsRecipe ? '可同款星灵' : '专属星灵',
  };
  const agent: AgentCompanion = {
    id: `agent-${Date.now()}`,
    blueprintId: 'custom',
    name: params.name || `${params.subject}星灵`,
    subject: params.subject,
    category: params.category,
    style: params.style,
    triggers: params.triggers,
    cadence: params.cadence,
    weeklyCost,
    shareAsRecipe: params.shareAsRecipe,
    nextMomentLabel:
      params.cadence === 'manual'
        ? '随心手动生成'
        : params.cadence === 'daily'
          ? '每日 08:00 自动送达'
          : '重大时刻即时触发',
    variantIndex: 0,
    latestCard: card,
  };
  state = {
    ...state,
    agents: [agent, ...state.agents],
  };
  if (weeklyCost > 0) {
    addActivity('gift_out', `启用「${agent.name}」自动陪伴`, '星灵定时算力', weeklyCost);
  }
  if (params.shareAsRecipe) {
    addActivity('gift_in', `公开星灵配方「${agent.name}」`, '分享美学排版回礼', 20);
  }
  addInboxCard({
    sourceLabel: `${agent.name} · 专属定制`,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
    note: '已为你编排第一页纸墨画面。',
    card,
  });
  emit();
  return { ok: true, agent };
}

export function regenerateAgentCard(agentId: string): EditorialCardSpec | null {
  const target = state.agents.find((a) => a.id === agentId);
  if (!target) return null;
  const bp = AGENT_BLUEPRINTS.find((b) => b.id === target.blueprintId);
  const nextIndex = target.variantIndex + 1;

  let nextCard: EditorialCardSpec;
  if (bp && bp.variants.length > 0) {
    const v = bp.variants[nextIndex % bp.variants.length];
    nextCard = {
      id: `regen-${agentId}-${Date.now()}`,
      style: target.style,
      subject: target.subject,
      headline: v.headline,
      subline: v.subline,
      metaLeft: v.metaLeft,
      metaRight: v.metaRight,
      imageUrl: v.imageUrl,
      accent: v.accent,
      stamp: v.stamp,
    };
  } else {
    const altQuotes = [
      '把今天的心情折成一张纸墨明信片，静静停留在掌心。',
      '微光并不喧哗，只是每天准时在你需要的时候亮起。',
      '风从远方吹来时，记得抬头看看属于你的那一颗星。',
    ];
    nextCard = {
      ...target.latestCard,
      id: `regen-${agentId}-${Date.now()}`,
      subline: altQuotes[nextIndex % altQuotes.length],
      metaRight: `第 ${nextIndex + 1} 版显影`,
    };
  }

  state = {
    ...state,
    agents: state.agents.map((a) =>
      a.id === agentId ? { ...a, variantIndex: nextIndex, latestCard: nextCard } : a,
    ),
  };
  addInboxCard({
    sourceLabel: `${target.name} · 新一页已送达`,
    sourceKind: 'agent',
    arrivedAt: '刚刚',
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

export function joinCollab(collabId: string, frameIndex = 0) {
  const collab = STAR_COLLABS.find((c) => c.id === collabId);
  if (!collab) return { pointsAdded: 0 };
  const frame = collab.frames[frameIndex] ?? collab.frames[0];
  const alreadyJoined = state.joinedCollabIds.includes(collabId);

  state = {
    ...state,
    currentDisplay: frame,
    lastLitTimestamp: Date.now(),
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
  return { pointsAdded };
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
    state = {
      ...state,
      currentDisplay: targetCard,
      lastLitTimestamp: Date.now(),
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

export function pairNewFriend(): FriendSeed {
  const unused = RANDOM_NEW_FRIENDS.filter(
    (c) => !state.friends.some((f) => f.nickname === c.nickname),
  );
  const pick = unused[0] ?? RANDOM_NEW_FRIENDS[state.friends.length % RANDOM_NEW_FRIENDS.length];
  const suffix = String(Math.floor(1000 + Math.random() * 8999));
  const friend: FriendSeed = {
    id: `fr-${Date.now()}`,
    handle: `${pick.nickname}#${suffix}`,
    nickname: pick.nickname,
    avatarUrl: pick.avatarUrl,
    pairedAt: '刚刚 碰一碰',
    metAt: pick.metAt,
    sharedLove: pick.sharedLove,
  };
  state = {
    ...state,
    friends: [friend, ...state.friends],
  };
  emit();
  return friend;
}

export function sendCardToFriend(friendId: string, card: EditorialCardSpec, note: string) {
  const friend = state.friends.find((f) => f.id === friendId);
  if (!friend) return;
  addActivity('gift_in', `送给「${friend.nickname}」一页画面`, note || card.headline, 10);
  emit();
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
  state = {
    ...state,
    vault: state.vault.map((v) => (v.id === cardId ? updated : v)),
    currentDisplay: updated.card,
    lastLitTimestamp: Date.now(),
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
