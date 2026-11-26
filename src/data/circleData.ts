export interface Friend {
  handle: string;
  avatarSeed: string;
  avatarUrl: string;
  addedAt: string;
  sentCount: number;
  receivedCount: number;
  hasNewGift?: boolean;
}

const avatar = (n: number) =>
  `${import.meta.env.BASE_URL}avatar/avatar_${String(n).padStart(3, '0')}.png`;

export const AVATAR_POOL_SIZE = 32;

export const avatarForHandle = (handle: string): string => {
  let h = 0;
  for (let i = 0; i < handle.length; i++) h = (h * 31 + handle.charCodeAt(i)) | 0;
  return avatar((Math.abs(h) % AVATAR_POOL_SIZE) + 1);
};

export interface Subscription {
  creatorHandle: string;
  title: string;
  tagline?: string;
  coverSeed: string;
  tier: 'free' | 'paid';
  subscribedAt: string;
  unreadCount: number;
  postIds: string[];
  pricePoints?: number;
  renewsAt?: string;
  autoRenew?: boolean;
  muted?: boolean;
  active?: boolean;
}

export interface SubPost {
  id: string;
  creatorHandle: string;
  previewUrl: string;
  publishedAt: string;
  title?: string;
}

export interface Gift {
  id: string;
  fromHandle: string;
  toHandle: string;
  previewUrl: string;
  note?: string;
  sentAt: string;
  deliveredAt?: string;
  openedAt?: string;
}

export type QueueSource = 'gift' | 'sub';
export interface QueueItem {
  key: string;
  source: QueueSource;
  arrivedAt: string;
  refId: string;
}

const galleryAsset = (filename: string) => `${import.meta.env.BASE_URL}gallery/${filename}`;

export const CIRCLE_ME = {
  handle: '星河小筑#4821',
};

export const SAMPLE_GALLERY_IMAGES: string[] = [
  'animal_orange_tabby_kitten.png',
  'landscape_red_autumn_bridge.png',
  'animal_red_shiba_puppy.png',
  'landscape_amber_hot_balloons.png',
  'city_cream_paris_landmarks.png',
  'chinese_gold_pagoda_clouds.png',
  'landscape_pink_snowy_village.png',
  'animal_white_snowy_owl.png',
  'landscape_amber_harvest_moon.png',
  'chinese_red_lantern_alley.png',
].map(galleryAsset);

export const randomGalleryImage = (exclude?: string): string => {
  const pool = exclude
    ? SAMPLE_GALLERY_IMAGES.filter((u) => u !== exclude)
    : SAMPLE_GALLERY_IMAGES;
  return pool[Math.floor(Math.random() * pool.length)];
};

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const daysAhead = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

export const CIRCLE_FRIENDS: Friend[] = [
  { handle: '晚风轻语#9182', avatarSeed: 'moss', avatarUrl: avatar(7), addedAt: daysAgo(60), sentCount: 3, receivedCount: 0 },
  { handle: '橘子汽水#2044', avatarSeed: 'river', avatarUrl: avatar(22), addedAt: daysAgo(45), sentCount: 0, receivedCount: 1 },
  { handle: '奶芙朵朵#5563', avatarSeed: 'petal', avatarUrl: avatar(3), addedAt: daysAgo(30), sentCount: 2, receivedCount: 4, hasNewGift: true },
  { handle: '琥珀回环#6620', avatarSeed: 'amber', avatarUrl: avatar(15), addedAt: daysAgo(22), sentCount: 1, receivedCount: 1 },
  { handle: '松烟半夏#3011', avatarSeed: 'sable', avatarUrl: avatar(28), addedAt: daysAgo(15), sentCount: 0, receivedCount: 0 },
  { handle: '亚麻潮汐#4477', avatarSeed: 'linen', avatarUrl: avatar(11), addedAt: daysAgo(10), sentCount: 5, receivedCount: 2 },
  { handle: '余烬小筑#0808', avatarSeed: 'ember', avatarUrl: avatar(1), addedAt: daysAgo(6), sentCount: 0, receivedCount: 3 },
  { handle: '晴空飞鸟#7133', avatarSeed: 'kestrel', avatarUrl: avatar(19), addedAt: daysAgo(5), sentCount: 0, receivedCount: 0 },
  { handle: '林间蕨草#1902', avatarSeed: 'quiet', avatarUrl: avatar(31), addedAt: daysAgo(4), sentCount: 2, receivedCount: 0 },
  { handle: '铜铃小兔#5540', avatarSeed: 'brass', avatarUrl: avatar(9), addedAt: daysAgo(3), sentCount: 0, receivedCount: 2 },
  { handle: '赤藤漫游#8890', avatarSeed: 'copper', avatarUrl: avatar(25), addedAt: daysAgo(2), sentCount: 4, receivedCount: 4 },
  { handle: '星尘水獭#0022', avatarSeed: 'dust', avatarUrl: avatar(5), addedAt: daysAgo(2), sentCount: 0, receivedCount: 0, hasNewGift: false },
  { handle: '青岩蓟花#3355', avatarSeed: 'iron', avatarUrl: avatar(17), addedAt: daysAgo(1), sentCount: 1, receivedCount: 0 },
  { handle: '翠瓦屋檐#7788', avatarSeed: 'jade', avatarUrl: avatar(13), addedAt: hoursAgo(12), sentCount: 0, receivedCount: 0 },
];

const weatherPoster = (yyyymmdd: string) =>
  `${import.meta.env.BASE_URL}sub/weather/weather_hk_${yyyymmdd}.png`;

const FORTUNE_POSTERS = ['20260726', '20260725', '20260724', '20260723', '20260722', '20260721'];
const fortunePoster = (n: number) =>
  `${import.meta.env.BASE_URL}sub/fortunetelling/telling-${FORTUNE_POSTERS[(n - 1) % FORTUNE_POSTERS.length]}.png`;

export const CIRCLE_SUB_POSTS: SubPost[] = [
  { id: 'p1', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(1), publishedAt: hoursAgo(4), title: '晨光 · 专属签卡' },
  { id: 'p2', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(2), publishedAt: daysAgo(1), title: '器物 · 心境' },
  { id: 'p3', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(3), publishedAt: daysAgo(2), title: '深巷 · 微风' },
  { id: 'p4', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(4), publishedAt: daysAgo(3), title: '登峰 · 远望' },
  { id: 'p5', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(5), publishedAt: daysAgo(4), title: '暮色 · 晚归' },
  { id: 'p6', creatorHandle: '星光日签#0733', previewUrl: fortunePoster(6), publishedAt: daysAgo(5), title: '天台 · 星光' },

  { id: 'wt7', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260725'), publishedAt: hoursAgo(2), title: '今日城市晴雨' },
  { id: 'wt6', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260724'), publishedAt: daysAgo(1), title: '昨日天气记录' },
  { id: 'wt5', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260723'), publishedAt: daysAgo(2), title: '多云转晴 · 前日' },
  { id: 'wt4', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260722'), publishedAt: daysAgo(3), title: '微风清凉 · 3天前' },
  { id: 'wt3', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260721'), publishedAt: daysAgo(4), title: '晴空万里 · 4天前' },
  { id: 'wt2', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260720'), publishedAt: daysAgo(5), title: '阵雨微湿 · 5天前' },
  { id: 'wt1', creatorHandle: '城市天气#0011', previewUrl: weatherPoster('20260719'), publishedAt: daysAgo(6), title: '朗晴周末 · 6天前' },

  { id: 'sw1', creatorHandle: '林鹿工作室#0455', previewUrl: galleryAsset('landscape_pink_snowy_village.png'), publishedAt: hoursAgo(5), title: '片场晨曦' },
  { id: 'sw2', creatorHandle: '林鹿工作室#0455', previewUrl: galleryAsset('landscape_red_autumn_bridge.png'), publishedAt: daysAgo(1), title: '秋桥留影' },
  { id: 'sw3', creatorHandle: '林鹿工作室#0455', previewUrl: galleryAsset('landscape_red_maple_child.png'), publishedAt: daysAgo(2), title: '微光时刻' },

  { id: 'tz1', creatorHandle: '毛茸茸日记#0288', previewUrl: galleryAsset('animal_orange_tabby_kitten.png'), publishedAt: hoursAgo(3), title: '小橘猫' },
  { id: 'tz2', creatorHandle: '毛茸茸日记#0288', previewUrl: galleryAsset('animal_red_shiba_puppy.png'), publishedAt: daysAgo(1), title: '小柴犬' },
  { id: 'tz3', creatorHandle: '毛茸茸日记#0288', previewUrl: galleryAsset('animal_white_panda_cub.png'), publishedAt: daysAgo(2), title: '滚滚幼崽' },

  { id: 'mp1', creatorHandle: '星程月历#0912', previewUrl: galleryAsset('city_cream_paris_landmarks.png'), publishedAt: hoursAgo(6), title: '巡演 · 今日路透' },
  { id: 'mp2', creatorHandle: '星程月历#0912', previewUrl: galleryAsset('city_gold_shanghai_landmarks.png'), publishedAt: daysAgo(1), title: '巡演 · 上海站' },
  { id: 'mp3', creatorHandle: '星程月历#0912', previewUrl: galleryAsset('city_orange_beijing_landmarks.png'), publishedAt: daysAgo(2), title: '巡演 · 北京站' },

  { id: 'lp1', creatorHandle: '月色来信#0621', previewUrl: galleryAsset('landscape_amber_harvest_moon.png'), publishedAt: hoursAgo(8), title: '盈凸月 · 晚安信' },
  { id: 'lp2', creatorHandle: '月色来信#0621', previewUrl: galleryAsset('chinese_gold_pagoda_clouds.png'), publishedAt: daysAgo(1), title: '上弦月 · 随笔' },
  { id: 'lp3', creatorHandle: '月色来信#0621', previewUrl: galleryAsset('chinese_red_lantern_alley.png'), publishedAt: daysAgo(2), title: '新月 · 夜游' },
];

export const CIRCLE_SUB_CATALOG: Subscription[] = [
  {
    creatorHandle: '林鹿工作室#0455',
    title: '林鹿工作室',
    tagline: '每日片场胶片花絮与生活碎片，与粉丝私域共享。',
    coverSeed: 'stillwater',
    tier: 'free',
    subscribedAt: '',
    unreadCount: 0,
    postIds: ['sw1', 'sw2', 'sw3'],
  },
  {
    creatorHandle: '毛茸茸日记#0288',
    title: '毛茸茸日记',
    tagline: '每天一只治愈系萌宠画报，点亮手机壳好心情。',
    coverSeed: 'tinyzoo',
    tier: 'free',
    subscribedAt: '',
    unreadCount: 0,
    postIds: ['tz1', 'tz2', 'tz3'],
  },
  {
    creatorHandle: '星程月历#0912',
    title: '星程月历',
    tagline: '最新巡演日程、幕后花絮与粉丝限定打卡海报。',
    coverSeed: 'marketpulse',
    tier: 'paid',
    pricePoints: 350,
    subscribedAt: '',
    unreadCount: 0,
    postIds: ['mp1', 'mp2', 'mp3'],
  },
  {
    creatorHandle: '月色来信#0621',
    title: '月色来信',
    tagline: '深夜手写信与月相专属壁纸，写给一直陪伴的你。',
    coverSeed: 'lunarpress',
    tier: 'paid',
    pricePoints: 400,
    subscribedAt: '',
    unreadCount: 0,
    postIds: ['lp1', 'lp2', 'lp3'],
  },
];

export const CIRCLE_SUBS: Subscription[] = [
  {
    creatorHandle: '星光日签#0733',
    title: '星光日签',
    tagline: '每日清晨一张专属应援签卡，慢慢读。',
    coverSeed: 'fortune',
    tier: 'paid',
    subscribedAt: daysAgo(45),
    unreadCount: 1,
    postIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
    pricePoints: 300,
    renewsAt: daysAhead(18),
    autoRenew: true,
    muted: false,
  },
  {
    creatorHandle: '城市天气#0011',
    title: '城市天气站',
    tagline: '未来 7 日天气预报海报，清晨准时送达。',
    coverSeed: 'weather',
    tier: 'free',
    subscribedAt: daysAgo(20),
    unreadCount: 5,
    postIds: ['wt1', 'wt2', 'wt3', 'wt4', 'wt5', 'wt6', 'wt7'],
    muted: false,
  },
];

export const CIRCLE_GIFTS: Gift[] = [
  {
    id: 'g1',
    fromHandle: '奶芙朵朵#5563',
    toHandle: '星河小筑#4821',
    previewUrl: galleryAsset('animal_orange_tabby_kitten.png'),
    note: '放在桌面上刚刚好 :)',
    sentAt: hoursAgo(1),
    deliveredAt: hoursAgo(1),
  },
  {
    id: 'g2',
    fromHandle: '余烬小筑#0808',
    toHandle: '星河小筑#4821',
    previewUrl: galleryAsset('landscape_red_autumn_bridge.png'),
    note: '看到这张就想到你了',
    sentAt: hoursAgo(14),
    deliveredAt: hoursAgo(14),
    openedAt: hoursAgo(5),
  },
  {
    id: 'g3',
    fromHandle: '晚风轻语#9182',
    toHandle: '星河小筑#4821',
    previewUrl: galleryAsset('animal_red_shiba_puppy.png'),
    note: '提前祝你生日快乐！',
    sentAt: daysAgo(6),
    deliveredAt: daysAgo(6),
    openedAt: daysAgo(6),
  },
  {
    id: 'g4',
    fromHandle: '星河小筑#4821',
    toHandle: '晚风轻语#9182',
    previewUrl: galleryAsset('landscape_amber_hot_balloons.png'),
    note: '送你一张超好看的热气球',
    sentAt: daysAgo(4),
    deliveredAt: daysAgo(4),
    openedAt: daysAgo(4),
  },
  {
    id: 'g5',
    fromHandle: '星河小筑#4821',
    toHandle: '晚风轻语#9182',
    previewUrl: galleryAsset('city_cream_paris_landmarks.png'),
    sentAt: daysAgo(2),
    deliveredAt: daysAgo(2),
  },
  {
    id: 'g6',
    fromHandle: '星河小筑#4821',
    toHandle: '晚风轻语#9182',
    previewUrl: galleryAsset('chinese_gold_pagoda_clouds.png'),
    note: '今日份小惊喜',
    sentAt: hoursAgo(6),
  },
  {
    id: 'g7',
    fromHandle: '星河小筑#4821',
    toHandle: '奶芙朵朵#5563',
    previewUrl: galleryAsset('landscape_pink_snowy_village.png'),
    sentAt: daysAgo(7),
    deliveredAt: daysAgo(7),
    openedAt: daysAgo(7),
  },
  {
    id: 'g8',
    fromHandle: '星河小筑#4821',
    toHandle: '奶芙朵朵#5563',
    previewUrl: galleryAsset('animal_white_snowy_owl.png'),
    note: '送你一只雪鸮陪你过周末',
    sentAt: daysAgo(1),
    deliveredAt: daysAgo(1),
    openedAt: daysAgo(1),
  },
];

export const CIRCLE_QUEUE: QueueItem[] = [
  { key: 'q1', source: 'gift', arrivedAt: hoursAgo(1), refId: 'g1' },
  { key: 'q2', source: 'sub', arrivedAt: hoursAgo(4), refId: 'p1' },
  { key: 'q4', source: 'sub', arrivedAt: hoursAgo(2), refId: 'wt7' },
  { key: 'q6', source: 'gift', arrivedAt: hoursAgo(14), refId: 'g2' },
];

export const getGift = (id: string) => CIRCLE_GIFTS.find((g) => g.id === id);
export const getSubPost = (id: string) => CIRCLE_SUB_POSTS.find((p) => p.id === id);
export const getSubscription = (handle: string) =>
  CIRCLE_SUBS.find((s) => s.creatorHandle === handle);
export const getFriend = (handle: string) =>
  CIRCLE_FRIENDS.find((f) => f.handle === handle);
export const getSubPostsFor = (handle: string) =>
  CIRCLE_SUB_POSTS.filter((p) => p.creatorHandle === handle);

export const getLatestSubPosts = (subs: Subscription[] = CIRCLE_SUBS): SubPost[] =>
  subs
    .filter((s) => s.active !== false)
    .map((s) =>
      getSubPostsFor(s.creatorHandle)
        .slice()
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())[0],
    )
    .filter(Boolean);

export const getSubCovers = (handle: string, count = 3): string[] =>
  getSubPostsFor(handle)
    .slice(0, count)
    .map((p) => p.previewUrl);

export const seedTint = (seed: string): string => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const hue = 20 + (Math.abs(h) % 40);
  const sat = 55 + (Math.abs(h >> 4) % 25);
  const lig = 42 + (Math.abs(h >> 8) % 12);
  return `hsl(${hue}, ${sat}%, ${lig}%)`;
};
