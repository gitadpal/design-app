import { useSyncExternalStore } from 'react';
import { CIRCLE_ME } from '../../data/circleData';

// 支持中文/英文/数字/下划线/连字符 + 4位数字编号，例如 星河小筑#4821
export const HANDLE_RE = /^[\u4e00-\u9fa5a-z0-9_-]{2,16}#\d{4}$/i;

let handle: string = CIRCLE_ME.handle;
const known = new Set<string>([CIRCLE_ME.handle]);
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((l) => l());
}

export function setMyHandle(next: string): void {
  const trimmed = next.trim();
  if (!trimmed || trimmed === handle) return;
  handle = trimmed;
  known.add(trimmed);
  emit();
}

export function getMyHandle(): string {
  return handle;
}

export function isMyHandle(candidate: string): boolean {
  return known.has(candidate);
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useMyHandle(): string {
  return useSyncExternalStore(subscribe, getMyHandle, getMyHandle);
}
