import type { CategoryId } from '../components/CampaignGallery/campaignCategories';

export interface CampaignFrame {
  image: string;
  tokensPerCast: number;
  rarity?: 'common' | 'rare' | 'epic';
}

export interface GalleryCampaign {
  id: number;
  title: string;
  advertiser: string;
  description: string;
  image: string;
  category: CategoryId;
  tokenSymbol: string;
  tokensPerCast: number;
  durationHours: number;
  edition: number;
  totalEdition: number;
  poolRemaining: number;
  trending?: boolean;
  startDate?: string;
  endDate?: string;
  frames?: CampaignFrame[];
}

const POSTER = (file: string) => `/poster/${file}`;

// 已过滤所有 Web3/加密主题海报，仅保留消费品牌与生活方式海报；
// 品牌与文案严格对齐海报实图，按 3 列色彩与旗舰节奏重排，奖励统一为「星点」（不附带外部满减券）。
export const GALLERY_CAMPAIGNS: GalleryCampaign[] = [
  {
    id: 6,
    title: '展开更多可能',
    advertiser: 'Apple 苹果',
    description: '更大视野的 iPhone 时刻，展开全新交互体验。',
    image: POSTER('unfoldmore.jpg'),
    category: 'tech',
    tokenSymbol: '星点',
    tokensPerCast: 60,
    durationHours: 8,
    edition: 800,
    totalEdition: 10000,
    poolRemaining: 92,
    trending: true,
    startDate: '2026-11-10',
    endDate: '2027-01-20',
  },
  {
    id: 12,
    title: '元气早餐组合',
    advertiser: 'DailyMart 每日便利',
    description: '现磨咖啡与元气三明治组合，轻松开启明亮清晨。',
    image: POSTER('startbright.jpg'),
    category: 'coffee',
    tokenSymbol: '星点',
    tokensPerCast: 30,
    durationHours: 3,
    edition: 11250,
    totalEdition: 25000,
    poolRemaining: 55,
    startDate: '2026-11-03',
    endDate: '2026-12-30',
  },
  {
    id: 17,
    title: '极致已至 · U9X',
    advertiser: '仰望 YANGWANG',
    description: '496.22 KM/H 赛道级极限表现，重新定义纯电超跑速度。',
    image: POSTER('extremehasarrived.jpg'),
    category: 'auto',
    tokenSymbol: '星点',
    tokensPerCast: 70,
    durationHours: 7,
    edition: 11040,
    totalEdition: 16000,
    poolRemaining: 31,
    trending: true,
    startDate: '2026-11-04',
    endDate: '2027-01-25',
  },
  {
    id: 10,
    title: '北伦敦荣耀加冕',
    advertiser: '阿森纳 Arsenal',
    description: '红白信仰之巅，致敬阿森纳 2025/26 赛季冠军荣耀时刻。',
    image: POSTER('northlondonreigns.jpg'),
    category: 'sport',
    tokenSymbol: '星点',
    tokensPerCast: 55,
    durationHours: 6,
    edition: 12400,
    totalEdition: 20000,
    poolRemaining: 38,
    trending: true,
    startDate: '2026-11-02',
    endDate: '2026-12-28',
  },
  {
    id: 7,
    title: '指尖微屏，随心百变',
    advertiser: 'NailCast Mini',
    description: '穿戴式迷你墨水屏美甲，小巧画幅展现无限风格表达。',
    image: POSTER('yournaillive.jpg'),
    category: 'style',
    tokenSymbol: '星点',
    tokensPerCast: 35,
    durationHours: 4,
    edition: 6360,
    totalEdition: 12000,
    poolRemaining: 47,
    startDate: '2026-11-01',
    endDate: '2026-12-31',
  },
  {
    id: 15,
    title: '热辣在手，脆爽过瘾',
    advertiser: '肯德基 KFC',
    description: '金黄酥脆香辣鸡腿堡，热辣风味唤醒每刻渴望。',
    image: POSTER('heatinhand.jpg'),
    category: 'life',
    tokenSymbol: '星点',
    tokensPerCast: 35,
    durationHours: 4,
    edition: 10200,
    totalEdition: 20000,
    poolRemaining: 49,
    startDate: '2026-11-01',
    endDate: '2026-12-20',
  },
  {
    id: 13,
    title: '午夜勿启 · 终局之门',
    advertiser: 'Black Chapel 黑教堂工作室',
    description: '午夜过后的沉浸式互动惊悚体验，直面未知门扉后的秘密。',
    image: POSTER('dontopenit.jpg'),
    category: 'game',
    tokenSymbol: '星点',
    tokensPerCast: 40,
    durationHours: 4,
    edition: 1200,
    totalEdition: 10000,
    poolRemaining: 88,
    startDate: '2026-11-15',
    endDate: '2027-01-31',
  },
  {
    id: 8,
    title: '第一视角电影感飞行',
    advertiser: 'AeroRift V1',
    description: '轻量级 FPV 沉浸式飞行系统，掌间操控电影感航拍视野。',
    image: POSTER('flyfirstperson.jpg'),
    category: 'tech',
    tokenSymbol: '星点',
    tokensPerCast: 50,
    durationHours: 5,
    edition: 5400,
    totalEdition: 15000,
    poolRemaining: 64,
    trending: true,
    startDate: '2026-11-05',
    endDate: '2027-01-10',
  },
  {
    id: 11,
    title: '夜跑城市竞速',
    advertiser: 'StridePro 迈步运动',
    description: '专为都市高速夜跑打造的轻量缓震跑鞋，踏响街头节拍。',
    image: POSTER('runthenight.jpg'),
    category: 'sport',
    tokenSymbol: '星点',
    tokensPerCast: 45,
    durationHours: 5,
    edition: 5940,
    totalEdition: 18000,
    poolRemaining: 67,
    startDate: '2026-11-08',
    endDate: '2027-01-18',
  },
  {
    id: 16,
    title: '冷萃即饮，驱动节奏',
    advertiser: 'Urban Roast 都市烘焙',
    description: '罐装精品冷萃咖啡随手带走，为高能城市通勤注入灵感。',
    image: POSTER('coldbrewmoves.jpg'),
    category: 'coffee',
    tokenSymbol: '星点',
    tokensPerCast: 35,
    durationHours: 3,
    edition: 3150,
    totalEdition: 15000,
    poolRemaining: 79,
    startDate: '2026-11-09',
    endDate: '2027-01-12',
  },
  {
    id: 14,
    title: '步入月铸像素世界',
    advertiser: 'Moonforge 月铸山谷',
    description: '新月传送门开启，在复古像素奇境中探索神秘山谷冒险。',
    image: POSTER('entermoonforge.jpg'),
    category: 'game',
    tokenSymbol: '星点',
    tokensPerCast: 32,
    durationHours: 3,
    edition: 3240,
    totalEdition: 12000,
    poolRemaining: 73,
    startDate: '2026-11-06',
    endDate: '2026-12-24',
  },
  {
    id: 9,
    title: '打印明日灵感',
    advertiser: 'FormAxis One',
    description: '紧凑型桌面高速 3D 打印机，让创意构想快速化为实体模型。',
    image: POSTER('printtomorrow.jpg'),
    category: 'tech',
    tokenSymbol: '星点',
    tokensPerCast: 45,
    durationHours: 5,
    edition: 1900,
    totalEdition: 10000,
    poolRemaining: 81,
    startDate: '2026-11-12',
    endDate: '2027-01-15',
  },
  {
    id: 18,
    title: '家务智手，居家好帮手',
    advertiser: 'HomeKind One',
    description: '人形家用服务机器人全能协助日常家务，让生活回归轻松。',
    image: POSTER('helphashands.jpg'),
    category: 'life',
    tokenSymbol: '星点',
    tokensPerCast: 40,
    durationHours: 5,
    edition: 5320,
    totalEdition: 14000,
    poolRemaining: 62,
    startDate: '2026-11-11',
    endDate: '2027-01-08',
  },
];

export const PAYOUT_RANGE = (() => {
  const values = GALLERY_CAMPAIGNS.map((c) => c.tokensPerCast);
  return { min: Math.min(...values), max: Math.max(...values) };
})();
