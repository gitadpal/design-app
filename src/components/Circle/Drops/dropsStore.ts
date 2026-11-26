import { useSyncExternalStore } from 'react';
import { SEED_DROPS, type Drop } from '../../../data/dropsData';

export type DropPlan = 'payg' | 'premium';
export const TRIES_BY_PLAN: Record<DropPlan, number> = { payg: 3, premium: 5 };
export const CREATION_PRICE_POINTS = 200;

let drops: Drop[] = SEED_DROPS.map((d) => ({ ...d }));
let plan: DropPlan = 'payg';
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((l) => l());
}
function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function getDrops(): Drop[] {
  return drops;
}
function getPlan(): DropPlan {
  return plan;
}

export function addDrop(drop: Drop): void {
  drops = [drop, ...drops];
  emit();
}

export function revealDrop(id: string): void {
  drops = drops.map((d) => (d.id === id ? { ...d, sealed: false } : d));
  emit();
}

export function giftDrop(id: string): void {
  drops = drops.filter((d) => d.id !== id);
  emit();
}

export function setPlan(next: DropPlan): void {
  plan = next;
  emit();
}

export function useDrops(): Drop[] {
  return useSyncExternalStore(subscribe, getDrops, getDrops);
}
export function useDrop(id: string | null): Drop | undefined {
  const all = useSyncExternalStore(subscribe, getDrops, getDrops);
  return id ? all.find((d) => d.id === id) : undefined;
}
export function usePlan(): DropPlan {
  return useSyncExternalStore(subscribe, getPlan, getPlan);
}
