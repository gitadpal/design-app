import type { EditorialCardSpec, EditorialStyle } from '../lib/editorialCanvas';

export type UniverseId =
  | 'music'
  | 'cinema'
  | 'anime'
  | 'sport'
  | 'gaming'
  | 'fashion'
  | 'public';

export type FandomCategory = 'all' | UniverseId;
export type CardRarity = 'common' | 'rare' | 'gold' | 'secret';

export const FANDOM_CATEGORIES: { id: FandomCategory; label: string }[] = [
  { id: 'all', label: '全部星域' },
  { id: 'music', label: '音乐与舞台' },
  { id: 'cinema', label: '影视与影人' },
  { id: 'anime', label: '动漫与次元' },
  { id: 'sport', label: '体育与传奇' },
  { id: 'gaming', label: '游戏与电竞' },
  { id: 'fashion', label: '时装与艺坛' },
  { id: 'public', label: '时代与政经' },
];

const ed = (file: string) => `${import.meta.env.BASE_URL}editorial/${file}`;

export interface UniverseProfile {
  id: UniverseId;
  label: string;
  shortLabel: string;
  enLabel: string;
  heroScope: string;
  styleLabel: string;
  recommendedMode: 'light' | 'dark';
  accentHex: string;
  paperHex: string;
  inkHex: string;
  onboardingTitle: string;
  onboardingCaption: string;
  onboardingMetaHint: string;
  flagshipCard: EditorialCardSpec;
}

export const UNIVERSE_PROFILES: UniverseProfile[] = [
  {
    id: 'music',
    label: '音乐与舞台',
    shortLabel: '音乐',
    enLabel: 'LIVE STAGE',
    heroScope: '歌手 · 爱豆 · 乐队',
    styleLabel: '后台巡演画报',
    recommendedMode: 'dark',
    accentHex: '#F43F5E',
    paperHex: '#09080D',
    inkHex: '#F7F5F2',
    onboardingTitle: '追光所至，声色长留',
    onboardingCaption: '无需电量焦灼，巡演倒计时、台词手写签与后台 35mm 胶片，如真实纸墨画册随身相伴。',
    onboardingMetaHint: 'ZERO BATTERY · LIVE STAGE EDITION',
    flagshipCard: {
      id: 'uni-flag-music',
      style: 'pure',
      subject: '林鹿 · 《微光》世界巡演',
      headline: '上海站 · 巡演夜',
      subline: '追光落在黑色褶皱礼服上的那一秒，全场屏息合唱。',
      metaLeft: '2026.11.26',
      metaRight: 'SHANGHAI STAGE',
      imageUrl: ed('star_concert_stage.jpg'),
      serial: 'NO. 001 / 100',
    },
  },
  {
    id: 'cinema',
    label: '影视与影人',
    shortLabel: '影视',
    enLabel: '35MM ARCHIVE',
    heroScope: '演员 · 导演 · 银幕角色',
    styleLabel: '35mm 胶片暗房',
    recommendedMode: 'dark',
    accentHex: '#E09F3E',
    paperHex: '#0D0C0A',
    inkHex: '#F2ECE1',
    onboardingTitle: '银幕未央，光影成诗',
    onboardingCaption: '首映夜倒计时、导演分镜对白与限量剧照编号，每次轻触都在指尖显影出胶片温度。',
    onboardingMetaHint: '35MM ARCHIVE · NO. 009 / 100',
    flagshipCard: {
      id: 'uni-flag-cinema',
      style: 'pure',
      subject: 'WONG KAR-WAI · IN THE MOOD FOR LOVE',
      headline: '花样年华 · 25 周年 4K 修复版',
      subline: '2000 · 35mm 柯达胶片 · 铜锣湾雨夜与 2046 室的擦肩',
      metaLeft: '2026.11.27',
      metaRight: '4K RESTORATION',
      imageUrl: ed('films/in_the_mood_for_love.jpg'),
      serial: 'NO. 009 / 100',
    },
  },
  {
    id: 'anime',
    label: '动漫与次元',
    shortLabel: '动漫',
    enLabel: 'TOKYO ARTBOOK',
    heroScope: '动漫主角 · 声优 · 虚拟偶像',
    styleLabel: '东京原画孔版印刷',
    recommendedMode: 'light',
    accentHex: '#FF2E63',
    paperHex: '#FCFBF7',
    inkHex: '#111116',
    onboardingTitle: '跨越次元，原画如初',
    onboardingCaption: '东京孔版印刷的锐利笔触与限定番号卡面，让深爱的角色、声优手书与剧场版首映时刻常伴左右。',
    onboardingMetaHint: 'TOKYO ARTBOOK · RISO EDITION',
    flagshipCard: {
      id: 'uni-flag-anime',
      style: 'pure',
      subject: '剧场版《苍穹之刃》· 原画典藏',
      headline: '暮色天台与赤色鸟居',
      subline: '雨后东京天台的风吹起黑色大衣衣摆，约定在终章重逢。',
      metaLeft: 'CHAPTER 07',
      metaRight: 'TOKYO PREMIERE',
      imageUrl: ed('anime_hero_blade.jpg'),
      serial: 'NO. 007 / 100',
    },
  },
  {
    id: 'sport',
    label: '体育与传奇',
    shortLabel: '体育',
    enLabel: 'MATCHDAY EDITION',
    heroScope: '球星 · 主队俱乐部 · 赛场英雄',
    styleLabel: '比赛日主场特刊',
    recommendedMode: 'light',
    accentHex: '#DC2626',
    paperHex: '#F3F5F7',
    inkHex: '#0B1118',
    onboardingTitle: '哨响之夜，荣光同燃',
    onboardingCaption: '北伦敦红白德比夜、通道灯光大片与复古球衣档案，在比赛哨响前全城同步点亮。',
    onboardingMetaHint: '2,190 SUPPORTERS IN SYNC',
    flagshipCard: {
      id: 'uni-flag-sport',
      style: 'pure',
      subject: '阿森纳 · 北伦敦德比夜',
      headline: '通道尽头，即是红白主场',
      subline: '穿过混凝土通道走向酋长球场草皮，伦敦微雨落在肩头。',
      metaLeft: 'MATCHWEEK 14',
      metaRight: 'NORTH LONDON',
      imageUrl: ed('football_derby_tunnel.jpg'),
      serial: 'NO. 014 / 100',
    },
  },
  {
    id: 'gaming',
    label: '游戏与电竞',
    shortLabel: '电竞',
    enLabel: 'ARENA HUD',
    heroScope: '电竞选手 · 冠军战队 · 游戏主角',
    styleLabel: '冠军穹顶战术视界',
    recommendedMode: 'dark',
    accentHex: '#F59E0B',
    paperHex: '#090B0E',
    inkHex: '#EEF2F6',
    onboardingTitle: '穹顶之下，封神一刻',
    onboardingCaption: '精密战术坐标、选手出场背影与传世角色原画，为真正的硬核支持者定格高光瞬间。',
    onboardingMetaHint: 'CHAMPIONSHIP FINALS · MAIN ARENA',
    flagshipCard: {
      id: 'uni-flag-gaming',
      style: 'pure',
      subject: 'CHAMPIONSHIP FINALS',
      headline: '孤光之下，步入决胜赛场',
      subline: '沉默准备了一整个赛季，只为走出通道面对万众呼啸。',
      metaLeft: 'FINALS 2026',
      metaRight: 'MAIN ARENA',
      imageUrl: ed('esports_arena_champion.jpg'),
      serial: 'NO. 001 / 050',
    },
  },
  {
    id: 'fashion',
    label: '时装与艺坛',
    shortLabel: '时装',
    enLabel: 'GALLERY LOOKBOOK',
    heroScope: '超模 · 设计大师 · 先锋艺术家',
    styleLabel: '高定画廊季刊',
    recommendedMode: 'light',
    accentHex: '#C81E1E',
    paperHex: '#FAF9F7',
    inkHex: '#0B0B0B',
    onboardingTitle: '光影为廓，自成风尚',
    onboardingCaption: '极致留白、建筑光影与朱红收藏番号，让心爱的设计大师与先锋超模成为日常审美秩序。',
    onboardingMetaHint: 'ATELIER LOOKBOOK · FW 2026',
    flagshipCard: {
      id: 'uni-flag-fashion',
      style: 'pure',
      subject: 'MAISON NOIR FW26',
      headline: '混凝土斜阳与黑色廓形',
      subline: '剃刀般的建筑斜影里，黑色羊绒与极简墨镜构成全部秩序。',
      metaLeft: 'FW 2026',
      metaRight: 'RUNWAY LOOK 01',
      imageUrl: ed('fashion_couture_model.jpg'),
      serial: 'NO. 003 / 100',
    },
  },
  {
    id: 'public',
    label: '时代与政经',
    shortLabel: '政经',
    enLabel: 'MONUMENTAL PRESS',
    heroScope: '政界明星 · 时代领袖 · 思想传奇',
    styleLabel: '时代人物压印头版',
    recommendedMode: 'light',
    accentHex: '#B91C1C',
    paperHex: '#F6F2E9',
    inkHex: '#101926',
    onboardingTitle: '以声塑史，致敬时代',
    onboardingCaption: '世纪演讲台、思想家金句与历史现场纪实摄影，用经典压印头版记录跨越时代的信念与号召。',
    onboardingMetaHint: 'HISTORIC ADDRESS · PRESS ARCHIVE',
    flagshipCard: {
      id: 'uni-flag-public',
      style: 'pure',
      subject: '时代领袖 · 世纪演讲台',
      headline: '讲台聚光与时代的回响',
      subline: '当灯光照亮穹顶与讲台，一句话便足以跨越代际唤醒共鸣。',
      metaLeft: 'VOL. 2026',
      metaRight: 'PRESS ARCHIVE',
      imageUrl: ed('public_leader_podium.jpg'),
      serial: 'NO. 012 / 100',
    },
  },
];

export function getUniverseProfile(id: UniverseId): UniverseProfile {
  return UNIVERSE_PROFILES.find((u) => u.id === id) ?? UNIVERSE_PROFILES[5];
}

export interface BigStageEvent {
  id: string;
  stageCode: string;
  kicker: string;
  category: UniverseId;
  title: string;
  subtitle: string;
  liveStat: string;
  targetType: 'resonance' | 'collab';
  targetId: string;
  card: EditorialCardSpec;
}

export const BIG_STAGE_EVENTS: BigStageEvent[] = [
  // MUSIC (2)
  {
    id: 'stage-music-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'MUSIC · WORLD TOUR',
    category: 'music',
    title: '林鹿《微光》2026 世界巡演 · 上海站',
    subtitle: '今晚 20:00 梅赛德斯奔驰文化中心 · 追光同步点亮',
    liveStat: '3,842 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-shanghai-tour',
    card: {
      id: 'bs-m1',
      style: 'pure',
      subject: 'LINLU 2026 TOUR',
      headline: '微光 · 上海现场夜',
      subline: '追光破开暗场的那一刻，万余人合唱同一句副歌。',
      metaLeft: '2026.11.26',
      metaRight: 'SHANGHAI',
      imageUrl: ed('star_concert_stage.jpg'),
    },
  },
  {
    id: 'stage-music-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'MUSIC · ANALOG SESSION',
    category: 'music',
    title: '林鹿工作室 · 午夜黑胶与试音室胶片',
    subtitle: '模拟磁带录音室母带特辑 · 后台试音室暖灯与黑胶唱盘',
    liveStat: '2,610 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-linlu-backstage',
    card: {
      id: 'bs-m2',
      style: 'pure',
      subject: 'ANALOG VINYL NIGHT',
      headline: '黑胶唱针落下的十二分钟',
      subline: '后台暖灯与真空管功放泛起温柔底噪，巡演前最后一轮试音。',
      metaLeft: 'LP ARCHIVE',
      metaRight: '35MM FILM',
      imageUrl: ed('music_vinyl_night.jpg'),
    },
  },
  // CINEMA (2)
  {
    id: 'stage-cinema-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'CINEMA · 4K MIDNIGHT',
    category: 'cinema',
    title: '《花样年华》4K 午夜场',
    subtitle: 'In the Mood for Love (2000) · 王家卫 · 梁朝伟 / 张曼玉',
    liveStat: '4,120 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-cinema-premiere',
    card: {
      id: 'bs-c1',
      style: 'pure',
      subject: 'WONG KAR-WAI · 2000',
      headline: '花样年华 · In the Mood for Love',
      subline: '「如果我多一张船票，你会不会跟我一起走？」',
      metaLeft: '2000 · HONG KONG',
      metaRight: '4K RESTORATION',
      imageUrl: ed('films/in_the_mood_for_love.jpg'),
    },
  },
  {
    id: 'stage-cinema-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'CINEMA · 35MM RE-RELEASE',
    category: 'cinema',
    title: '《重庆森林》35mm 重映',
    subtitle: 'Chungking Express (1994) · 旺角夜色与凤梨罐头的五月一日',
    liveStat: '2,940 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-cinema-rain',
    card: {
      id: 'bs-c2',
      style: 'pure',
      subject: 'CHUNGKING EXPRESS · 1994',
      headline: '重庆森林 · Chungking Express',
      subline: '「不知从什么时候开始，在什么东西上面都有个日期。」',
      metaLeft: '1994 · 35MM',
      metaRight: 'MIDNIGHT REEL',
      imageUrl: ed('films/chungking_express.jpg'),
    },
  },
  // ANIME (2)
  {
    id: 'stage-anime-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'ANIME · ARTBOOK PREMIERE',
    category: 'anime',
    title: '剧场版《苍穹之刃》· 东京首映同频夜',
    subtitle: '监督手书特典与声优特别寄语 · 零点原画同步显影',
    liveStat: '4,680 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-anime-premiere',
    card: {
      id: 'bs-a1',
      style: 'pure',
      subject: 'BLADE OF THE SKY',
      headline: '暮色天台与赤色鸟居',
      subline: '雨夜东京天台的风掠过银发，主角的誓言响彻最终章。',
      metaLeft: 'CHAPTER 07',
      metaRight: 'TOKYO ARTBOOK',
      imageUrl: ed('anime_hero_blade.jpg'),
    },
  },
  {
    id: 'stage-anime-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'ANIME · SHIBUYA RISO',
    category: 'anime',
    title: '苍穹制作委员会 × 涩谷双色孔版原画展',
    subtitle: '银发主角朱红叠印限定特绘版 · 同担交换特典热集中',
    liveStat: '3,410 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-anime-riso',
    card: {
      id: 'bs-a2',
      style: 'pure',
      subject: 'SHIBUYA RISO EDITION',
      headline: '涩谷孔版 · 银发天台特绘',
      subline: '东京画集级双色油墨叠印，把二次元灵魂停驻成实体版画。',
      metaLeft: 'KEY ART 02',
      metaRight: 'RISOGRAPH',
      imageUrl: ed('anime_idol_risograph.jpg'),
    },
  },
  // SPORT (2)
  {
    id: 'stage-sport-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'SPORT · MATCHDAY',
    category: 'sport',
    title: '阿森纳 · 北伦敦红白德比夜',
    subtitle: '开球前三小时全城看台集结 · 致敬红白信念',
    liveStat: '2,190 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-north-london-derby',
    card: {
      id: 'bs-s1',
      style: 'pure',
      subject: 'NORTH LONDON DERBY',
      headline: '通道尽头，即是红白主场',
      subline: '细雨中的酋长球场泛着暖白灯光，九十分钟即将开哨。',
      metaLeft: '2026.11.29',
      metaRight: 'LONDON',
      imageUrl: ed('football_derby_tunnel.jpg'),
    },
  },
  {
    id: 'stage-sport-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'SPORT · HERITAGE & TRACK',
    category: 'sport',
    title: '海布里 1994 复古 Lookbook · 主场晨练档案',
    subtitle: '90 年代红白针织与城市田径传奇特辑 · 致敬俱乐部古典精神',
    liveStat: '1,870 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-arsenal-heritage',
    card: {
      id: 'bs-s2',
      style: 'pure',
      subject: 'HIGHBURY 1994',
      headline: '旧砖墙与红白冠军风骨',
      subline: '从绿茵走廊到清晨跑道，把胜利之前的自律留在画面里。',
      metaLeft: 'ARCHIVE 94',
      metaRight: 'TRACK & PITCH',
      imageUrl: ed('sport_urban_runner.jpg'),
    },
  },
  // GAMING (2)
  {
    id: 'stage-gaming-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'GAMING · CHAMPIONSHIP',
    category: 'gaming',
    title: '冠军穹顶 · 2026 总决赛同频夜',
    subtitle: '决胜局灯光落下的孤勇背影 · 全服共创纪念时刻',
    liveStat: '5,340 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-arena-finals',
    card: {
      id: 'bs-g1',
      style: 'pure',
      subject: 'CHAMPIONSHIP FINALS',
      headline: '孤光之下，步入决胜赛场',
      subline: '沉默准备了一整个赛季，只为走出通道面对万众呼啸。',
      metaLeft: 'FINALS 2026',
      metaRight: 'MAIN STAGE',
      imageUrl: ed('esports_arena_champion.jpg'),
    },
  },
  {
    id: 'stage-gaming-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'GAMING · PRO SPOTLIGHT',
    category: 'gaming',
    title: 'VALKYRIE · 决赛通道琥珀追光档案',
    subtitle: 'FMVP 选手出征前最后一秒定妆特写 · 全服支持者同步点亮',
    liveStat: '3,980 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-gaming-hero',
    card: {
      id: 'bs-g2',
      style: 'pure',
      subject: 'APEX SPOTLIGHT',
      headline: '决战前夜的冷静微光',
      subline: '高塔聚光灯落在肩头，耳返里只剩战术语音与倒计时。',
      metaLeft: 'MVP FILE',
      metaRight: 'MAIN ARENA',
      imageUrl: ed('gaming_cyber_hero.jpg'),
    },
  },
  // FASHION (2)
  {
    id: 'stage-fashion-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'FASHION · RUNWAY',
    category: 'fashion',
    title: 'MAISON NOIR · 2026 秋冬建筑感大秀',
    subtitle: '粗犷混凝土光影与黑色廓形大衣 · 上海时装周压轴大秀',
    liveStat: '2,860 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-maison-noir',
    card: {
      id: 'bs-f1',
      style: 'pure',
      subject: 'MAISON NOIR FW26',
      headline: '混凝土斜阳与黑色廓形',
      subline: '剃刀般的建筑斜影里，黑色羊绒与极简墨镜构成全部秩序。',
      metaLeft: 'FW 2026',
      metaRight: 'RUNWAY LOOK 01',
      imageUrl: ed('fashion_couture_model.jpg'),
    },
  },
  {
    id: 'stage-fashion-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'ATELIER · SCULPTURE',
    category: 'fashion',
    title: '当代美术馆 · 黑曜石与拉丝铬雕塑特展',
    subtitle: '策展人典藏画册联名企划 · 洞石展台与极简金属曲线',
    liveStat: '1,920 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-art-sculpture',
    card: {
      id: 'bs-f2',
      style: 'pure',
      subject: 'MONOLITH GALLERY',
      headline: '黑曜石交错 · 第壹号作品',
      subline: '美术馆顶部一束微光下，沉静却锋利的几何平衡。',
      metaLeft: 'OBJECT 01',
      metaRight: 'CONTEMPORARY ART',
      imageUrl: ed('art_sculpture_gallery.jpg'),
    },
  },
  // PUBLIC (2)
  {
    id: 'stage-public-1',
    stageCode: 'STAGE 01 / 02',
    kicker: 'PUBLIC · HISTORIC PRESS',
    category: 'public',
    title: '时代人物档案 · 世纪演讲与历史回响',
    subtitle: '全城政经思潮读者同步点亮 · 致敬塑造时代格局的远见者',
    liveStat: '3,120 IN SYNC',
    targetType: 'resonance',
    targetId: 'res-public-forum',
    card: {
      id: 'bs-p1',
      style: 'pure',
      subject: '时代人物 · MONUMENTAL PRESS',
      headline: '讲台聚光与时代的回响',
      subline: '当聚光灯照亮讲台与穹顶，思想的力量跨越喧嚣直抵人心。',
      metaLeft: 'VOL. 2026',
      metaRight: 'PRESS ARCHIVE',
      imageUrl: ed('public_leader_podium.jpg'),
    },
  },
  {
    id: 'stage-public-2',
    stageCode: 'STAGE 02 / 02',
    kicker: 'PUBLIC · MANIFESTO ARCHIVE',
    category: 'public',
    title: '大会堂讲坛 · 银盐纪实人物压印特刊',
    subtitle: '收录跨越周期的公共演讲手稿与现场胶片摄影 · 年度纪念版',
    liveStat: '2,350 IN SYNC',
    targetType: 'collab',
    targetId: 'collab-public-press',
    card: {
      id: 'bs-p2',
      style: 'pure',
      subject: 'CIVIC FORUM ARCHIVE',
      headline: '大会堂演讲 · 决定性瞬间',
      subline: '礼堂侧光定格坚毅目光与手势，文字与肖像并立为时代注脚。',
      metaLeft: 'PRESS NO. 02',
      metaRight: 'SILVER GELATIN',
      imageUrl: ed('public_visionary_portrait.jpg'),
    },
  },
];

export interface IdolConnection {
  name: string;
  role: string;
  avatarUrl: string;
  handwrittenNote: string;
  sceneTag: string;
}

export interface ScreeningPerk {
  title: string;
  detail: string;
  tag: string;
}

export interface FanMomentNote {
  id: string;
  author: string;
  seat: string;
  note: string;
  timeAgo: string;
}

export interface SecretReelMeta {
  timecode: string;
  caption: string;
  imageUrl: string;
}

export interface StarCollab {
  id: string;
  kind: 'star_brand' | 'aesthetic';
  category: UniverseId;
  partnerLabel: string;
  title: string;
  story: string;
  posterStory?: string;
  quoteLine?: string;
  idolLink?: IdolConnection;
  perks?: ScreeningPerk[];
  fanNotes?: FanMomentNote[];
  secretReel?: SecretReelMeta;
  currentLights: number;
  goalLights: number;
  milestoneReward: string;
  giftPoints: number;
  frames: EditorialCardSpec[];
}

export const STAR_COLLABS: StarCollab[] = [
  // MUSIC (2)
  {
    id: 'collab-linlu-backstage',
    kind: 'star_brand',
    category: 'music',
    partnerLabel: '林鹿工作室 · LEICA 35MM ARCHIVE',
    title: '后台试音胶片与黑色羽翼',
    story: '巡演化妆间暖黄灯泡下的安静侧脸，与主舞台聚光时刻组成上下两帧双联画。',
    currentLights: 18420,
    goalLights: 25000,
    milestoneReward: '点亮满 25,000 次 · 开启未公开巡演试音室手写谱特辑',
    giftPoints: 45,
    frames: [
      {
        id: 'col-ll-1',
        style: 'pure',
        subject: 'LINLU · BACKSTAGE 35MM',
        headline: '镜灯旁戴上监听耳机的片刻',
        subline: '离上台还有十二分钟，后台只剩下电流轻响。',
        metaLeft: 'ARCHIVE 01',
        metaRight: 'KODAK PORTRA',
        imageUrl: ed('star_backstage_film.jpg'),
      },
      {
        id: 'col-ll-2',
        style: 'pure',
        subject: 'LINLU · MAIN STAGE',
        headline: '追光下的黑色廓形',
        subline: '全场的呼吸在第一个和弦落下时重合。',
        metaLeft: 'ARCHIVE 02',
        metaRight: 'MAIN STAGE',
        imageUrl: ed('star_concert_stage.jpg'),
      },
    ],
  },
  {
    id: 'collab-vinyl-session',
    kind: 'star_brand',
    category: 'music',
    partnerLabel: 'ANALOG SOUND LAB · 黑胶录音室',
    title: '午夜黑胶唱盘与模拟母带特刊',
    story: '致敬独立音乐人与实体唱片黄金年代，把温暖真空管底噪化作静谧的桌面封面。',
    currentLights: 11200,
    goalLights: 16000,
    milestoneReward: '点亮满 16,000 次 · 开放巡演彩排原声歌单手写卡面',
    giftPoints: 40,
    frames: [
      {
        id: 'col-vs-1',
        style: 'pure',
        subject: 'ANALOG SOUND LAB',
        headline: '黑胶纹路与台灯暖光',
        subline: '深夜试听室的最后一轨，留给真正懂得倾听的人。',
        metaLeft: '33⅓ RPM',
        metaRight: 'MASTER TAPE',
        imageUrl: ed('music_vinyl_night.jpg'),
      },
    ],
  },
  // CINEMA (3 — Real theatrical posters + cast portraits + atmospheric notes)
  {
    id: 'collab-cinema-midnight',
    kind: 'star_brand',
    category: 'cinema',
    partnerLabel: 'A24 · CELINE SONG (2023)',
    title: '《过往人生》Past Lives',
    story: '从汉江暮色走入曼哈顿凌晨四点的木质吧台，一段关于「因缘」与未尽告别的 35mm 回响。',
    posterStory:
      '导演席琳·宋坚持在东村那间真实的夜间酒吧开机，让二十四年未见的青梅竹马在吧台并肩而坐——摄影机只轻轻左移半步，将两个时空与沉默一并留在银幕边缘。',
    quoteLine: '「如果两个人在前世擦肩八千次，今生才会结为因缘。」',
    idolLink: {
      name: '席琳·宋 · Celine Song',
      role: '编剧 / 导演 · 过往人生 (2023)',
      avatarUrl: ed('films/artists/celine_song_art.jpg'),
      handwrittenNote:
        '「东村清晨吧台那段戏几乎是一镜到底。两个曾经同行的人坐在彼此身旁，连沉默的呼吸都在替他们说话。」',
      sceneTag: 'A24 REEL 08 · EAST VILLAGE 04:12',
    },
    secretReel: {
      timecode: '01:42',
      caption: '东村酒吧清晨长镜头 · 35mm 原始扫描样片',
      imageUrl: ed('cinema_neon_still.jpg'),
    },
    fanNotes: [
      {
        id: 'fn-cm-1',
        author: 'NoraInNYC',
        seat: '07排09座',
        note: '她送走海圣以后转身走回台阶那两分钟长镜头，整场戏院连呼吸声都停了。',
        timeAgo: '6 分钟前',
      },
      {
        id: 'fn-cm-2',
        author: 'SodaFilm',
        seat: '04排12座',
        note: 'A24 这张原版海报挂在背后太干净，什么字也不用加。',
        timeAgo: '19 分钟前',
      },
    ],
    currentLights: 16200,
    goalLights: 20000,
    milestoneReward: '点亮满 20,000 次 · 开启东村清晨 35mm 原始扫描样片',
    giftPoints: 40,
    frames: [
      {
        id: 'col-cin-1',
        style: 'pure',
        subject: 'A24 · PAST LIVES (2023)',
        headline: '过往人生 · Past Lives',
        subline: '席琳·宋 · Greta Lee / 刘台午',
        metaLeft: '2023 · A24',
        metaRight: 'THEATRICAL POSTER',
        imageUrl: ed('films/past_lives.jpg'),
        archiveTag: 'poster',
      },
      {
        id: 'col-cin-1b',
        style: 'pure',
        subject: '35MM NEGATIVE · NIGHT STILL',
        headline: '高架雨夜 · 35mm 氛围剧照',
        subline: '东村深夜街头与湿地灯影',
        metaLeft: 'KODAK 5219',
        metaRight: '35MM STILL',
        imageUrl: ed('cinema_neon_still.jpg'),
        archiveTag: 'still',
      },
    ],
  },
  {
    id: 'collab-cinema-rain',
    kind: 'star_brand',
    category: 'cinema',
    partnerLabel: 'BLOCK 2 PICTURES · WONG KAR-WAI (1994)',
    title: '《重庆森林》35mm',
    story: '旺角夜雨、五月一号过期的凤梨罐头、还有半夜仍在转动的自动扶梯与《California Dreamin’》。',
    posterStory:
      '1994 年夏天仅用二十三个夜晚与一台手提 Arriflex 摄影机在重庆大厦与兰桂坊实景抢拍。杜可风降格抽帧拍摄的霓虹拖影，把失恋后的失眠变成整代影迷的都市诗行。',
    quoteLine: '「不知从什么时候开始，在什么东西上面都有个日期。秋刀鱼会过期，肉罐头会过期，连保鲜纸都会过期。」',
    idolLink: {
      name: '王家卫 · 编剧 / 导演',
      role: '重庆森林 (1994) · 香港电影金像奖最佳影片',
      avatarUrl: ed('films/artists/wong_kar_wai_art.jpg'),
      handwrittenNote:
        '「那年我们白天写下一场戏，晚上在兰桂坊人潮里直接拍。城市变化得很快，只有底片还记得 1994 年夏天的湿度。」',
      sceneTag: 'MAY 01 · MIDNIGHT EXPRESS',
    },
    secretReel: {
      timecode: '00:05',
      caption: '兰桂坊午夜快餐店 · 未公映抽帧胶片样段',
      imageUrl: ed('cinema_rain_frame.jpg'),
    },
    fanNotes: [
      {
        id: 'fn-cr-1',
        author: 'No223_May01',
        seat: '03排12座',
        note: '每次梅雨季深夜路过便利店霓虹灯箱，耳边都会响起 Dream Person。',
        timeAgo: '14 分钟前',
      },
    ],
    currentLights: 12450,
    goalLights: 18000,
    milestoneReward: '点亮满 18,000 次 · 开启兰桂坊午夜快餐店抽帧样片',
    giftPoints: 35,
    frames: [
      {
        id: 'col-cin-2',
        style: 'pure',
        subject: 'WONG KAR-WAI · 1994',
        headline: '重庆森林 · Chungking Express',
        subline: '金城武 · 梁朝伟 · 王菲 · 林青霞',
        metaLeft: '1994 · 35MM',
        metaRight: 'THEATRICAL POSTER',
        imageUrl: ed('films/chungking_express.jpg'),
        archiveTag: 'poster',
      },
      {
        id: 'col-cin-2b',
        style: 'pure',
        subject: '35MM RAINFRAME · HONG KONG',
        headline: '霓虹雨夜 · 玻璃窗倒影',
        subline: '兰桂坊凌晨的潮湿街景与慢快门拖影',
        metaLeft: 'DIRECTOR ARCHIVE',
        metaRight: '35MM STILL',
        imageUrl: ed('cinema_rain_frame.jpg'),
        archiveTag: 'still',
      },
    ],
  },
  // ANIME (2)
  {
    id: 'collab-anime-riso',
    kind: 'star_brand',
    category: 'anime',
    partnerLabel: '苍穹制作委员会 × 涩谷 RISO 印刷',
    title: '《苍穹之刃》主角原画与孔版双联',
    story: '将剧场版暮色天台原画与涩谷朱红双色孔版印画合辑，纸墨层次分明，极具画集手感。',
    currentLights: 19300,
    goalLights: 25000,
    milestoneReward: '点亮满 25,000 次 · 全服发放角色声优签名编号卡面',
    giftPoints: 45,
    frames: [
      {
        id: 'col-ani-1',
        style: 'pure',
        subject: 'BLADE OF THE SKY',
        headline: '暮色天台与赤色鸟居',
        subline: '决战前夜的风吹散雨雾，银发背影立于都市霓虹之上。',
        metaLeft: 'KEY ART 01',
        metaRight: 'TOKYO ROOFTOP',
        imageUrl: ed('anime_hero_blade.jpg'),
      },
      {
        id: 'col-ani-2',
        style: 'pure',
        subject: 'SHIBUYA RISO · ARTBOOK',
        headline: '涩谷孔版印刷特绘版 · 银发剪影',
        subline: '东京画集级双色叠印肌理，凝练天台暮色中的凌厉剪影。',
        metaLeft: 'KEY ART 02',
        metaRight: 'RISOGRAPH',
        imageUrl: ed('anime_idol_risograph.jpg'),
      },
    ],
  },
  {
    id: 'collab-anime-soundtrack',
    kind: 'aesthetic',
    category: 'anime',
    partnerLabel: 'SHIBUYA PRESS · 剧场版原声特典',
    title: '朱红网点 · 银发主人公特典卡组',
    story: '灵感源于涉谷独立漫画展的 Risograph 丝网套印画册，让每一次显影都像拆开原画场刊。',
    currentLights: 10800,
    goalLights: 15000,
    milestoneReward: '点亮满 15,000 次 · 开放剧场版主题曲手书歌词卡面',
    giftPoints: 35,
    frames: [
      {
        id: 'col-ani-3',
        style: 'pure',
        subject: 'SHIBUYA RISOGRAPH',
        headline: '赤夜都市 · 特绘网点第贰号',
        subline: '高饱和朱红与墨黑胶印错位纹理，还原真实画集质感。',
        metaLeft: 'VOL. 07',
        metaRight: 'RISO PRINT',
        imageUrl: ed('anime_idol_risograph.jpg'),
      },
    ],
  },
  // SPORT (2)
  {
    id: 'collab-arsenal-heritage',
    kind: 'star_brand',
    category: 'sport',
    partnerLabel: 'NORTH LONDON HERITAGE × 90S LOOKBOOK',
    title: '红白复古针织衫与酋长通道',
    story: '灵感源自 1990 年代海布里旧砖墙与近代德比之夜的双重致敬：场内是肃杀聚光，街头是松弛复古绅士风。',
    currentLights: 21350,
    goalLights: 30000,
    milestoneReward: '点亮满 30,000 次 · 德比夜参与者额外获赠北伦敦纪念电子票根',
    giftPoints: 50,
    frames: [
      {
        id: 'col-ars-1',
        style: 'pure',
        subject: 'NORTH LONDON 90S',
        headline: '旧砖墙旁的红白翻领针织',
        subline: '把九十年代伦敦街头的复古看台穿搭穿成日常。',
        metaLeft: 'ARCHIVE 94',
        metaRight: 'LONDON BRICK',
        imageUrl: ed('football_pitch_heritage.jpg'),
      },
      {
        id: 'col-ars-2',
        style: 'pure',
        subject: 'MATCHDAY TUNNEL',
        headline: '走入细雨中的绿茵灯光',
        subline: '通道尽头是一切热爱的起点。',
        metaLeft: 'SEASON 26/27',
        metaRight: 'DERBY NIGHT',
        imageUrl: ed('football_derby_tunnel.jpg'),
      },
    ],
  },
  {
    id: 'collab-sport-marathon',
    kind: 'star_brand',
    category: 'sport',
    partnerLabel: 'CHAMPIONS TRACK CLUB · 晨训特辑',
    title: '城市天际线晨练与冠军跑道',
    story: '记录赛前七点的清晨长跑与汗水时刻，将运动员日复一日的专注铸就随身精神图腾。',
    currentLights: 13100,
    goalLights: 18000,
    milestoneReward: '点亮满 18,000 次 · 解锁赛季田径俱乐部号码簿电子纪念卡',
    giftPoints: 40,
    frames: [
      {
        id: 'col-run-1',
        style: 'pure',
        subject: 'CHAMPIONS TRACK',
        headline: '清晨七点的高架桥步频',
        subline: '所有奖杯的光芒，都曾在无人注视的清晨铺垫过。',
        metaLeft: 'TRACK 07',
        metaRight: 'MORNING PACE',
        imageUrl: ed('sport_urban_runner.jpg'),
      },
    ],
  },
  // GAMING (2)
  {
    id: 'collab-gaming-hero',
    kind: 'star_brand',
    category: 'gaming',
    partnerLabel: 'VALKYRIE LAB × CHAMPIONSHIP ARENA',
    title: '决赛追光定妆与冠军舞台',
    story: '从高塔聚光灯下的选手定妆特写到万人欢呼的决赛穹顶，呈现冷冽克制的硬核竞技秩序。',
    currentLights: 15800,
    goalLights: 22000,
    milestoneReward: '点亮满 22,000 次 · 开放冠军战队纪念金属徽章优先印制',
    giftPoints: 45,
    frames: [
      {
        id: 'col-gam-1',
        style: 'pure',
        subject: 'APEX CHRONICLES · HERO',
        headline: '决赛通道 · 琥珀追光定妆特写',
        subline: '高塔追光落下前的定格瞬间，眼神已锁定决胜赛场。',
        metaLeft: 'HERO ARCHIVE 01',
        metaRight: 'TACTICAL EDITION',
        imageUrl: ed('gaming_cyber_hero.jpg'),
      },
      {
        id: 'col-gam-2',
        style: 'pure',
        subject: 'CHAMPIONSHIP FINALS',
        headline: '步入决胜局舞台中央',
        subline: '五人并肩走向聚光灯，耳机里只剩战术倒数。',
        metaLeft: 'FINALS 2026',
        metaRight: 'MAIN STAGE',
        imageUrl: ed('esports_arena_champion.jpg'),
      },
    ],
  },
  {
    id: 'collab-gaming-roster',
    kind: 'aesthetic',
    category: 'gaming',
    partnerLabel: 'APEX ARENA · 冠军出征实录',
    title: '决胜局入场通道 · 金色穹顶背影',
    story: '世界赛总决赛现场胶片纪实，极简暗房高光留下最具张力的英雄孤影。',
    currentLights: 11900,
    goalLights: 16000,
    milestoneReward: '点亮满 16,000 次 · 发放总决赛 BP 战术板数字藏品',
    giftPoints: 40,
    frames: [
      {
        id: 'col-gam-3',
        style: 'pure',
        subject: 'WORLDS ARENA',
        headline: '第五局开赛前的沉默通道',
        subline: '没有多余动作，走向属于冠军的聚光中心。',
        metaLeft: 'GAME 05',
        metaRight: 'MAIN STAGE',
        imageUrl: ed('esports_arena_champion.jpg'),
      },
    ],
  },
  // FASHION (2)
  {
    id: 'collab-maison-noir',
    kind: 'star_brand',
    category: 'fashion',
    partnerLabel: 'MAISON NOIR × ATELIER GLASS',
    title: '粗犷混凝土与雕塑墨镜',
    story: '受法国现代主义建筑启发的极简高定季刊，每一帧都具备美术馆画册级的光影对比。',
    currentLights: 14200,
    goalLights: 20000,
    milestoneReward: '点亮满 20,000 次 · 开放秋冬大秀限量银饰编号抽签',
    giftPoints: 50,
    frames: [
      {
        id: 'col-mn-1',
        style: 'pure',
        subject: 'MAISON NOIR FW26',
        headline: '建筑斜影与黑羊毛大衣',
        subline: '极简的线条不需要多余装饰，光影本身就是剪裁。',
        metaLeft: 'LOOK 01',
        metaRight: 'PARIS / SHANGHAI',
        imageUrl: ed('fashion_couture_model.jpg'),
      },
      {
        id: 'col-mn-2',
        style: 'pure',
        subject: 'ATELIER GLASS · STILL LIFE',
        headline: '洞石纹理上的哑光镜框与纯银链',
        subline: '太阳直射下的锋利投影，记录手工艺的冰冷与温度。',
        metaLeft: 'LOOK 02',
        metaRight: 'OBJECT STUDY',
        imageUrl: ed('fashion_jewelry_closeup.jpg'),
      },
    ],
  },
  {
    id: 'collab-art-sculpture',
    kind: 'aesthetic',
    category: 'fashion',
    partnerLabel: '当代艺术空间 · OBSIDIAN & CHROME',
    title: '黑曜石与拉丝铬当代雕塑展',
    story: '当代雕塑藏品摄影特辑，洞石展台上的黑曜石与镜面金属交错，为随身画布注入策展感。',
    currentLights: 7210,
    goalLights: 10000,
    milestoneReward: '点亮满 10,000 次 · 开放画廊特展限量编号数字版',
    giftPoints: 35,
    frames: [
      {
        id: 'col-art-1',
        style: 'pure',
        subject: 'MONOLITH GALLERY',
        headline: '黑曜石交错 · 第壹号作品',
        subline: '美术馆顶部一束微光下，沉静却锋利的几何平衡。',
        metaLeft: 'OBJECT NO. 01',
        metaRight: 'CONTEMPORARY ART',
        imageUrl: ed('art_sculpture_gallery.jpg'),
      },
    ],
  },
  // PUBLIC (2)
  {
    id: 'collab-public-press',
    kind: 'star_brand',
    category: 'public',
    partnerLabel: 'MONUMENTAL PRESS × 时代人物档案',
    title: '世纪演讲台与大会堂银盐肖像',
    story: '以银盐新闻纪实摄影致敬政界明星、城市建造者与时代远见者，每一帧都宛如传世杂志封面。',
    currentLights: 12900,
    goalLights: 18000,
    milestoneReward: '点亮满 18,000 次 · 收录「年度演讲金句压印版」全套数字藏品',
    giftPoints: 40,
    frames: [
      {
        id: 'col-pub-1',
        style: 'pure',
        subject: 'HISTORIC PODIUM',
        headline: '讲台聚光与时代的回响',
        subline: '庄严的建筑立柱前，冷静而笃定的时代号召。',
        metaLeft: 'PRESS NO. 01',
        metaRight: 'LEICA MONOCHROME',
        imageUrl: ed('public_leader_podium.jpg'),
      },
      {
        id: 'col-pub-2',
        style: 'pure',
        subject: 'VISIONARY ARCHIVE',
        headline: '大会堂演讲 · 银盐纪实档案',
        subline: '礼堂侧光下挥手作结的决定性瞬间，定格时代的远见。',
        metaLeft: 'PRESS NO. 02',
        metaRight: 'SILVER GELATIN',
        imageUrl: ed('public_visionary_portrait.jpg'),
      },
    ],
  },
  {
    id: 'collab-public-letters',
    kind: 'aesthetic',
    category: 'public',
    partnerLabel: 'CIVIC CHRONICLE · 公共演说集',
    title: '世纪论坛压印头版与手写引语',
    story: '采用铅字新闻纸墨排版，记录推动公共议题与科技文明跃迁的关键发言。',
    currentLights: 8420,
    goalLights: 12000,
    milestoneReward: '点亮满 12,000 次 · 开放大会堂经典演说全文摘录别册',
    giftPoints: 35,
    frames: [
      {
        id: 'col-pub-3',
        style: 'pure',
        subject: 'CIVIC CHRONICLE',
        headline: '站在历史周期之前',
        subline: '聚光灯亮起时，每一句审慎承诺都会被时间铭记。',
        metaLeft: 'VOL. XXVI',
        metaRight: 'ARCHIVE EDITION',
        imageUrl: ed('public_visionary_portrait.jpg'),
      },
    ],
  },
  {
    id: 'collab-cinema-monochrome',
    kind: 'aesthetic',
    category: 'cinema',
    partnerLabel: 'A24 · ROBERT EGGERS (2019)',
    title: '《灯塔》黑白胶片',
    story: '极窄方正画幅与正色黑白银盐冲印，捕捉孤岛灯塔守望者在雾笛长鸣中的精神潮汐。',
    posterStory:
      '全片使用柯达 Double-X 5222 黑白胶片与青色滤镜复刻二十世纪初正色底片质感，狂风海盐几乎锈蚀镜头，只留下近乎版画般的炭黑与高光。',
    quoteLine: '「为什么不把你的秘密讲给海雾听？」',
    idolLink: {
      name: 'Willem Dafoe · 饰 Thomas Wake',
      role: '领衔主演 · 戛纳导演双周特别展映',
      avatarUrl: ed('films/artists/willem_dafoe_art.jpg'),
      handwrittenNote:
        '「大西洋飓风拍打灯塔铁窗时，灯光师点起两千瓦卤素弧光，每一寸空气都是咸涩的白噪音。」',
      sceneTag: '1.19:1 ORTHOCHROMATIC · 35MM',
    },
    secretReel: {
      timecode: '01:28',
      caption: '灯塔顶层菲涅尔透镜 · 35mm 无声测试样卷',
      imageUrl: ed('art_sculpture_gallery.jpg'),
    },
    fanNotes: [
      {
        id: 'fn-cmo-1',
        author: 'Silver5222',
        seat: '05排04座',
        note: '1.19:1 黑白正色底片的颗粒跟纸墨纹理简直是天作之合。',
        timeAgo: '11 分钟前',
      },
    ],
    currentLights: 14800,
    goalLights: 18000,
    milestoneReward: '点亮满 18,000 次 · 开放 1.19:1 无声试片样卷',
    giftPoints: 35,
    frames: [
      {
        id: 'col-cin-3',
        style: 'pure',
        subject: 'A24 · THE LIGHTHOUSE (2019)',
        headline: '灯塔 · The Lighthouse',
        subline: '罗伯特·艾格斯 · 35mm 黑白胶片版画质感',
        metaLeft: '2019 · A24',
        metaRight: 'THEATRICAL POSTER',
        imageUrl: ed('films/the_lighthouse.jpg'),
        archiveTag: 'poster',
      },
      {
        id: 'col-cin-3b',
        style: 'pure',
        subject: 'MONOCHROME STUDY · ARCHIVE',
        headline: '黑白建筑暗影 · 光影习作',
        subline: '高反差灰阶版画质感，呼应纸墨留白。',
        metaLeft: '35MM SILVER',
        metaRight: 'FINAL REEL',
        imageUrl: ed('art_sculpture_gallery.jpg'),
        archiveTag: 'still',
      },
    ],
  },
];

export interface LiveResonance {
  id: string;
  category: UniverseId;
  groupId: string;
  title: string;
  cityOrScene: string;
  timeWindow: string;
  participants: number;
  poolPoints: number;
  minToActivate: number;
  milestoneNote: string;
  stubEventName: string;
  stubVenue: string;
  posterStory?: string;
  quoteLine?: string;
  idolLink?: IdolConnection;
  perks?: ScreeningPerk[];
  fanNotes?: FanMomentNote[];
  secretReel?: SecretReelMeta;
  galleryStills?: EditorialCardSpec[];
  card: EditorialCardSpec;
}

export const LIVE_RESONANCES: LiveResonance[] = [
  {
    id: 'res-shanghai-tour',
    category: 'music',
    groupId: 'grp-linlu-sh',
    title: '林鹿上海巡演夜 · 全城追光同频',
    cityOrScene: '上海 · 今晚 20:00 – 23:00',
    timeWindow: '今晚 20:00',
    participants: 3842,
    poolPoints: 18500,
    minToActivate: 1000,
    milestoneNote: '全城同频达成，每位参与者留存「上海站巡演电子票根」',
    stubEventName: '林鹿《微光》巡回演唱会 · 上海站',
    stubVenue: '梅赛德斯-奔驰文化中心 · 追光同步',
    card: BIG_STAGE_EVENTS[0].card,
  },
  {
    id: 'res-cinema-premiere',
    category: 'cinema',
    groupId: 'grp-cinema',
    title: '《花样年华》· 25 周年 4K 午夜特别场',
    cityOrScene: 'In the Mood for Love (2000) · 今夜 00:00',
    timeWindow: '今夜零点',
    participants: 4120,
    poolPoints: 16200,
    minToActivate: 600,
    milestoneNote: '零点片尾弦乐渐弱，吴哥窟树洞 00:18 未公开胶片帧静候显影',
    stubEventName: '《花样年华》25周年 · 4K 午夜特别放映',
    stubVenue: '百美汇 1 号杜比厅',
    posterStory:
      '1962 年香港潮湿幽暗的石阶巷口、柯达 5219 胶片溢出的绯红旗袍与昏黄钠灯、杜可风低机位缓慢游走的二十七次擦肩——王家卫与张叔平把未说出口的心事全留在了楼梯转角的烟雾里。',
    quoteLine: '「如果我多一张船票，你会不会跟我一起走？」',
    idolLink: {
      name: '梁朝伟 · 饰 周慕云',
      role: '王家卫作品 · 2000 戛纳最佳男演员',
      avatarUrl: ed('films/artists/tony_leung_art.jpg'),
      handwrittenNote:
        '「走廊那么窄，每次转身擦肩我都只是低头看鞋尖。直到很多年后在吴哥窟，我才听见那些没有说出口的对白。」',
      sceneTag: 'REEL 07 · 2046 室走廊',
    },
    secretReel: {
      timecode: '00:18',
      caption: '吴哥窟树洞 · 散场零点未公开胶片暗帧',
      imageUrl: ed('cinema_neon_still.jpg'),
    },
    fanNotes: [
      {
        id: 'fn-rp-1',
        author: '2046室房客',
        seat: '07排09座',
        note: '弦乐四重奏前奏一起鸡皮疙瘩就起来了，等二十五周年的大银幕等太久。',
        timeAgo: '刚刚',
      },
      {
        id: 'fn-rp-2',
        author: 'Soda35mm',
        seat: '11排04座',
        note: '今晚一定要听着片尾的 Quizás 慢慢走散场楼梯。',
        timeAgo: '9 分钟前',
      },
      {
        id: 'fn-rp-3',
        author: 'RainyHongKong',
        seat: '03排15座',
        note: '那场街灯下避雨买云吞面的戏，我看十遍还是会心一酸。',
        timeAgo: '24 分钟前',
      },
    ],
    galleryStills: [
      BIG_STAGE_EVENTS[2].card,
      {
        id: 'res-cin-still-2',
        style: 'pure',
        subject: '35MM · NIGHT CORRIDOR',
        headline: '铜锣湾夜雨巷口 · 氛围定格',
        subline: '昏黄街灯下潮湿石阶与未说出口的告别。',
        metaLeft: 'KODAK 5219',
        metaRight: '35MM STILL',
        imageUrl: ed('cinema_neon_still.jpg'),
        archiveTag: 'still',
      },
      {
        id: 'res-cin-still-3',
        style: 'pure',
        subject: '35MM · RAIN WINDOW',
        headline: '窗外雨痕与霓虹 · 档案原帧',
        subline: '隔着湿雾玻璃窗凝望城市灯火，余韵留在画外。',
        metaLeft: 'ARCHIVE STILL',
        metaRight: '4K',
        imageUrl: ed('cinema_rain_frame.jpg'),
        archiveTag: 'still',
      },
    ],
    card: BIG_STAGE_EVENTS[2].card,
  },
  {
    id: 'res-anime-premiere',
    category: 'anime',
    groupId: 'grp-anime',
    title: '《苍穹之刃》剧场版 · 跨城点映同频夜',
    cityOrScene: '东京 / 上海同步 · 周五 19:00',
    timeWindow: '周五 19:00',
    participants: 4680,
    poolPoints: 19400,
    minToActivate: 800,
    milestoneNote: '全城同步点亮暮色天台原画，留存编号特典电子票根',
    stubEventName: '剧场版《苍穹之刃》· 声优舞台挨拶直播场',
    stubVenue: '跨城二次元连线影厅',
    card: BIG_STAGE_EVENTS[4].card,
  },
  {
    id: 'res-north-london-derby',
    category: 'sport',
    groupId: 'grp-arsenal',
    title: '北伦敦德比夜 · 赛前三小时集结',
    cityOrScene: '全国球迷同步 · 周日 22:00 – 01:00',
    timeWindow: '赛前 3 小时',
    participants: 2190,
    poolPoints: 12000,
    minToActivate: 800,
    milestoneNote: '共同点亮红白德比画幅，留存本场伦敦客场与主场纪念票根',
    stubEventName: '北伦敦德比之夜 · 红白同频',
    stubVenue: '酋长球场 · 云端第十二人看台',
    card: BIG_STAGE_EVENTS[6].card,
  },
  {
    id: 'res-arena-finals',
    category: 'gaming',
    groupId: 'grp-arena',
    title: '冠军穹顶 · 2026 总决赛同频夜',
    cityOrScene: '赛事场馆与线上同步 · 周六 19:30',
    timeWindow: '决赛夜 19:30',
    participants: 5340,
    poolPoints: 21000,
    minToActivate: 800,
    milestoneNote: '开赛仪式共举同一画面，留存 2026 总决赛编号电子票根',
    stubEventName: '2026 年度冠军赛总决赛之夜',
    stubVenue: '主赛场穹顶 · 万人同步',
    card: BIG_STAGE_EVENTS[8].card,
  },
  {
    id: 'res-public-forum',
    category: 'public',
    groupId: 'grp-public',
    title: '时代人物年度演讲 · 全城读者同频夜',
    cityOrScene: '市政厅与线上同步 · 周四 20:00',
    timeWindow: '周四 20:00',
    participants: 3120,
    poolPoints: 14500,
    minToActivate: 500,
    milestoneNote: '演讲开场一刻共同显影纪念碑肖像，留存年度思想现场票根',
    stubEventName: '时代人物档案 · 年度主题演讲之夜',
    stubVenue: '大会堂礼堂 · 同步连线',
    card: BIG_STAGE_EVENTS[12].card,
  },
];

export interface OfficialChannel {
  id: string;
  name: string;
  handle: string;
  category: UniverseId;
  verifiedLabel: string;
  tagline: string;
  avatarUrl: string;
  subscriberCount: number;
  totalArchiveCount?: number;
  subCostPoints?: number;
  latestPosts: EditorialCardSpec[];
}

export const OFFICIAL_CHANNELS: OfficialChannel[] = [
  // MUSIC (2)
  {
    id: 'ch-linlu',
    name: '林鹿工作室',
    handle: 'LINLU.STUDIO',
    category: 'music',
    verifiedLabel: '官方认证工作室',
    tagline: '2026 世界巡演现场胶片、后台试音室肖像与限量亲签手稿。',
    avatarUrl: ed('fan_portrait_1.jpg'),
    subscriberCount: 42800,
    latestPosts: [BIG_STAGE_EVENTS[0].card, STAR_COLLABS[0].frames[0]],
  },
  {
    id: 'ch-vinyl',
    name: 'ANALOG SOUND 黑胶志',
    handle: 'ANALOG.33RPM',
    category: 'music',
    verifiedLabel: '独立音乐厂牌档案',
    tagline: '黑胶压片厂现场摄影、乐队试音母带切片与演出歌单珍藏。',
    avatarUrl: ed('fan_portrait_6.jpg'),
    subscriberCount: 26400,
    latestPosts: [BIG_STAGE_EVENTS[1].card, STAR_COLLABS[1].frames[0]],
  },
  // CINEMA (2 — Real-World Theatrical Posters & Cast Archives)
  {
    id: 'ch-cinema',
    name: 'A24 / 午夜放映室',
    handle: 'A24.ARCHIVE',
    category: 'cinema',
    verifiedLabel: '电影制片厂认证',
    tagline: '精选近年最受影迷珍藏的 A24 院线公映原版海报与片场 35mm 胶片实拍。',
    avatarUrl: ed('films/past_lives.jpg'),
    subscriberCount: 36500,
    totalArchiveCount: 48,
    subCostPoints: 80,
    latestPosts: [
      {
        id: 'ch-a24-past-lives',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'CELINE SONG · 2023',
        headline: '过往人生 Past Lives',
        subline: 'A24 公映原版海报 · 2023',
        metaLeft: '2023 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/past_lives.jpg'),
      },
      {
        id: 'ch-a24-moonlight',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'BARRY JENKINS · 2016',
        headline: '月光男孩 Moonlight',
        subline: '奥斯卡最佳影片 · 原版三色剧照拼接海报',
        metaLeft: '2016 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/moonlight.jpg'),
      },
      {
        id: 'ch-a24-eeaao',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'DANIELS · 2022',
        headline: '瞬息全宇宙 Everything Everywhere',
        subline: '杨紫琼领衔 · James Jean 绘制典藏公映海报',
        metaLeft: '2022 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/eeaao.jpg'),
      },
      {
        id: 'ch-a24-aftersun',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'CHARLOTTE WELLS · 2022',
        headline: '晒后假日 Aftersun',
        subline: '保罗·麦斯卡 · 1990s DV 录影带记忆',
        metaLeft: '2022 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/aftersun.jpg'),
      },
      {
        id: 'ch-a24-lady-bird',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'GRETA GERWIG · 2017',
        headline: '伯德小姐 Lady Bird',
        subline: '西尔莎·罗南 · 2002 年萨克拉门托盛夏',
        metaLeft: '2017 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/lady_bird.jpg'),
      },
      {
        id: 'ch-a24-lighthouse',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'ROBERT EGGERS · 2019',
        headline: '灯塔 The Lighthouse',
        subline: '35mm 1.19:1 黑白正色胶片典藏海报',
        metaLeft: '2019 · A24',
        metaRight: 'POSTER',
        imageUrl: ed('films/the_lighthouse.jpg'),
      },
      {
        id: 'ch-a24-still-1',
        style: 'pure',
        archiveTag: 'still',
        subject: '35MM BACKSTAGE · FILM ROLL',
        headline: '后台镜灯与胶片盒 · 片场静物',
        subline: '散场暗房前留存的 35mm 片场微光',
        metaLeft: 'SET ARCHIVE',
        metaRight: 'STILL',
        imageUrl: ed('star_backstage_film.jpg'),
      },
      {
        id: 'ch-a24-still-2',
        style: 'pure',
        archiveTag: 'still',
        subject: '35MM NEGATIVE · REEL 01',
        headline: '高架雨窗 · 35mm 原片',
        subline: '暗房扫图保留原始霓虹水汽颗粒',
        metaLeft: 'KODAK 5219',
        metaRight: 'STILL',
        imageUrl: ed('cinema_neon_still.jpg'),
      },
    ],
  },
  {
    id: 'ch-festival',
    name: '上海国际影展 · 胶片馆',
    handle: 'SIFF.CLASSICS',
    category: 'cinema',
    verifiedLabel: '影展官方馆藏',
    tagline: '收录戛纳、金棕榈与香港新浪潮传世经典公映海报及 4K 银盐修复片目。',
    avatarUrl: ed('films/in_the_mood_for_love.jpg'),
    subscriberCount: 29100,
    totalArchiveCount: 64,
    subCostPoints: 100,
    latestPosts: [
      {
        id: 'ch-siff-itmfl',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'WONG KAR-WAI · 2000',
        headline: '花样年华 In the Mood for Love',
        subline: '梁朝伟 / 张曼玉 · 25 周年 4K 修复版',
        metaLeft: '2000 · CANNES',
        metaRight: 'POSTER',
        imageUrl: ed('films/in_the_mood_for_love.jpg'),
      },
      {
        id: 'ch-siff-chungking',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'WONG KAR-WAI · 1994',
        headline: '重庆森林 Chungking Express',
        subline: '金城武 / 梁朝伟 / 王菲 · 35mm 原版海报',
        metaLeft: '1994 · HK',
        metaRight: 'POSTER',
        imageUrl: ed('films/chungking_express.jpg'),
      },
      {
        id: 'ch-siff-concubine',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'CHEN KAIGE · 1993',
        headline: '霸王别姬 Farewell My Concubine',
        subline: '张国荣 / 巩俐 / 张丰毅 · 戛纳金棕榈',
        metaLeft: '1993 · PALME D’OR',
        metaRight: 'POSTER',
        imageUrl: ed('films/farewell_my_concubine.jpg'),
      },
      {
        id: 'ch-siff-yiyi',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'EDWARD YANG · 2000',
        headline: '一一 Yi Yi',
        subline: '杨德昌 · 2000 戛纳最佳导演原版海报',
        metaLeft: '2000 · TAIPEI',
        metaRight: 'POSTER',
        imageUrl: ed('films/yi_yi.jpg'),
      },
      {
        id: 'ch-siff-dmc',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'RYUSUKE HAMAGUCHI · 2021',
        headline: '驾驶我的车 Drive My Car',
        subline: '滨口龙介 · 红色 Saab 900 与契诃夫排练场',
        metaLeft: '2021 · OSCAR',
        metaRight: 'POSTER',
        imageUrl: ed('films/drive_my_car.jpg'),
      },
      {
        id: 'ch-siff-anatomy',
        style: 'pure',
        archiveTag: 'poster',
        subject: 'JUSTINE TRIET · 2023',
        headline: '坠落的审判 Anatomy of a Fall',
        subline: '茹斯汀·特里耶 · 第 76 届戛纳金棕榈',
        metaLeft: '2023 · PALME D’OR',
        metaRight: 'POSTER',
        imageUrl: ed('films/anatomy_of_a_fall.jpg'),
      },
      {
        id: 'ch-siff-still-1',
        style: 'pure',
        archiveTag: 'still',
        subject: '35MM RAINFRAME · RESTORATION',
        headline: '窗外雨痕与霓虹 · 4K 修复帧',
        subline: '1990s 香港胶片现场湿度与玻璃光影',
        metaLeft: 'SIFF 4K',
        metaRight: 'STILL',
        imageUrl: ed('cinema_rain_frame.jpg'),
      },
      {
        id: 'ch-siff-still-2',
        style: 'pure',
        archiveTag: 'still',
        subject: 'MONOCHROME STUDY · ARCHIVE',
        headline: '银盐建筑暗影 · 策展习作',
        subline: '黑白胶片高反差光影质感档案',
        metaLeft: 'ARCHIVE STUDY',
        metaRight: 'STILL',
        imageUrl: ed('art_sculpture_gallery.jpg'),
      },
    ],
  },
  // ANIME (2)
  {
    id: 'ch-anime',
    name: '苍穹动画 / SHIBUYA',
    handle: 'SORA.ARTBOOK',
    category: 'anime',
    verifiedLabel: '原画制作委员会',
    tagline: '剧场版分镜原画、声优亲签台本及虚拟偶像涩谷孔版画集。',
    avatarUrl: ed('anime_idol_risograph.jpg'),
    subscriberCount: 39400,
    latestPosts: [BIG_STAGE_EVENTS[4].card, STAR_COLLABS[4].frames[1]],
  },
  {
    id: 'ch-shibuya-riso',
    name: '东京孔版印刷工坊',
    handle: 'RISO.TOKYO',
    category: 'anime',
    verifiedLabel: '原画出版认证',
    tagline: '限量双色孔版特绘人物志、声优纪念场刊与漫画分镜切片。',
    avatarUrl: ed('anime_hero_blade.jpg'),
    subscriberCount: 31200,
    latestPosts: [BIG_STAGE_EVENTS[5].card, STAR_COLLABS[5].frames[0]],
  },
  // SPORT (2)
  {
    id: 'ch-arsenal',
    name: '红白北伦敦档案',
    handle: 'NORTH.LONDON.FC',
    category: 'sport',
    verifiedLabel: '俱乐部文化特刊',
    tagline: '比赛日通道光影、1990s 复古球衣 Lookbook 与赛季经典时刻。',
    avatarUrl: ed('fan_portrait_2.jpg'),
    subscriberCount: 28900,
    latestPosts: [BIG_STAGE_EVENTS[6].card, STAR_COLLABS[6].frames[0]],
  },
  {
    id: 'ch-track-club',
    name: 'CHAMPIONS 田径档案',
    handle: 'TRACK.HERITAGE',
    category: 'sport',
    verifiedLabel: '耐力与冠军视觉',
    tagline: '记录赛前晨训、赛道折返瞬间与古典体育摄影集。',
    avatarUrl: ed('sport_urban_runner.jpg'),
    subscriberCount: 21500,
    latestPosts: [BIG_STAGE_EVENTS[7].card, STAR_COLLABS[7].frames[0]],
  },
  // GAMING (2)
  {
    id: 'ch-gaming',
    name: 'VALKYRIE 冠军档案',
    handle: 'VALKYRIE.ARENA',
    category: 'gaming',
    verifiedLabel: '赛事联盟与工作室',
    tagline: '世界赛选手定妆战袍、3A 大作概念原画与冠军之夜战术图鉴。',
    avatarUrl: ed('fan_portrait_5.jpg'),
    subscriberCount: 44100,
    latestPosts: [BIG_STAGE_EVENTS[8].card, STAR_COLLABS[8].frames[0]],
  },
  {
    id: 'ch-valkyrie-pro',
    name: 'APEX 选手视觉档案馆',
    handle: 'APEX.MVP',
    category: 'gaming',
    verifiedLabel: '一线战队官方',
    tagline: 'FMVP 选手备战幕后、出征走廊定格与决赛荣誉册。',
    avatarUrl: ed('gaming_cyber_hero.jpg'),
    subscriberCount: 33700,
    latestPosts: [BIG_STAGE_EVENTS[9].card, STAR_COLLABS[9].frames[0]],
  },
  // FASHION (2)
  {
    id: 'ch-maison',
    name: 'MAISON NOIR 时装屋',
    handle: 'MAISON.NOIR',
    category: 'fashion',
    verifiedLabel: '高定时装与雕塑',
    tagline: '建筑廓形大秀大片、墨镜与银饰静物摄影、美术馆雕塑联名。',
    avatarUrl: ed('fan_portrait_3.jpg'),
    subscriberCount: 31200,
    latestPosts: [STAR_COLLABS[10].frames[0], STAR_COLLABS[10].frames[1]],
  },
  {
    id: 'ch-monolith',
    name: 'MONOLITH 当代艺术空间',
    handle: 'MONOLITH.SPACE',
    category: 'fashion',
    verifiedLabel: '美术馆策展档案',
    tagline: '黑曜石当代雕塑、粗犷建筑材质研究与设计大师私房收藏。',
    avatarUrl: ed('art_sculpture_gallery.jpg'),
    subscriberCount: 22900,
    latestPosts: [BIG_STAGE_EVENTS[11].card, STAR_COLLABS[11].frames[0]],
  },
  // PUBLIC (2)
  {
    id: 'ch-public',
    name: '时代人物馆',
    handle: 'MONUMENTAL.PRESS',
    category: 'public',
    verifiedLabel: '历史与政经人物志',
    tagline: '收录政界明星经典演讲影像、时代思想家银盐肖像与重要历史时刻头版。',
    avatarUrl: ed('public_visionary_portrait.jpg'),
    subscriberCount: 27600,
    latestPosts: [BIG_STAGE_EVENTS[12].card, STAR_COLLABS[12].frames[1]],
  },
  {
    id: 'ch-civic-hall',
    name: '大会堂演说档案库',
    handle: 'CIVIC.ARCHIVE',
    category: 'public',
    verifiedLabel: '公共议题出版机构',
    tagline: '整理时代领袖重要发言原文、世纪讲台纪实底片与读者共鸣手记。',
    avatarUrl: ed('public_leader_podium.jpg'),
    subscriberCount: 24100,
    latestPosts: [BIG_STAGE_EVENTS[13].card, STAR_COLLABS[13].frames[0]],
  },
];

export interface AgentBlueprint {
  id: string;
  name: string;
  creatorHandle: string;
  isOfficial?: boolean;
  category: UniverseId;
  defaultSubject: string;
  style: EditorialStyle;
  triggers: string[];
  description: string;
  cloneCount: number;
  cadenceLabel: string;
  variants: Omit<EditorialCardSpec, 'id' | 'style' | 'subject'>[];
}

export const AGENT_BLUEPRINTS: AgentBlueprint[] = [
  // MUSIC (2)
  {
    id: 'bp-concert-mag',
    name: '巡演现场刊头星灵',
    creatorHandle: '@LINLU.ARCHIVE',
    isOfficial: true,
    category: 'music',
    defaultSubject: 'LINLU 2026 TOUR',
    style: 'magazine',
    triggers: ['巡演日程倒计时', '演出城市天气', '经典歌词'],
    description: '每早八点结合演唱会日程与当地气候，自动编排成 Vogue 式满幅大片页。',
    cloneCount: 3480,
    cadenceLabel: '每日 08:00 · 自动排版',
    variants: [
      {
        headline: '上海站 · 距离开演 3 天',
        subline: '黑夜追光已校准，梅赛德斯奔驰文化中心见。',
        metaLeft: 'ISSUE 11 · SHANGHAI',
        metaRight: '上海 · 晴 19°C',
        imageUrl: ed('star_concert_stage.jpg'),
      },
      {
        headline: '试音室里的第十二夜',
        subline: '镜前暖灯亮起时，每一句旋律重新有了轮廓。',
        metaLeft: 'ISSUE 12 · BACKSTAGE',
        metaRight: '后台胶片纪实',
        imageUrl: ed('star_backstage_film.jpg'),
      },
    ],
  },
  {
    id: 'bp-vinyl-night',
    name: '黑胶试听室歌单星灵',
    creatorHandle: '@ANALOG.33RPM',
    category: 'music',
    defaultSubject: 'NIGHT SIDE · B',
    style: 'journal',
    triggers: ['深夜循环曲目', '唱片内页注脚', '城市晚风气温'],
    description: '每晚十点精选一张实体黑胶曲目单，以点阵乐迷笔记呈现在掌心。',
    cloneCount: 2290,
    cadenceLabel: '每晚 22:00 · 乐迷手记',
    variants: [
      {
        headline: 'SIDE B · 今夜最后一曲安可',
        subline: '唱针落下第 38 分钟，把整场巡演的余韵留进眠前。',
        metaLeft: '33⅓ RPM',
        metaRight: '夜风 13°C',
        imageUrl: ed('music_vinyl_night.jpg'),
      },
    ],
  },
  // CINEMA (3)
  {
    id: 'bp-cinema-journal',
    name: '午夜片场与导演台词官',
    creatorHandle: '@MIDNIGHT.FILMS',
    isOfficial: true,
    category: 'cinema',
    defaultSubject: 'A FILM BY CHEN MO',
    style: 'cinema',
    triggers: ['精选电影对白', '每日日期戳记', '导演手记'],
    description: '将片场剧照与经典对白排成宽银幕电影海报，每天深夜准时换帧。',
    cloneCount: 4150,
    cadenceLabel: '每日深夜 22:00 更新',
    variants: [
      {
        headline: '片场散尽之后',
        subline: '镜头熄灭的走廊尽头，台本扉页仍亮着微灯。',
        metaLeft: 'REEL NO. 09',
        metaRight: 'DIRECTOR CUT',
        imageUrl: ed('star_backstage_film.jpg'),
      },
    ],
  },
  {
    id: 'bp-cinema-festival',
    name: '国际影展首映片单星灵',
    creatorHandle: '@SIFF.REEL',
    category: 'cinema',
    defaultSubject: 'CANNES CLASSICS',
    style: 'cinema',
    triggers: ['影展排片表', '35mm 修复片目', '主创映后问答'],
    description: '自动同步影展排片与导演访谈金句，以经典银盐影展海报呈上今日必看。',
    cloneCount: 2740,
    cadenceLabel: '开映日前 2 小时提醒',
    variants: [
      {
        headline: '白昼缺席 · 修复版',
        subline: '“银幕灭灯后，观众的呼吸声才是电影的最后一分钟。”',
        metaLeft: 'FESTIVAL 04',
        metaRight: '35MM RESTORED',
        imageUrl: ed('fan_portrait_3.jpg'),
      },
    ],
  },
  {
    id: 'bp-cinema-noir',
    name: '黑白作者电影 · 银盐放映员',
    creatorHandle: '@CRITERION.HOUSE',
    category: 'cinema',
    defaultSubject: 'SILVER GELATIN',
    style: 'cinema',
    triggers: ['黑胶原声配乐', '午夜场开映提醒', '作者电影金句'],
    description: '以高反差黑白摄影与琥珀铅字编目，记录每一次独自走进电影院的夜晚。',
    cloneCount: 3180,
    cadenceLabel: '每周五 23:00 推新',
    variants: [
      {
        headline: '追光之外的独白',
        subline: '空荡影厅最后一束光柱下，时间突然慢了半拍。',
        metaLeft: 'PROGRAM 07',
        metaRight: '35MM ARCHIVE',
        imageUrl: ed('fan_portrait_5.jpg'),
      },
    ],
  },
  // ANIME (2)
  {
    id: 'bp-anime-riso',
    name: '东京原画孔版星灵',
    creatorHandle: '@SORA.ARTBOOK',
    isOfficial: true,
    category: 'anime',
    defaultSubject: '苍穹之刃 · 角色档案',
    style: 'pixel',
    triggers: ['番剧更新日历', '角色名台词', '声优生日纪念'],
    description: '把剧场版原画与声优寄语排印为东京画集式网点版画，更新日准时显影。',
    cloneCount: 3920,
    cadenceLabel: '每周更新日 · 自动显影',
    variants: [
      {
        headline: '暮色天台 · 最终章开启前夜',
        subline: '即使穿越无数平行世界，也依然认得那道并肩的剪影。',
        metaLeft: 'ARTBOOK 07',
        metaRight: 'TOKYO RISO',
        imageUrl: ed('anime_hero_blade.jpg'),
      },
      {
        headline: '涩谷孔版 · 双色网点特绘',
        subline: '朱红与墨黑双色孔版叠印出只属于同担的限定原画。',
        metaLeft: 'SHIBUYA EDITION',
        metaRight: 'RISO EDITION',
        imageUrl: ed('anime_idol_risograph.jpg'),
      },
    ],
  },
  {
    id: 'bp-anime-soundtrack',
    name: '剧场版特典台本星灵',
    creatorHandle: '@RISO.TOKYO',
    category: 'anime',
    defaultSubject: 'SPECIAL SCRIPT',
    style: 'broadsheet',
    triggers: ['经典名台词', '角色纪念日', '东京场刊编号'],
    description: '高反差双色漫画原画与编目台本文字并置，重现翻阅日本原画场刊的仪式感。',
    cloneCount: 2810,
    cadenceLabel: '每日早间 · 原画刊行',
    variants: [
      {
        headline: '赤夜都市 · 声优寄语特刊',
        subline: '“献给每一位在深夜仍然相信羁绊的人。”',
        metaLeft: 'SCRIPT VOL. 07',
        metaRight: 'TOKYO EDITION',
        imageUrl: ed('anime_idol_risograph.jpg'),
      },
    ],
  },
  // SPORT (2)
  {
    id: 'bp-derby-matchday',
    name: '赛场特刊战报星灵',
    creatorHandle: '@NORTH.LONDON',
    isOfficial: true,
    category: 'sport',
    defaultSubject: 'ARSENAL MATCHDAY',
    style: 'matchday',
    triggers: ['赛前 2 小时首发', '赛后比分头条', '伦敦实时天气'],
    description: '高对比暗房赛场排版，比赛日自动切换红白通道大片与赛后头条。',
    cloneCount: 2890,
    cadenceLabel: '比赛日自动显影',
    variants: [
      {
        headline: '北伦敦德比 · 通道已开启',
        subline: '九十分钟的红白荣耀，从这一步踏入草皮开始。',
        metaLeft: 'MATCHWEEK 14',
        metaRight: '伦敦 · 微雨 10°C',
        imageUrl: ed('football_derby_tunnel.jpg'),
      },
      {
        headline: '复古看台 · 1994 纪念刊',
        subline: '把黄金年代的红白格调穿行于今日街头。',
        metaLeft: 'HERITAGE 94',
        metaRight: 'LONDON STREET',
        imageUrl: ed('football_pitch_heritage.jpg'),
      },
    ],
  },
  {
    id: 'bp-track-club',
    name: '冠军晨训配速特刊星灵',
    creatorHandle: '@TRACK.HERITAGE',
    category: 'sport',
    defaultSubject: 'CHAMPIONS PACE',
    style: 'magazine',
    triggers: ['大赛倒计时', '晨间气温', '运动格言'],
    description: '每日清晨伴随城市天气与大赛日程显影，陪你与心仪运动员保持同一份自律。',
    cloneCount: 2140,
    cadenceLabel: '每日 07:00 · 晨训同步',
    variants: [
      {
        headline: '清晨七点 · 迈出今日第一步',
        subline: '专注步频与呼吸，直到站上最耀眼的领奖台。',
        metaLeft: 'TRACK 07',
        metaRight: '晨间 14°C',
        imageUrl: ed('sport_urban_runner.jpg'),
      },
    ],
  },
  // GAMING (2)
  {
    id: 'bp-gaming-hud',
    name: '赛场风云 · 战术战报星灵',
    creatorHandle: '@VALKYRIE.ARENA',
    isOfficial: true,
    category: 'gaming',
    defaultSubject: 'FINALS EDITION',
    style: 'matchday',
    triggers: ['重要决赛倒计时', '高光语录', '战队首发阵容'],
    description: '克制的工业坐标框结合冠军选手背影与追光特写，赛点到来即刻显影。',
    cloneCount: 2780,
    cadenceLabel: '大赛日自动切换',
    variants: [
      {
        headline: '穹顶之下，迎接决赛终章',
        subline: '孤光投射的舞台中央，所有沉默都会听见回响。',
        metaLeft: 'FINALS 2026',
        metaRight: 'MAIN ARENA',
        imageUrl: ed('esports_arena_champion.jpg'),
      },
      {
        headline: '决赛通道 · 琥珀追光特写',
        subline: '追光穿透暗场烟雾，记录出征前最后一秒的沉着。',
        metaLeft: 'HERO FILE 01',
        metaRight: 'CONCEPT ART',
        imageUrl: ed('gaming_cyber_hero.jpg'),
      },
    ],
  },
  {
    id: 'bp-gaming-mvp',
    name: 'FMVP 出征定妆星灵',
    creatorHandle: '@APEX.MVP',
    category: 'gaming',
    defaultSubject: 'APEX SPOTLIGHT',
    style: 'pixel',
    triggers: ['关键赛点提示', '选手采访金句', '夺冠纪念番号'],
    description: '以精密 HUD 线框装裱偶像选手聚光侧影，每个赛季重要战役准时亮起。',
    cloneCount: 2190,
    cadenceLabel: '赛点时刻 · 即时显影',
    variants: [
      {
        headline: '决胜局前 · 定格专注侧影',
        subline: '“站在台上，只看下一波团战与身边的队友。”',
        metaLeft: 'MVP ARCHIVE',
        metaRight: 'HUD 2026',
        imageUrl: ed('gaming_cyber_hero.jpg'),
      },
    ],
  },
  // FASHION (2)
  {
    id: 'bp-runway-polaroid',
    name: '高定秀场拍立得',
    creatorHandle: '@MAISON.NOIR',
    isOfficial: true,
    category: 'fashion',
    defaultSubject: 'MAISON NOIR',
    style: 'polaroid',
    triggers: ['时装周秀场季刊', '造型编号'],
    description: '大留白纯白相纸，让高定廓形摄影与银饰雕塑静物在随身画布上呼吸。',
    cloneCount: 2640,
    cadenceLabel: '每周精选 Look',
    variants: [
      {
        headline: 'LOOK 01 · 黑色廓形大衣',
        subline: '建筑投影里站立的身影，保持绝对安静与锋利。',
        metaLeft: 'FW 2026',
        metaRight: 'ATELIER STUDY',
        imageUrl: ed('fashion_couture_model.jpg'),
      },
      {
        headline: 'STILL LIFE · 洞石与黑曜石',
        subline: '太阳穿过斜窗照在纯银链条与哑光镜框上。',
        metaLeft: 'OBJECT 04',
        metaRight: 'MATERIAL STUDY',
        imageUrl: ed('fashion_jewelry_closeup.jpg'),
      },
    ],
  },
  {
    id: 'bp-gallery-sculpture',
    name: '当代雕塑策展手记星灵',
    creatorHandle: '@MONOLITH.SPACE',
    category: 'fashion',
    defaultSubject: 'MONOLITH CURATION',
    style: 'journal',
    triggers: ['美术馆特展日历', '策展人笔记', '作品编号'],
    description: '收录设计大师与当代艺术家的雕塑装置，为日常赋予美术馆级留白秩序。',
    cloneCount: 1980,
    cadenceLabel: '每周策展精选',
    variants: [
      {
        headline: '黑曜石与镜面铬 · 馆藏第壹号',
        subline: '在绝对寂静的白色展厅里，光线自行完成雕塑。',
        metaLeft: 'GALLERY 01',
        metaRight: 'CONTEMPORARY',
        imageUrl: ed('art_sculpture_gallery.jpg'),
      },
    ],
  },
  // PUBLIC (2)
  {
    id: 'bp-public-press',
    name: '时代人物头版星灵',
    creatorHandle: '@MONUMENTAL.PRESS',
    isOfficial: true,
    category: 'public',
    defaultSubject: '时代人物志 · HISTORIC',
    style: 'broadsheet',
    triggers: ['重要演讲摘录', '历史今日档案', '人物传记金句'],
    description: '复古报刊栏线搭配银盐人物肖像，每天清晨呈上一句推动时代的演讲金句。',
    cloneCount: 2510,
    cadenceLabel: '每日 07:30 · 头版刊行',
    variants: [
      {
        headline: '在历史转折处，听见清晰的声音',
        subline: '“真正的远见，是在无人看清前路时依然笃定前行。”',
        metaLeft: 'PRESS VOL. 18',
        metaRight: 'HISTORIC SPEECH',
        imageUrl: ed('public_leader_podium.jpg'),
      },
      {
        headline: '大会堂演讲 · 银盐纪实特刊',
        subline: '历经岁月冲刷，演讲台上那一刻的信念依然清晰掷地有声。',
        metaLeft: 'ARCHIVE NO. 09',
        metaRight: 'MONOCLE STUDY',
        imageUrl: ed('public_visionary_portrait.jpg'),
      },
    ],
  },
  {
    id: 'bp-public-manifesto',
    name: '公共思想者引语特刊',
    creatorHandle: '@CIVIC.ARCHIVE',
    category: 'public',
    defaultSubject: 'CIVIC CHRONICLE',
    style: 'magazine',
    triggers: ['世纪论坛直播', '政策思潮简报', '历史年份索引'],
    description: '庄严的纪念碑级人物摄影结合典雅宋楷社论，时刻提醒宏阔格局与公共理想。',
    cloneCount: 1890,
    cadenceLabel: '每周精选演说',
    variants: [
      {
        headline: '跨越周期的公共回答',
        subline: '礼堂高柱之间，冷静与远见本身即是鼓舞人心的力量。',
        metaLeft: 'CIVIC VOL. 26',
        metaRight: 'ARCHIVE PRESS',
        imageUrl: ed('public_visionary_portrait.jpg'),
      },
    ],
  },
];

export interface FanGroup {
  id: string;
  name: string;
  category: UniverseId;
  memberCount: number;
  tagline: string;
  badgeText: string;
  coverUrl: string;
  recentNotes: { author: string; time: string; message: string }[];
}

export const FAN_GROUPS: FanGroup[] = [
  // MUSIC (2)
  {
    id: 'grp-linlu-sh',
    name: '林鹿 · 现场摄影同担社',
    category: 'music',
    memberCount: 6420,
    tagline: '交换巡演胶片卡、散场后面对面碰一碰交友、同步点亮安可瞬间。',
    badgeText: '今晚 20:00 现场同频',
    coverUrl: ed('star_concert_stage.jpg'),
    recentNotes: [
      { author: '奶芙朵朵', time: '12分钟前', message: '今晚八点一起把舞台追光那张停驻在手心，外场集合碰一碰！' },
      { author: '橘子汽水', time: '1小时前', message: '多了一张《试音室后台》珍藏卡，换一张巡演上海站限定款～' },
    ],
  },
  {
    id: 'grp-vinyl-club',
    name: '33⅓ 黑胶与后台档案社',
    category: 'music',
    memberCount: 3890,
    tagline: '独立乐队彩排试音摄影分享、巡演实体黑胶交换与音乐节搭子集结。',
    badgeText: '黑胶试听夜招募',
    coverUrl: ed('music_vinyl_night.jpg'),
    recentNotes: [
      { author: '亚麻潮汐', time: '28分钟前', message: '刚听完《微光》黑胶 B 面，这张录音室唱盘图配歌单绝了！' },
    ],
  },
  // CINEMA (2)
  {
    id: 'grp-cinema',
    name: '午夜银幕影迷会',
    category: 'cinema',
    memberCount: 5180,
    tagline: '分享独立电影胶片剧照、影展电子票根交换与零点首映同频。',
    badgeText: '今夜 00:00 首映显影',
    coverUrl: ed('fan_portrait_5.jpg'),
    recentNotes: [
      { author: '余烬小筑', time: '18分钟前', message: '《午夜回声》导演剪辑版今晚零点同步显影，票根记得留好！' },
    ],
  },
  {
    id: 'grp-director-cut',
    name: '35mm 作者电影研习社',
    category: 'cinema',
    memberCount: 3420,
    tagline: '国际影展抢票攻略、导演分镜笔记交流与胶片修复版剧照珍藏。',
    badgeText: '影展修复单元',
    coverUrl: ed('fan_portrait_2.jpg'),
    recentNotes: [
      { author: '橘子汽水', time: '45分钟前', message: '《旧砖巷的告别》4K 修复海报太干净了，已设为背屏每日放映。' },
    ],
  },
  // ANIME (2)
  {
    id: 'grp-anime',
    name: '苍穹天台 · 原画同担社',
    category: 'anime',
    memberCount: 7210,
    tagline: '集换剧场版特典卡面、声优签绘同好交流与跨城点映团建。',
    badgeText: '周五 19:00 剧场版同频',
    coverUrl: ed('anime_hero_blade.jpg'),
    recentNotes: [
      { author: '星野琉璃', time: '9分钟前', message: '刚抽到涩谷孔版印刷特绘版那枚，有人用天台银发主角卡换吗？' },
    ],
  },
  {
    id: 'grp-shibuya-riso',
    name: '涩谷 RISO 特典交换角',
    category: 'anime',
    memberCount: 4650,
    tagline: '聚焦日漫原画集、声优见面会票根与双色丝网印限定谷子互换。',
    badgeText: '孔版限定特典交换',
    coverUrl: ed('anime_idol_risograph.jpg'),
    recentNotes: [
      { author: '白夜拾光', time: '32分钟前', message: '把朱红网点版印成了美术棉纸拍立得，和原画色泽完全一致！' },
    ],
  },
  // SPORT (2)
  {
    id: 'grp-arsenal',
    name: '红白北伦敦营',
    category: 'sport',
    memberCount: 4890,
    tagline: '德比夜前线看台集结、复古球衣 Lookbook 交流与看球聚会约伴。',
    badgeText: '德比夜备战中',
    coverUrl: ed('football_derby_tunnel.jpg'),
    recentNotes: [
      { author: '海布里老邮差', time: '35分钟前', message: '94 年复古针织款新上传了，直接去「星灵」领养同款特刊！' },
    ],
  },
  {
    id: 'grp-track-club',
    name: '破晓赛道 · 冠军支持者联盟',
    category: 'sport',
    memberCount: 3180,
    tagline: '马拉松与田径明星赛程同频、清晨跑团碰一碰打卡与赛季档案收藏。',
    badgeText: '晨训 07:00 同频',
    coverUrl: ed('sport_urban_runner.jpg'),
    recentNotes: [
      { author: '晨风配速', time: '1小时前', message: '今天早七点换上了高架桥晨练封面，跟主队一起进入比赛周。' },
    ],
  },
  // GAMING (2)
  {
    id: 'grp-arena',
    name: '冠军穹顶 · 战队应援盟',
    category: 'gaming',
    memberCount: 6850,
    tagline: '总决赛观赛同步举牌、选手定妆战袍集卡与赛事高光记录。',
    badgeText: '周六 19:30 决赛之夜',
    coverUrl: ed('esports_arena_champion.jpg'),
    recentNotes: [
      { author: '松烟半夏', time: '24分钟前', message: '已换上决赛主舞台背影卡面，周六七点半准时线上同频！' },
    ],
  },
  {
    id: 'grp-gaming-lore',
    name: 'APEX 选手前线应援站',
    category: 'gaming',
    memberCount: 4920,
    tagline: '赛前通道选手定妆照交换、线下观赛影院碰一碰交友与战术盘点。',
    badgeText: '决赛赛点集结',
    coverUrl: ed('gaming_cyber_hero.jpg'),
    recentNotes: [
      { author: '零点指挥官', time: '16分钟前', message: '琥珀追光那张选手侧影太帅了，全站粉丝都在换同款 HUD 封面！' },
    ],
  },
  // FASHION (2)
  {
    id: 'grp-maison',
    name: '黑色廓形 · 时装与雕塑社',
    category: 'fashion',
    memberCount: 3340,
    tagline: '秀场街拍分享、当代雕塑收藏交换与极简摄影构图讨论。',
    badgeText: 'FW26 时装周特辑',
    coverUrl: ed('fashion_couture_model.jpg'),
    recentNotes: [
      { author: '晚风轻语', time: '2小时前', message: '把美术馆那尊黑曜石雕塑印成了桌面立牌，建筑感超绝。' },
    ],
  },
  {
    id: 'grp-atelier-glass',
    name: 'MONOLITH 器物与秀场沙龙',
    category: 'fashion',
    memberCount: 2740,
    tagline: '关注先锋设计师配饰、独立艺术展导览与高定季刊画册共创。',
    badgeText: '当代雕塑特展中',
    coverUrl: ed('fashion_jewelry_closeup.jpg'),
    recentNotes: [
      { author: '素石工作室', time: '50分钟前', message: '洞石纹理与纯银链那帧在纸墨质感下细节惊人。' },
    ],
  },
  // PUBLIC (2)
  {
    id: 'grp-public',
    name: '时代演讲与人物研读社',
    category: 'public',
    memberCount: 4120,
    tagline: '汇聚政界明星与时代远见者支持者，交换压印头版语录卡与线下对谈门票。',
    badgeText: '周四 20:00 年度演讲',
    coverUrl: ed('public_leader_podium.jpg'),
    recentNotes: [
      { author: '长安街读者', time: '40分钟前', message: '这期银盐肖像头版的排版太经典了，已印成棉纸拍立得夹在书里。' },
    ],
  },
  {
    id: 'grp-press-readers',
    name: '大会堂人物档案共读会',
    category: 'public',
    memberCount: 2980,
    tagline: '聚焦历史关键讲话实录、公共思想论坛联线与新闻纪实底片交换。',
    badgeText: '年度人物档案特刊',
    coverUrl: ed('public_visionary_portrait.jpg'),
    recentNotes: [
      { author: '钟鼓楼书店', time: '1小时前', message: '已设定公共人物头版星灵，每天早七点半自动呈上一句演说名言。' },
    ],
  },
];

export interface FriendSeed {
  id: string;
  handle: string;
  nickname: string;
  avatarUrl: string;
  pairedAt: string;
  metAt: string;
  sharedLove: string;
}

export const SEED_FRIENDS: FriendSeed[] = [
  {
    id: 'fr-1',
    handle: '奶芙朵朵#5563',
    nickname: '奶芙朵朵',
    avatarUrl: ed('fan_portrait_1.jpg'),
    pairedAt: '11月18日 碰一碰',
    metAt: '上海 · 微光巡演场外',
    sharedLove: '林鹿 · 35mm 后台胶片',
  },
  {
    id: 'fr-2',
    handle: '海布里#1886',
    nickname: '海布里老邮差',
    avatarUrl: ed('fan_portrait_2.jpg'),
    pairedAt: '11月20日 碰一碰',
    metAt: '静安看球夜',
    sharedLove: '阿森纳 · 复古看台穿搭',
  },
  {
    id: 'fr-3',
    handle: '晚风轻语#9182',
    nickname: '晚风轻语',
    avatarUrl: ed('fan_portrait_3.jpg'),
    pairedAt: '11月22日 碰一碰',
    metAt: '当代艺术双年展',
    sharedLove: 'MAISON NOIR · 建筑摄影',
  },
  {
    id: 'fr-4',
    handle: '橘子汽水#2044',
    nickname: '橘子汽水',
    avatarUrl: ed('fan_portrait_4.jpg'),
    pairedAt: '11月23日 碰一碰',
    metAt: '午夜独立影展',
    sharedLove: '电影《午夜回声》· 影评',
  },
  {
    id: 'fr-5',
    handle: '松烟半夏#3011',
    nickname: '松烟半夏',
    avatarUrl: ed('fan_portrait_5.jpg'),
    pairedAt: '11月24日 碰一碰',
    metAt: '决赛观赛现场',
    sharedLove: '冠军赛 · 战队应援',
  },
  {
    id: 'fr-6',
    handle: '亚麻潮汐#4477',
    nickname: '亚麻潮汐',
    avatarUrl: ed('fan_portrait_6.jpg'),
    pairedAt: '11月25日 碰一碰',
    metAt: '巡演安可散场后',
    sharedLove: '音乐现场 · 黑白摄影',
  },
];

export interface SwapMarketItem {
  id: string;
  ownerNickname: string;
  ownerAvatar: string;
  lookingFor: string;
  rarity: CardRarity;
  serial: string;
  card: EditorialCardSpec;
}

export const SWAP_MARKET_CARDS: SwapMarketItem[] = [
  {
    id: 'swap-m1',
    ownerNickname: '海布里老邮差',
    ownerAvatar: ed('fan_portrait_2.jpg'),
    lookingFor: '林鹿试音室后台或电影首映剧照卡',
    rarity: 'gold',
    serial: 'NO. 042 / 100',
    card: {
      id: 'swap-c1',
      style: 'pure',
      subject: 'NORTH LONDON 94',
      headline: '旧砖墙红白针织 · 典藏版',
      subline: '黄昏砖墙前的九十年代伦敦看台记忆。',
      metaLeft: 'ARCHIVE 94',
      metaRight: 'GOLD EDITION',
      imageUrl: ed('football_pitch_heritage.jpg'),
      serial: 'NO. 042 / 100',
    },
  },
  {
    id: 'swap-m2',
    ownerNickname: '晚风轻语',
    ownerAvatar: ed('fan_portrait_3.jpg'),
    lookingFor: '任意演唱会主舞台或剧场版原画卡',
    rarity: 'rare',
    serial: 'NO. 067 / 200',
    card: {
      id: 'swap-c2',
      style: 'pure',
      subject: 'MONOLITH GALLERY',
      headline: '黑曜石与拉丝铬当代雕塑',
      subline: '美术馆聚光灯下凝固的黑银曲线。',
      metaLeft: 'SCULPTURE 01',
      metaRight: 'SILVER EDITION',
      imageUrl: ed('art_sculpture_gallery.jpg'),
      serial: 'NO. 067 / 200',
    },
  },
  {
    id: 'swap-m3',
    ownerNickname: '橘子汽水',
    ownerAvatar: ed('fan_portrait_4.jpg'),
    lookingFor: '时代人物压印头版或墨镜静物研究',
    rarity: 'secret',
    serial: 'NO. 011 / 100',
    card: {
      id: 'swap-c3',
      style: 'pure',
      subject: 'SHIBUYA RISO',
      headline: '涩谷孔版印刷特绘版 · 银发剪影',
      subline: '东京双色孔版限定番号收藏版。',
      metaLeft: 'KEY ART 02',
      metaRight: 'SIGNED SECRET',
      imageUrl: ed('anime_idol_risograph.jpg'),
      serial: 'NO. 011 / 100',
    },
  },
];

export interface VaultCard {
  id: string;
  seriesTitle: string;
  creatorLabel: string;
  rarity: CardRarity;
  serial?: string;
  sealed: boolean;
  swappable?: boolean;
  acquiredAt: string;
  card: EditorialCardSpec;
}

export const INITIAL_VAULT_CARDS: VaultCard[] = [
  {
    id: 'vault-sealed-1',
    seriesTitle: '《微光后台》35mm 限量盲盒',
    creatorLabel: '林鹿工作室',
    rarity: 'secret',
    serial: 'NO. 009 / 100',
    sealed: true,
    acquiredAt: '刚刚获得',
    card: {
      id: 'vc-s1',
      style: 'pure',
      subject: '林鹿工作室 · 35MM BACKSTAGE',
      headline: '后台镜灯与监听耳机',
      subline: '致陪我走过整轮世界巡演的你，愿今夜依然有微光相随。',
      metaLeft: '2026.11.26',
      metaRight: 'SIGNED EDITION',
      imageUrl: ed('star_backstage_film.jpg'),
      serial: 'NO. 009 / 100',
    },
  },
  {
    id: 'vault-1',
    seriesTitle: '《追光时刻》巡演典藏',
    creatorLabel: '林鹿工作室',
    rarity: 'gold',
    serial: 'NO. 018 / 120',
    sealed: false,
    swappable: true,
    acquiredAt: '2 天前显影',
    card: {
      id: 'vc-1',
      style: 'pure',
      subject: 'LINLU 2026 TOUR',
      headline: '上海站 · 黑色褶皱礼服与光束',
      subline: '主舞台光束穿透暗场的那一刻。',
      metaLeft: '2026.11.24',
      metaRight: 'ATELIER GOLD',
      imageUrl: ed('star_concert_stage.jpg'),
      serial: 'NO. 018 / 120',
    },
  },
  {
    id: 'vault-2',
    seriesTitle: '《午夜回声》35mm 首映集',
    creatorLabel: '午夜放映室',
    rarity: 'rare',
    serial: 'NO. 054 / 200',
    sealed: false,
    acquiredAt: '4 天前显影',
    card: {
      id: 'vc-2',
      style: 'pure',
      subject: 'MIDNIGHT ECHO FILM',
      headline: '雨窗与绯红风衣剧照',
      subline: '城市夜色与窗上雨滴交织的银幕经典帧。',
      metaLeft: 'REEL 02',
      metaRight: 'SILVER EDITION',
      imageUrl: ed('cinema_neon_still.jpg'),
      serial: 'NO. 054 / 200',
    },
  },
  {
    id: 'vault-3',
    seriesTitle: '《MAISON NOIR》FW26 秀场图鉴',
    creatorLabel: 'MAISON NOIR',
    rarity: 'common',
    serial: 'NO. 112 / 300',
    sealed: false,
    swappable: true,
    acquiredAt: '1 周前显影',
    card: {
      id: 'vc-3',
      style: 'pure',
      subject: 'MAISON NOIR FW26',
      headline: '混凝土光影 · LOOK 01',
      subline: '上海时装周建筑秀场压轴造型摄影。',
      metaLeft: 'FW 2026',
      metaRight: 'ARCHIVAL EDITION',
      imageUrl: ed('fashion_couture_model.jpg'),
      serial: 'NO. 112 / 300',
    },
  },
];

export interface EventStub {
  id: string;
  eventName: string;
  venueOrScene: string;
  dateLabel: string;
  participantNumber: number;
  accent: string;
  card: EditorialCardSpec;
}

export const INITIAL_STUBS: EventStub[] = [
  {
    id: 'stub-1',
    eventName: '林鹿《微光》巡演上海站 · 安可预热夜',
    venueOrScene: '梅赛德斯-奔驰文化中心 · 追光同步',
    dateLabel: '2026.11.15',
    participantNumber: 1402,
    accent: '#C81E1E',
    card: BIG_STAGE_EVENTS[0].card,
  },
  {
    id: 'stub-2',
    eventName: '北伦敦客场零封之夜 · 看台同步',
    venueOrScene: '红白北伦敦营',
    dateLabel: '2026.11.08',
    participantNumber: 688,
    accent: '#0B0B0B',
    card: BIG_STAGE_EVENTS[6].card,
  },
];

export interface InboxArrival {
  id: string;
  sourceLabel: string;
  sourceKind: 'agent' | 'star' | 'friend';
  arrivedAt: string;
  note?: string;
  seen: boolean;
  card: EditorialCardSpec;
}

export const INITIAL_INBOX: InboxArrival[] = [
  {
    id: 'inb-1',
    sourceLabel: '巡演现场刊头星灵 · 每日送达',
    sourceKind: 'agent',
    arrivedAt: '今早 08:00',
    note: '上海站进入最后三天倒计时，天气晴朗温和。',
    seen: false,
    card: BIG_STAGE_EVENTS[0].card,
  },
  {
    id: 'inb-2',
    sourceLabel: '奶芙朵朵 · 悄悄送给你的画面',
    sourceKind: 'friend',
    arrivedAt: '2 小时前',
    note: '刚收到剧场版《苍穹之刃》暮色天台原画，超级酷！',
    seen: false,
    card: BIG_STAGE_EVENTS[4].card,
  },
  {
    id: 'inb-3',
    sourceLabel: '午夜放映室 · 首映预告帧',
    sourceKind: 'star',
    arrivedAt: '昨天',
    note: '《午夜回声》导演剪辑版今夜零点开放显影。',
    seen: true,
    card: BIG_STAGE_EVENTS[2].card,
  },
];

export interface GoodieItem {
  id: string;
  shelf: 'agent' | 'digital' | 'physical';
  title: string;
  subtitle: string;
  pricePoints: number;
  badge: string;
  imageUrl: string;
  actionType: 'unlock_slot' | 'unlock_styles' | 'unlock_schedule' | 'blind_box' | 'physical_print';
  seriesTitle?: string;
  sampleCard?: EditorialCardSpec;
}

export const GOODIES_CATALOG: GoodieItem[] = [
  {
    id: 'gd-slot',
    shelf: 'agent',
    title: '扩展星灵席位 +1',
    subtitle: '同时陪伴你的星灵上限永久增加 1 个，兼顾更多演出、电影与赛场。',
    pricePoints: 200,
    badge: 'SLOT UPGRADE',
    imageUrl: ed('star_backstage_film.jpg'),
    actionType: 'unlock_slot',
  },
  {
    id: 'gd-styles',
    shelf: 'agent',
    title: '高定杂志与报刊排版全集',
    subtitle: '解锁全部六款美术馆级纸墨版式、等宽编目栏线与朱红番号印章。',
    pricePoints: 120,
    badge: 'EDITORIAL PACK',
    imageUrl: ed('fashion_jewelry_closeup.jpg'),
    actionType: 'unlock_styles',
  },
  {
    id: 'gd-schedule',
    shelf: 'agent',
    title: '30 天清晨自动显影礼券',
    subtitle: '每天早八点准时把最新一帧英雄/人物头版排好放入「此刻」，醒来即赏。',
    pricePoints: 150,
    badge: 'AUTO DAILY',
    imageUrl: ed('public_visionary_portrait.jpg'),
    actionType: 'unlock_schedule',
  },
  {
    id: 'gd-box-linlu',
    shelf: 'digital',
    title: '《微光后台》35mm 限量盲盒',
    subtitle: '林鹿工作室限量 100 枚底片，长按显影揭晓亲签与专属番号。',
    pricePoints: 300,
    badge: 'LIMITED 100',
    imageUrl: ed('star_backstage_film.jpg'),
    actionType: 'blind_box',
    seriesTitle: '《微光后台》35mm 限量盲盒',
    sampleCard: {
      id: 'box-linlu-sample',
      style: 'pure',
      subject: '林鹿工作室 · 35MM',
      headline: '试音室暖灯侧影 · 典藏帧',
      subline: '35mm 模拟胶片暗房显影出品。',
      metaLeft: '2026.11',
      metaRight: 'ARCHIVE EDITION',
      imageUrl: ed('star_backstage_film.jpg'),
    },
  },
  {
    id: 'gd-box-anime',
    shelf: 'digital',
    title: '《苍穹之刃》东京原画盲盒',
    subtitle: '含剧场版天台原画与涩谷孔版印刷特绘限定枚，显影揭晓编号。',
    pricePoints: 320,
    badge: 'ARTBOOK 100',
    imageUrl: ed('anime_hero_blade.jpg'),
    actionType: 'blind_box',
    seriesTitle: '《苍穹之刃》东京原画盲盒',
    sampleCard: {
      id: 'box-anime-sample',
      style: 'pure',
      subject: 'BLADE OF THE SKY',
      headline: '暮色天台 · 原画限定枚',
      subline: '东京画集孔版网点特别制作。',
      metaLeft: 'CHAPTER 07',
      metaRight: 'TOKYO ARTBOOK',
      imageUrl: ed('anime_hero_blade.jpg'),
    },
  },
  {
    id: 'gd-box-cinema',
    shelf: 'digital',
    title: '《白昼缺席》35mm 首映胶片盲盒',
    subtitle: '午夜放映室正版授权剧照，显影揭晓银盐或琥珀隐藏番号。',
    pricePoints: 350,
    badge: 'PREMIERE EDITION',
    imageUrl: ed('fan_portrait_3.jpg'),
    actionType: 'blind_box',
    seriesTitle: '《白昼缺席》35mm 首映胶片盲盒',
    sampleCard: {
      id: 'box-cin-sample',
      style: 'cinema',
      subject: 'MIDNIGHT FILMS',
      headline: '追光之外的独白',
      subline: '来自导演剪辑版胶片母带扫描。',
      metaLeft: 'PREMIERE',
      metaRight: 'DIRECTOR EDITION',
      imageUrl: ed('fan_portrait_5.jpg'),
    },
  },
  {
    id: 'gd-phys-polaroid',
    shelf: 'physical',
    title: '一键印成 · 美术棉纸拍立得（3张）',
    subtitle: '任选一张你收藏的明星大片或自制作品，310g 德国进口美术纸实印寄出。',
    pricePoints: 450,
    badge: 'FINE PRINT',
    imageUrl: ed('fashion_couture_model.jpg'),
    actionType: 'physical_print',
  },
  {
    id: 'gd-phys-standee',
    shelf: 'physical',
    title: '一键印成 · 洞石纹理金属框桌面画',
    subtitle: '把你最爱的限定编号画面变成书桌或床头的美术馆级摆件。',
    pricePoints: 680,
    badge: 'OBJECT EDITION',
    imageUrl: ed('art_sculpture_gallery.jpg'),
    actionType: 'physical_print',
  },
  {
    id: 'gd-phys-badge',
    shelf: 'physical',
    title: '定制黑银质感随身挂牌 / 吧唧',
    subtitle: '哑光蚀刻金属边缘搭配细纹纸面印刷，完美融入日常包袋穿搭。',
    pricePoints: 520,
    badge: 'ATELIER MERCH',
    imageUrl: ed('fashion_jewelry_closeup.jpg'),
    actionType: 'physical_print',
  },
];

export const RANDOM_NEW_FRIENDS = [
  { nickname: '晴空微风', metAt: '刚才面对面碰一碰', sharedLove: '音乐巡演 · 现场胶片', avatarUrl: ed('fan_portrait_1.jpg') },
  { nickname: '伦敦看台', metAt: '刚才面对面碰一碰', sharedLove: '红白俱乐部 · 复古穿搭', avatarUrl: ed('fan_portrait_2.jpg') },
  { nickname: '午夜胶片', metAt: '刚才面对面碰一碰', sharedLove: '独立影展 · 建筑摄影', avatarUrl: ed('fan_portrait_3.jpg') },
];
