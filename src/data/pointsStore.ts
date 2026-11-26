import { useSyncExternalStore } from 'react';

export interface PointsActivity {
  id: string;
  type: 'earn' | 'spend';
  title: string;
  subtitle: string;
  amount: number;
  timestamp: string;
}

export interface PointsState {
  balance: number;
  totalEarned: number;
  todayEarned: number;
  checkedInToday: boolean;
  streakDays: number;
  activities: PointsActivity[];
}

export interface CampaignHistoryItem {
  id: string | number;
  campaignTitle: string;
  duration: number;
  reward: number;
  completedAt: string;
  orderCode: string;
  image: string;
}

const POINTS_STORAGE_KEY = 'xingwu.points.v1';
const HISTORY_STORAGE_KEY = 'xingwu.campaignHistory.v1';

const INITIAL_ACTIVITIES: PointsActivity[] = [
  {
    id: 'act-1',
    type: 'earn',
    title: 'DailyMart 每日便利 · 元气早餐组合',
    subtitle: '品牌投屏完成',
    amount: 30,
    timestamp: '2小时前',
  },
  {
    id: 'act-2',
    type: 'earn',
    title: '每日签到奖励',
    subtitle: '连续签到第 4 天',
    amount: 15,
    timestamp: '昨天',
  },
  {
    id: 'act-3',
    type: 'spend',
    title: '制作藏品 · 九尾雪狐',
    subtitle: '藏品创作消耗',
    amount: 200,
    timestamp: '1天前',
  },
  {
    id: 'act-4',
    type: 'earn',
    title: 'AeroRift V1 · 第一视角电影感飞行',
    subtitle: '品牌投屏完成',
    amount: 50,
    timestamp: '2天前',
  },
  {
    id: 'act-5',
    type: 'spend',
    title: '订阅 · 星光日签',
    subtitle: '30天私域订阅',
    amount: 300,
    timestamp: '3天前',
  },
  {
    id: 'act-6',
    type: 'earn',
    title: 'StridePro 迈步运动 · 夜跑城市竞速',
    subtitle: '品牌投屏完成',
    amount: 45,
    timestamp: '4天前',
  },
  {
    id: 'act-7',
    type: 'earn',
    title: '每日任务奖励',
    subtitle: '完成粉丝互动任务',
    amount: 20,
    timestamp: '5天前',
  },
  {
    id: 'act-8',
    type: 'earn',
    title: 'Urban Roast 都市烘焙 · 冷萃即饮，驱动节奏',
    subtitle: '品牌投屏完成',
    amount: 35,
    timestamp: '6天前',
  },
];

const INITIAL_CAMPAIGN_HISTORY: CampaignHistoryItem[] = [
  {
    id: 'hist-1',
    campaignTitle: 'DailyMart 每日便利 · 元气早餐组合',
    duration: 3,
    reward: 30,
    completedAt: '2小时前',
    orderCode: 'REC-20261125-01',
    image: '/poster/startbright.jpg',
  },
  {
    id: 'hist-2',
    campaignTitle: 'AeroRift V1 · 第一视角电影感飞行',
    duration: 5,
    reward: 50,
    completedAt: '2天前',
    orderCode: 'REC-20261123-08',
    image: '/poster/flyfirstperson.jpg',
  },
  {
    id: 'hist-3',
    campaignTitle: 'StridePro 迈步运动 · 夜跑城市竞速',
    duration: 5,
    reward: 45,
    completedAt: '4天前',
    orderCode: 'REC-20261121-04',
    image: '/poster/runthenight.jpg',
  },
  {
    id: 'hist-4',
    campaignTitle: 'Urban Roast 都市烘焙 · 冷萃即饮，驱动节奏',
    duration: 3,
    reward: 35,
    completedAt: '6天前',
    orderCode: 'REC-20261119-02',
    image: '/poster/coldbrewmoves.jpg',
  },
];

function createDefaultPointsState(): PointsState {
  return {
    balance: 1247,
    totalEarned: 3680,
    todayEarned: 30,
    checkedInToday: false,
    streakDays: 4,
    activities: INITIAL_ACTIVITIES.map((a) => ({ ...a })),
  };
}

function loadPointsState(): PointsState {
  try {
    if (typeof window === 'undefined') return createDefaultPointsState();
    const raw = window.localStorage.getItem(POINTS_STORAGE_KEY);
    if (!raw) return createDefaultPointsState();
    const parsed = JSON.parse(raw) as Partial<PointsState>;
    if (typeof parsed.balance !== 'number' || !Array.isArray(parsed.activities)) {
      return createDefaultPointsState();
    }
    return {
      balance: parsed.balance,
      totalEarned: typeof parsed.totalEarned === 'number' ? parsed.totalEarned : 3680,
      todayEarned: typeof parsed.todayEarned === 'number' ? parsed.todayEarned : 30,
      checkedInToday: Boolean(parsed.checkedInToday),
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 4,
      activities: parsed.activities,
    };
  } catch {
    return createDefaultPointsState();
  }
}

function loadCampaignHistory(): CampaignHistoryItem[] {
  try {
    if (typeof window === 'undefined') return [...INITIAL_CAMPAIGN_HISTORY];
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [...INITIAL_CAMPAIGN_HISTORY];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_CAMPAIGN_HISTORY];
  } catch {
    return [...INITIAL_CAMPAIGN_HISTORY];
  }
}

function persistPoints(next: PointsState): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(POINTS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
}

function persistHistory(next: CampaignHistoryItem[]): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
}

let state: PointsState = loadPointsState();
let historyState: CampaignHistoryItem[] = loadCampaignHistory();

const listeners = new Set<() => void>();
const historyListeners = new Set<() => void>();

function emit(): void {
  persistPoints(state);
  listeners.forEach((l) => l());
}

function emitHistory(): void {
  persistHistory(historyState);
  historyListeners.forEach((l) => l());
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function subscribeHistory(fn: () => void): () => void {
  historyListeners.add(fn);
  return () => {
    historyListeners.delete(fn);
  };
}

function getSnapshot(): PointsState {
  return state;
}

function getHistorySnapshot(): CampaignHistoryItem[] {
  return historyState;
}

export function earnPoints(amount: number, title: string, subtitle: string): void {
  if (amount <= 0) return;
  const entry: PointsActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'earn',
    title,
    subtitle,
    amount,
    timestamp: '刚刚',
  };
  state = {
    ...state,
    balance: state.balance + amount,
    totalEarned: state.totalEarned + amount,
    todayEarned: state.todayEarned + amount,
    activities: [entry, ...state.activities],
  };
  emit();
}

export function spendPoints(amount: number, title: string, subtitle: string): boolean {
  if (amount <= 0) return true;
  if (state.balance < amount) return false;
  const entry: PointsActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'spend',
    title,
    subtitle,
    amount,
    timestamp: '刚刚',
  };
  state = {
    ...state,
    balance: state.balance - amount,
    activities: [entry, ...state.activities],
  };
  emit();
  return true;
}

export function claimDailyCheckIn(): number | null {
  if (state.checkedInToday) return null;
  const reward = 15;
  const nextStreak = state.streakDays + 1;
  const entry: PointsActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'earn',
    title: '每日签到奖励',
    subtitle: `连续签到第 ${nextStreak} 天`,
    amount: reward,
    timestamp: '刚刚',
  };
  state = {
    ...state,
    balance: state.balance + reward,
    totalEarned: state.totalEarned + reward,
    todayEarned: state.todayEarned + reward,
    checkedInToday: true,
    streakDays: nextStreak,
    activities: [entry, ...state.activities],
  };
  emit();
  return reward;
}

export function recordCampaignCompletion(item: Omit<CampaignHistoryItem, 'id' | 'orderCode' | 'completedAt'>): void {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const seq = String(Math.floor(Math.random() * 90) + 10);
  const entry: CampaignHistoryItem = {
    ...item,
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    completedAt: '刚刚',
    orderCode: `REC-${y}${m}${d}-${seq}`,
  };
  historyState = [entry, ...historyState];
  emitHistory();
}

export function resetPointsStore(): void {
  state = createDefaultPointsState();
  historyState = [...INITIAL_CAMPAIGN_HISTORY];
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(POINTS_STORAGE_KEY);
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  listeners.forEach((l) => l());
  historyListeners.forEach((l) => l());
}

export function usePoints(): PointsState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useCampaignHistory(): CampaignHistoryItem[] {
  return useSyncExternalStore(subscribeHistory, getHistorySnapshot, getHistorySnapshot);
}
