import type { Rarity } from '../components/Circle/Drops/rarity';
import { rollRarity, SECRET_EDITION } from '../components/Circle/Drops/rarity';
import { getMyHandle } from '../components/Circle/meHandleStore';

export type DropMode = 'seeded' | 'artist';
export type DropSource = 'created' | 'sealed';

export interface DropSeries {
  id: string;
  title: string;
  tagline: string;
  pool: string[];
}

export interface Drop {
  id: string;
  name: string;
  seriesId: string;
  mode: DropMode;
  source: DropSource;
  imageUrl: string;
  rarity: Rarity;
  serial?: number;
  seed?: string;
  ownerHandle: string;
  createdAt: string;
  sealed: boolean;
  fromCreator?: string;
}

export interface SealedDropOffer {
  id: string;
  creatorHandle: string;
  title: string;
  seriesId: string;
  pricePoints: number;
  keyArt: string;
  blurb: string;
  edition: number;
}

const gallery = (f: string) => `${import.meta.env.BASE_URL}gallery/${f}`;
const avatar = (n: number) =>
  `${import.meta.env.BASE_URL}avatar/avatar_${String(n).padStart(3, '0')}.png`;

export const DROP_SERIES: DropSeries[] = [
  {
    id: 'clay-spirits',
    title: '陶瓷精灵',
    tagline: '手捏瓷偶风形象，每一尊都带着温润釉光。',
    pool: Array.from({ length: 16 }, (_, i) => avatar(i + 1)),
  },
  {
    id: 'tiny-beasts',
    title: '萌兽物语',
    tagline: '林间治愈系小伙伴，陪你度过每天碎片时光。',
    pool: [
      'animal_amber_collie_puppy.png',
      'animal_amber_field_mouse.png',
      'animal_black_dwarf_rabbit.png',
      'animal_brown_bear_cub.png',
      'animal_caramel_hamster_seeds.png',
      'animal_cream_lamb_meadow.png',
      'animal_ginger_netherland_rabbit.png',
      'animal_orange_onsen_capybara.png',
      'animal_orange_retriever_puppy.png',
      'animal_orange_snowy_fox.png',
      'animal_orange_tabby_kitten.png',
      'animal_red_panda_leaf.png',
      'animal_red_piglet_dandelion.png',
      'animal_red_squirrel_acorn.png',
      'animal_white_panda_cub.png',
      'animal_white_snowy_owl.png',
    ].map(gallery),
  },
  {
    id: 'ember-wyrms',
    title: '焰龙幼崽',
    tagline: '带着微光的奇幻幼龙，传说中藏着隐秘火种。',
    pool: [
      'animal_red_baby_dragon.png',
      'animal_red_dragon_hatchling.png',
      'animal_gold_chinese_dragon.png',
      'animal_red_scarlet_ibis.png',
      'animal_red_scarlet_rooster.png',
      'animal_orange_baby_orangutan.png',
    ].map(gallery),
  },
  {
    id: 'festival-folk',
    title: '节庆游人',
    tagline: '花灯映照下的欢喜身影，为手机壳点亮烟火气。',
    pool: [
      'chinese_red_bamboo_girl.png',
      'chinese_red_lion_dance.png',
      'chinese_red_panda_envelope.png',
      'chinese_gold_rooftop_cat.png',
      'chinese_red_courtyard_cat.png',
      'chinese_red_rabbit_mandarins.png',
      'chinese_red_firecracker_family.png',
      'chinese_red_sparkler_siblings.png',
    ].map(gallery),
  },
];

export const getSeries = (id: string): DropSeries =>
  DROP_SERIES.find((s) => s.id === id) ?? DROP_SERIES[0];

const GIVEN_NAMES = [
  '团子', '麻薯', '小橘', '雪球', '阿宝', '糯米', '年糕', '豆沙',
  '栗子', '汤圆', '星星', '阿鹿', '可可', '布丁', '桃桃', '云朵',
];
const EPITHETS = [
  '· 初晓', '· 暖阳', '· 七号', '· 静夜', '· 乘风', '· 炽焰',
  '· 听雪', '· 漫游', '· 拾光', '· 九号', '· 迎春', '· 望月',
];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const generateDropName = (): string => `${pick(GIVEN_NAMES)}${pick(EPITHETS)}`;

let dropSeq = 0;
export const nextDropId = (): string =>
  `drop_${Date.now().toString(36)}_${(dropSeq++).toString(36)}_${Math.floor(Math.random() * 1e4).toString(36)}`;

export function rollDrop(params: {
  seriesId: string;
  mode: DropMode;
  source: DropSource;
  seed?: string;
  sealed?: boolean;
  fromCreator?: string;
}): Drop {
  const series = getSeries(params.seriesId);
  const rarity = rollRarity();
  return {
    id: nextDropId(),
    name: generateDropName(),
    seriesId: series.id,
    mode: params.mode,
    source: params.source,
    imageUrl: pick(series.pool),
    rarity,
    serial: rarity === 'secret' ? 1 + Math.floor(Math.random() * SECRET_EDITION) : undefined,
    seed: params.seed,
    ownerHandle: getMyHandle(),
    createdAt: new Date().toISOString(),
    sealed: params.sealed ?? false,
    fromCreator: params.fromCreator,
  };
}

export const SEALED_OFFERS: SealedDropOffer[] = [
  {
    id: 'box-ember',
    creatorHandle: '炽焰工作室#0440',
    title: '焰龙幼崽 · 限定盲盒',
    seriesId: 'ember-wyrms',
    pricePoints: 400,
    keyArt: gallery('animal_red_dragon_hatchling.png'),
    blurb: '未拆封限定小卡，投屏到手机壳唤醒破壳。含 1% 概率抽取隐藏款。',
    edition: 50,
  },
  {
    id: 'box-clay',
    creatorHandle: '林鹿工作室#0455',
    title: '陶瓷精灵 · 联名盲盒',
    seriesId: 'clay-spirits',
    pricePoints: 300,
    keyArt: avatar(4),
    blurb: '林鹿工作室特制瓷偶形象，投屏显影前永远保留一份惊喜。',
    edition: 100,
  },
  {
    id: 'box-festival',
    creatorHandle: '花灯社#0902',
    title: '节庆游人 · 国风盲盒',
    seriesId: 'festival-folk',
    pricePoints: 350,
    keyArt: gallery('chinese_red_lion_dance.png'),
    blurb: '锦绣花灯主题典藏小卡，投屏即可揭晓稀有鎏金工艺。',
    edition: 88,
  },
];

export const getOffer = (id: string) => SEALED_OFFERS.find((o) => o.id === id);

export const SEED_DROPS: Drop[] = [
  {
    id: 'seed_1', name: '麻薯·初晓', seriesId: 'clay-spirits', mode: 'seeded', source: 'created',
    imageUrl: avatar(2), rarity: 'holo', seed: '青花瓷釉', ownerHandle: '星河小筑#4821',
    createdAt: '2026-07-10T09:12:00Z', sealed: false,
  },
  {
    id: 'seed_2', name: '小橘·炽焰', seriesId: 'ember-wyrms', mode: 'seeded', source: 'created',
    imageUrl: gallery('animal_red_baby_dragon.png'), rarity: 'gold', seed: '星火',
    ownerHandle: '星河小筑#4821', createdAt: '2026-07-12T14:40:00Z', sealed: false,
  },
  {
    id: 'seed_3', name: '雪球·九号', seriesId: 'tiny-beasts', mode: 'artist', source: 'created',
    imageUrl: gallery('animal_orange_snowy_fox.png'), rarity: 'secret', serial: 9,
    seed: '一只披着初雪斗篷的小狐狸', ownerHandle: '星河小筑#4821',
    createdAt: '2026-07-14T20:05:00Z', sealed: false,
  },
  {
    id: 'seed_4', name: '阿宝·听雪', seriesId: 'tiny-beasts', mode: 'seeded', source: 'created',
    imageUrl: gallery('animal_white_panda_cub.png'), rarity: 'rare', seed: '翠竹',
    ownerHandle: '星河小筑#4821', createdAt: '2026-07-15T08:30:00Z', sealed: false,
  },
  {
    id: 'seed_5', name: '糯米·望月', seriesId: 'festival-folk', mode: 'seeded', source: 'created',
    imageUrl: gallery('chinese_red_courtyard_cat.png'), rarity: 'common', seed: '红灯笼',
    ownerHandle: '星河小筑#4821', createdAt: '2026-07-16T11:00:00Z', sealed: false,
  },
  {
    id: 'seed_sealed_1', name: '赤焰灵龙', seriesId: 'ember-wyrms', mode: 'seeded', source: 'sealed',
    imageUrl: gallery('animal_red_dragon_hatchling.png'), rarity: 'holo',
    ownerHandle: '星河小筑#4821', createdAt: '2026-07-17T19:20:00Z', sealed: true,
    fromCreator: '炽焰工作室#0440',
  },
];
