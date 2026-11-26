export type Rarity = 'common' | 'rare' | 'holo' | 'gold' | 'secret';

export const RARITY_ORDER: Record<Rarity, number> = {
  secret: 0,
  gold: 1,
  holo: 2,
  rare: 3,
  common: 4,
};

export const RARITY_ODDS: Record<Rarity, number> = {
  common: 0.58,
  rare: 0.27,
  holo: 0.1,
  gold: 0.04,
  secret: 0.01,
};

export const SECRET_EDITION = 50;

export interface RarityMeta {
  key: Rarity;
  label: string;
  chance: string;
  accent: string;
  onAccent: string;
}

export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: { key: 'common', label: '普通', chance: '58%', accent: '#9ca3af', onAccent: '#1A1A1A' },
  rare:   { key: 'rare',   label: '稀有', chance: '27%', accent: '#7dd3fc', onAccent: '#0A1620' },
  holo:   { key: 'holo',   label: '炫彩', chance: '10%', accent: '#c4b5fd', onAccent: '#160A20' },
  gold:   { key: 'gold',   label: '鎏金', chance: '4%',  accent: '#fbbf24', onAccent: '#1A1200' },
  secret: { key: 'secret', label: '隐藏', chance: '1%',  accent: '#00FFC2', onAccent: '#001A14' },
};

export const RARITIES_BY_RARITY: Rarity[] = (Object.keys(RARITY_META) as Rarity[]).sort(
  (a, b) => RARITY_ORDER[a] - RARITY_ORDER[b],
);

export function rollRarity(): Rarity {
  const r = Math.random();
  let acc = 0;
  const order: Rarity[] = ['common', 'rare', 'holo', 'gold', 'secret'];
  for (const key of order) {
    acc += RARITY_ODDS[key];
    if (r < acc) return key;
  }
  return 'common';
}

export const isSpecialFinish = (r: Rarity): boolean => r === 'holo' || r === 'gold' || r === 'secret';
