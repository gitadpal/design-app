import type { QueueItem } from '../../data/circleData';
import {
  getGift,
  getSubPost,
  getSubscription,
  getFriend,
} from '../../data/circleData';

export interface ResolvedQueueItem {
  key: string;
  source: QueueItem['source'];
  previewUrl: string;
  headline: string;
  subheadline?: string;
  attribution: string;
  senderHandle?: string;
  timeLabel: string;
  note?: string;
  refId: string;
  arrivedAt: string;
}

const ago = (iso: string): string => {
  const t = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - t);
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m}分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}小时前`;
  const d = Math.floor(h / 24);
  return `${d}天前`;
};

export function resolveQueueItem(
  q: QueueItem,
  remarks?: Record<string, string>,
): ResolvedQueueItem | null {
  if (q.source === 'gift') {
    const g = getGift(q.refId);
    if (!g) return null;
    const displayName = remarks?.[g.fromHandle] ?? g.fromHandle.split('#')[0];
    return {
      key: q.key,
      source: 'gift',
      previewUrl: g.previewUrl,
      headline: `🎁 来自 ${displayName}`,
      subheadline: `#${g.fromHandle.split('#')[1]}`,
      attribution: displayName,
      senderHandle: g.fromHandle,
      timeLabel: ago(g.sentAt),
      note: g.note,
      refId: q.refId,
      arrivedAt: q.arrivedAt,
    };
  }
  if (q.source === 'sub') {
    const p = getSubPost(q.refId);
    if (!p) return null;
    const sub = getSubscription(p.creatorHandle);
    const handle = p.creatorHandle.split('#')[0];
    return {
      key: q.key,
      source: 'sub',
      previewUrl: p.previewUrl,
      headline: `✦ 来自 ${handle}`,
      subheadline: p.title ?? sub?.tagline,
      attribution: handle,
      senderHandle: p.creatorHandle,
      timeLabel: ago(p.publishedAt),
      refId: q.refId,
      arrivedAt: q.arrivedAt,
    };
  }
  return null;
}

export const RIBBON_ICONS: Record<QueueItem['source'], string> = {
  gift: '🎁',
  sub: '✦',
};

export function initialsFromHandle(handle: string): string {
  const prefix = handle.split('#')[0];
  return prefix.slice(0, 2) || '?';
}

export { getFriend };
