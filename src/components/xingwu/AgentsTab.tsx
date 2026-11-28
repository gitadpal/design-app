import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Mic,
  RefreshCw,
  Send,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  AGENT_BLUEPRINTS,
  getUniverseProfile,
  type AgentBlueprint,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  AGENT_CADENCE_PLANS,
  nudgeAgentTaste,
  regenerateAgentCard,
  removeAgent,
  sendCardToFriend,
  subscribeDarkroomRoll,
  updateAgentIntent,
  type AgentCadence,
  type AgentCompanion,
  type TasteNudgeId,
  type XingwuState,
} from '../../data/xingwuStore';
import {
  renderEditorialCard,
  renderSharePoster,
  type EditorialCardSpec,
} from '../../lib/editorialCanvas';
import { EditorialCardView } from './EditorialCardView';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';

interface AgentsTabProps {
  state: XingwuState;
  authenticated: boolean;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  onRequireLogin: () => void;
  onOpenNowSheet: () => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
  onGoToResonate?: () => void;
}

interface MoodSeed {
  id: string;
  label: string;
  intent: string;
  thumbUrl: string;
  blueprintId?: string;
}

type ProofToneChoice = 'mix' | 'pure' | 'quote' | 'mono';

interface ProofRefinement {
  subjects: string[];
  tone: ProofToneChoice;
  focus: string[];
  shuffleSeed: number;
}

interface ProofDraft {
  intentText: string;
  displayTitle: string;
  shortLabel: string;
  blueprintId?: string;
  watchSummary: string;
  frames: EditorialCardSpec[];
}

const ed = (file: string) => `${import.meta.env.BASE_URL}editorial/${file}`;

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];
const CADENCE_ORDER: AgentCadence[] = ['weekly', 'daily', 'moment'];
const SHELF_ASPECTS = ['aspect-[5/7]', 'aspect-[4/5]', 'aspect-[2/3]', 'aspect-[5/6]'];
const AMBIENT_PRIMARY_BTN =
  'bg-signal-red/18 hover:bg-signal-red/26 border border-signal-red/40 text-foreground';
const AMBIENT_ACTIVE_CHIP =
  'bg-foreground/[0.12] border border-foreground/25 text-foreground font-medium';

const CINEMA_SUBJECT_OPTIONS = [
  '原版海报',
  '经典剧照',
  '导演/影人肖像',
  '雨夜与霓虹',
  '胶片颗粒',
];

const MUSIC_SUBJECT_OPTIONS = [
  '独家写真',
  '舞台直拍',
  '后台花絮',
  '彩排素颜',
  '银盐肖像',
];

const UNIVERSE_DARKROOM_CONFIG: Record<
  UniverseId,
  {
    subjects: string[];
    focuses: string[];
    momentCadenceLabel: string;
    refinePlaceholder: string;
    stubKicker: string;
    stubHeading: string;
    portraitTag: string;
    deskTitle: string;
    rollPrefix: string;
    framePrefix: string;
  }
> = {
  cinema: {
    subjects: CINEMA_SUBJECT_OPTIONS,
    focuses: ['4K 修复与重映', '经典台词考据', '影展获奖动态', '导演幕后手记'],
    momentCadenceLabel: '首映加印',
    refinePlaceholder: '例如：杨德昌的台北夜景，想要带一点孤独感…',
    stubKicker: 'CINEMA TICKET STUB',
    stubHeading: '递一张片帧给同频好友',
    portraitTag: '影人肖像',
    deskTitle: '今日洗片台',
    rollPrefix: 'ROLL',
    framePrefix: 'FRAME',
  },
  music: {
    subjects: MUSIC_SUBJECT_OPTIONS,
    focuses: ['巡演造型更新', '杂志独家大片', '后台排练花絮', '安可瞬间直拍'],
    momentCadenceLabel: '巡演加印',
    refinePlaceholder: '例如：陈奕迅巡演现场直拍，或者王菲黑白独家写真…',
    stubKicker: 'BACKSTAGE PASS STUB',
    stubHeading: '递一张写真给同频乐友',
    portraitTag: '音乐人肖像',
    deskTitle: '今日选片台',
    rollPrefix: 'SET',
    framePrefix: 'CUT',
  },
  anime: {
    subjects: ['原版视觉图', '剧场版分镜', '声优/角色写真', '双色孔版印画', '手写名台词'],
    focuses: ['番剧更新日历', '原画师特绘', '声优纪念活动', '剧场版点映'],
    momentCadenceLabel: '更新加印',
    refinePlaceholder: '例如：涩谷双色孔版印刷风，或天台暮色名场面原画…',
    stubKicker: 'RISO EDITION STUB',
    stubHeading: '递一页原画给同担好友',
    portraitTag: '角色特写',
    deskTitle: '今日原画台',
    rollPrefix: 'VOL',
    framePrefix: 'CEL',
  },
  sport: {
    subjects: ['赛前通道大片', '经典球衣档案', '传奇选手肖像', '看台纪实瞬间', '战报金句'],
    focuses: ['比赛日首发名单', '复古球衣特刊', '冠军赛季回顾', '大赛倒计时'],
    momentCadenceLabel: '比赛日加印',
    refinePlaceholder: '例如：北伦敦德比通道照，或 1994 复古看台纪念版…',
    stubKicker: 'MATCHDAY PASS STUB',
    stubHeading: '递一张特刊给看台球友',
    portraitTag: '传奇肖像',
    deskTitle: '今日赛刊台',
    rollPrefix: 'MATCH',
    framePrefix: 'SHOT',
  },
  gaming: {
    subjects: ['选手定妆海报', '决赛主舞台', '高光战损瞬间', '冠军选手肖像', '赛前语录'],
    focuses: ['决赛夜赛程', 'FMVP 定妆档案', '经典战役回放', '战队出征仪式'],
    momentCadenceLabel: '赛点加印',
    refinePlaceholder: '例如：总决赛琥珀追光选手通道，或冠军定妆侧影…',
    stubKicker: 'ARENA PASS STUB',
    stubHeading: '递一帧高光给战区好友',
    portraitTag: '选手定妆',
    deskTitle: '今日图鉴台',
    rollPrefix: 'ARCHIVE',
    framePrefix: 'ART',
  },
  fashion: {
    subjects: ['高定秀场全身', '后台试装花絮', '银饰/雕塑静物', '建筑感肖像', '极简留白'],
    focuses: ['时装周秀场动态', '美术馆当代展', '设计师工坊档案', '黑曜石质感静物'],
    momentCadenceLabel: '秀场加印',
    refinePlaceholder: '例如：巴黎高定黑色羊绒大衣开场 Look，或极简雕塑…',
    stubKicker: 'GALLERY INVITE STUB',
    stubHeading: '递一页印样给同好朋友',
    portraitTag: '秀场肖像',
    deskTitle: '今日艺廊台',
    rollPrefix: 'LOOK',
    framePrefix: 'PLATE',
  },
  public: {
    subjects: ['竞选应援海报', '在任领袖头版', '世纪演说肖像', '银盐纪实底片', '铅字演说引语'],
    focuses: ['竞选集会同屏', '全球峰会特刊', '演说原文摘录', '历史政治家档案'],
    momentCadenceLabel: '号外加印',
    refinePlaceholder: '例如：竞选集会丝网海报、在任元首红框封面，或世纪演说银盐档案…',
    stubKicker: 'PRESS ARCHIVE STUB',
    stubHeading: '递一份头版海报给同频朋友',
    portraitTag: '领袖肖像',
    deskTitle: '今日头版台',
    rollPrefix: 'ISSUE',
    framePrefix: 'PAGE',
  },
};

const PROOF_TONE_OPTIONS: {
  id: ProofToneChoice;
  label: string;
  hint: string;
}[] = [
  { id: 'mix', label: '三种混洗（推荐）', hint: '剧照 + 对白 + 黑白一次看' },
  { id: 'pure', label: '纯净无字', hint: '满幅原图，零文字遮挡' },
  { id: 'quote', label: '配经典台词', hint: '带纸墨片名与精选对白' },
  { id: 'mono', label: '银盐黑白', hint: '柯达 5222 高反差黑白灰阶' },
];

const CINEMA_MOOD_SEEDS: MoodSeed[] = [
  {
    id: 'seed-hk',
    label: '港片黄金夜',
    intent: '王家卫与 1990s 港片黄金夜色，带一点潮湿霓虹感',
    thumbUrl: ed('films/chungking_express.jpg'),
    blueprintId: 'bp-cinema-journal',
  },
  {
    id: 'seed-a24',
    label: 'A24 午夜怪谈',
    intent: 'A24 午夜怪谈片单，白昼迷幻与高反差银盐神秘感',
    thumbUrl: ed('films/midsommar.jpg'),
  },
  {
    id: 'seed-koreeda',
    label: '是枝裕和 · 夏日',
    intent: '是枝裕和与镰仓夏日家庭记忆，温柔又有点怀旧',
    thumbUrl: ed('films/shoplifters.jpg'),
    blueprintId: 'bp-cinema-koreeda',
  },
  {
    id: 'seed-cannes',
    label: '戛纳 35mm',
    intent: '戛纳金棕榈与 4K 经典修复，保留影史典藏质感',
    thumbUrl: ed('films/parasite.jpg'),
    blueprintId: 'bp-cinema-cannes',
  },
];

const UNIVERSE_MOOD_SEEDS: Partial<Record<UniverseId, MoodSeed[]>> = {
  music: [
    {
      id: 'm-tour',
      label: '周杰伦 & 陈奕迅',
      intent: '陈奕迅《U87》典藏艺术画报与周杰伦《最伟大的作品》封面写真',
      thumbUrl: ed('music/artworks/eason_chan_live.jpg'),
      blueprintId: 'bp-concert-mag',
    },
    {
      id: 'm-diva',
      label: '王菲 & 田馥甄写真',
      intent: '田馥甄银盐复古写真与王菲《寓言》典藏艺术封面',
      thumbUrl: ed('music/artworks/hebe_tien_elle.jpg'),
      blueprintId: 'bp-music-livehouse',
    },
    {
      id: 'm-iu',
      label: 'IU 专辑画报',
      intent: 'IU 李知恩《Palette》《Love poem》与台北紫麦暗房画报',
      thumbUrl: ed('music/artworks/iu_palette_tour.jpg'),
      blueprintId: 'bp-vinyl-night',
    },
    {
      id: 'm-eras',
      label: 'Taylor 典藏画报',
      intent: 'Taylor Swift《reputation》《folklore》与《Midnights》封面画报',
      thumbUrl: ed('music/artworks/taylor_swift_rep.jpg'),
      blueprintId: 'bp-music-jazz',
    },
  ],
  anime: [
    {
      id: 'a-guoman',
      label: '国漫盛世',
      intent: '哪吒闹海、长安三万里盛唐诗卷与中国奇谭东方美学画报',
      thumbUrl: ed('anime/artworks/nezha.jpg'),
      blueprintId: 'bp-anime-guoman',
    },
    {
      id: 'a-ghibli',
      label: '吉卜力原画',
      intent: '千与千寻与哈尔的移动城堡吉卜力美术馆典藏原画',
      thumbUrl: ed('anime/artworks/spirited_away.jpg'),
      blueprintId: 'bp-anime-riso',
    },
    {
      id: 'a-eva',
      label: 'EVA & 阿基拉',
      intent: '新世纪福音战士与阿基拉东京赛博银盐特绘',
      thumbUrl: ed('anime/artworks/evangelion.jpg'),
      blueprintId: 'bp-anime-cyber',
    },
    {
      id: 'a-frieren',
      label: '芙莉莲 & 灌篮',
      intent: '葬送的芙莉莲星空旅途与灌篮高手热血孔版画报',
      thumbUrl: ed('anime/artworks/frieren.jpg'),
      blueprintId: 'bp-anime-frieren',
    },
  ],
  sport: [
    {
      id: 's-cn',
      label: '郑钦文 & 潘展乐',
      intent: '郑钦文巴黎女单金牌与潘展乐 46秒40 世界纪录中国荣耀画报',
      thumbUrl: ed('sport/artworks/zheng_qinwen.jpg'),
      blueprintId: 'bp-sport-cn-olympics',
    },
    {
      id: 's-pingpong',
      label: '国乒顶流',
      intent: '樊振东超级全满贯、孙颖莎双冠与王楚钦红衣特刊',
      thumbUrl: ed('sport/artworks/fan_zhendong.jpg'),
      blueprintId: 'bp-sport-cn-pingpong',
    },
    {
      id: 's-derby',
      label: '梅西 & 萨卡',
      intent: '梅西十号银盐传奇、萨卡北伦敦德比通道大片与 C罗',
      thumbUrl: ed('sport/artworks/arsenal_matchday.jpg'),
      blueprintId: 'bp-derby-matchday',
    },
    {
      id: 's-f1-nba',
      label: '库里 & F1 极速',
      intent: '库里巴黎晚安三分、周冠宇上赛道 #24 与维斯塔潘',
      thumbUrl: ed('sport/artworks/stephen_curry.jpg'),
      blueprintId: 'bp-track-club',
    },
  ],
  gaming: [
    {
      id: 'g-wukong',
      label: '黑神话：悟空',
      intent: '黑神话：悟空 天命人东方神话 3A 与永劫无间武侠大片',
      thumbUrl: ed('gaming/artworks/black_myth_wukong.jpg'),
      blueprintId: 'bp-gaming-wukong',
    },
    {
      id: 'g-gacha',
      label: '原神 & 星铁',
      intent: '原神提瓦特、崩坏：星穹铁道、绝区零与明日方舟二游画集',
      thumbUrl: ed('gaming/artworks/honkai_star_rail.jpg'),
      blueprintId: 'bp-gaming-gacha',
    },
    {
      id: 'g-finals',
      label: 'Faker & 冠军穹顶',
      intent: 'Faker 五冠魔王银盐传奇、Worlds 总决赛穹顶与无畏契约 VCT',
      thumbUrl: ed('gaming/artworks/faker_t1.jpg'),
      blueprintId: 'bp-gaming-hud',
    },
    {
      id: 'g-aaa',
      label: '法环 & 荒野',
      intent: '艾尔登法环黄金树、怪物猎人荒野、塞尔达王国之泪与赛博朋克',
      thumbUrl: ed('gaming/artworks/elden_ring.jpg'),
      blueprintId: 'bp-gaming-souls',
    },
  ],
  fashion: [
    {
      id: 'f-runway',
      label: '刘雯 & 巴黎高定',
      intent: '刘雯巴黎高定、范冰冰红毯、赞达亚与贝拉秀场大片',
      thumbUrl: ed('fashion/artworks/liu_wen.jpg'),
      blueprintId: 'bp-runway-polaroid',
    },
    {
      id: 'f-silver',
      label: '赫本 & 香奈儿银盐',
      intent: '奥黛丽赫本、可可香奈儿、卡尔拉格斐与山本耀司银盐档案',
      thumbUrl: ed('fashion/artworks/audrey_hepburn.jpg'),
      blueprintId: 'bp-fashion-silver',
    },
    {
      id: 'f-museum',
      label: '莫奈 & 梵高馆藏',
      intent: '莫奈睡莲、梵高星月夜、克林姆特吻与维米尔美术馆名画',
      thumbUrl: ed('fashion/artworks/monet_water_lilies.jpg'),
      blueprintId: 'bp-gallery-sculpture',
    },
    {
      id: 'f-arch',
      label: '贝聿铭 & 安藤光影',
      intent: '贝聿铭卢浮宫金字塔、安藤忠雄清水混凝土与草间弥生当代展',
      thumbUrl: ed('fashion/artworks/i_m_pei_louvre.jpg'),
      blueprintId: 'bp-fashion-asian-art',
    },
  ],
  public: [
    {
      id: 'p-campaign',
      label: '竞选集会海报',
      intent: '奥巴马、桑德斯、AOC 与哈里斯全球竞选集会丝网海报同步',
      thumbUrl: ed('public/artworks/barack_obama.jpg'),
      blueprintId: 'bp-public-press',
    },
    {
      id: 'p-leaders',
      label: '在任领袖封面',
      intent: '特朗普白宫、马克龙爱丽舍宫、梅洛尼与莫迪全球峰会红框封面',
      thumbUrl: ed('public/artworks/donald_trump.jpg'),
      blueprintId: 'bp-public-manifesto',
    },
    {
      id: 'p-summits',
      label: '欧美峰会政要',
      intent: '斯塔默唐宁街、辛鲍姆、冯德莱恩布鲁塞尔与阿德恩公共治理',
      thumbUrl: ed('public/artworks/emmanuel_macron.jpg'),
      blueprintId: 'bp-public-value',
    },
    {
      id: 'p-statesmen',
      label: '世纪政治家演说',
      intent: '李光耀、丘吉尔、肯尼迪、曼德拉与马丁·路德·金银盐演说档案',
      thumbUrl: ed('public/artworks/lee_kuan_yew.jpg'),
      blueprintId: 'bp-public-science',
    },
  ],
};

const CINEMA_DIRECTOR_SWAPS = [
  '王家卫',
  '杨德昌',
  '是枝裕和',
  'Celine Song',
  '诺兰',
];

const CINEMA_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '导演宇宙', subtitle: '作者风格 · 镜头与剧本' },
  { id: 'festival', title: '影史时刻', subtitle: '戛纳 / A24 / 4K 修复日历' },
  { id: 'mood', title: '银幕情绪', subtitle: '黑白暗房 · 雨夜霓虹 · 公路日落' },
];

const MUSIC_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '华语巨星', subtitle: '独家写真 · 巡演与后台' },
  { id: 'festival', title: '亚洲人气', subtitle: 'IU · BLACKPINK · 藤井风' },
  { id: 'mood', title: '全球巡演', subtitle: 'Eras Tour · 独家肖像与银盐' },
];

const ANIME_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '大师原画', subtitle: '国漫盛世 · 吉卜力 · 新海诚' },
  { id: 'festival', title: '热血名作', subtitle: '灌篮高手 · 巨人 · 芙莉莲' },
  { id: 'mood', title: '赛博深夜', subtitle: 'EVA · 阿基拉 · 孤独摇滚' },
];

const SPORT_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '中国冠军', subtitle: '郑钦文 · 樊振东 · 孙颖莎 · 潘展乐' },
  { id: 'festival', title: '绿茵篮坛', subtitle: '梅西 · C罗 · 萨卡 · 库里 · 科比' },
  { id: 'mood', title: '极速传奇', subtitle: '周冠宇 · 维斯塔潘 · 费德勒 · 大谷翔平' },
];

const GAMING_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '国产大作', subtitle: '黑神话：悟空 · 原神 · 星穹铁道 · 鸣潮' },
  { id: 'festival', title: '电竞传奇', subtitle: 'Faker 五冠 · Worlds 穹顶 · s1mple · VCT' },
  { id: 'mood', title: '殿堂神作', subtitle: '艾尔登法环 · 王国之泪 · 2077 · 女神异闻录 5' },
];

const FASHION_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '东方风尚', subtitle: '刘雯 · 贝聿铭 · 安藤忠雄 · 草间弥生' },
  { id: 'festival', title: '高定百年', subtitle: '赫本 · 香奈儿 · 山本耀司 · 麦昆' },
  { id: 'mood', title: '美术馆藏', subtitle: '莫奈 · 梵高 · 克林姆特 · 扎哈 · 罗丹' },
];

const PUBLIC_SHELF_GROUPS: {
  id: 'director' | 'festival' | 'mood';
  title: string;
  subtitle: string;
}[] = [
  { id: 'director', title: '竞选现场', subtitle: '奥巴马 · 桑德斯 · AOC · 哈里斯 · 阿德恩' },
  { id: 'festival', title: '全球元首', subtitle: '特朗普 · 马克龙 · 梅洛尼 · 莫迪 · 斯塔默' },
  { id: 'mood', title: '世纪政治家', subtitle: '李光耀 · 丘吉尔 · 肯尼迪 · 林肯 · 曼德拉' },
];

const TASTE_NUDGE_OPTIONS: {
  id: TasteNudgeId;
  label: string;
  hint: string;
}[] = [
  {
    id: 'quiet',
    label: '更克制无字',
    hint: '收起台词与刊头，只留满幅纯净胶片光影',
  },
  {
    id: 'quote',
    label: '加一句经典台词',
    hint: '自动搭配经过考据的对白与银幕排印',
  },
  {
    id: 'mono',
    label: '偏银盐黑白',
    hint: '转为柯达 5222 高反差黑白暗房灰阶',
  },
  {
    id: 'backstage',
    label: '多看幕后工作照',
    hint: '优先挑片场监视器旁、试光底片与导演留影',
  },
];

interface MatchRule {
  keywords: string[];
  imagePrimary: string;
  imageSecondary: string;
  imageMono: string;
  portraitUrl?: string;
  portraitHeadline?: string;
  portraitSubline?: string;
  subject: string;
  quoteHeadline: string;
  quoteSubline: string;
  watchSummary: string;
}

const CINEMA_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['杨德昌', '台北', '一一', '牯岭街', '青梅竹马', '孤独'],
    imagePrimary: ed('films/yi_yi.jpg'),
    imageSecondary: ed('films/a_brighter_summer_day.jpg'),
    imageMono: ed('films/taipei_story.jpg'),
    portraitUrl: ed('films/yi_yi.jpg'),
    portraitHeadline: '台北夜色作者手记 · 城市长镜头',
    portraitSubline: '用克制的旁观视角留住华语城市夜晚未说尽的孤独。',
    subject: 'EDWARD YANG · TAIPEI NIGHT',
    quoteHeadline: '《一一》台北夜色与天桥',
    quoteSubline: '“电影发明以后，人类的生命比起以前延长了至少三倍。”',
    watchSummary: '杨德昌 4K 修复 · 台北夜雨空镜与对白摘录',
  },
  {
    keywords: ['王家卫', '花样', '重庆', '堕落', '春光', '港片', '黄金夜', '香港', '梁朝伟'],
    imagePrimary: ed('films/in_the_mood_for_love.jpg'),
    imageSecondary: ed('films/chungking_express.jpg'),
    imageMono: ed('films/fallen_angels.jpg'),
    portraitUrl: ed('films/wong_kar_wai.jpg'),
    portraitHeadline: '王家卫 · 银幕之外的墨镜导演',
    portraitSubline: '片场走廊外未剪进正片的潮湿夜色与胶片底片。',
    subject: 'WONG KAR-WAI · 35MM',
    quoteHeadline: '《花样年华》2046 走廊重逢',
    quoteSubline: '“如果多一张船票，你会不会跟我一起走？”',
    watchSummary: '王家卫 4K 重映 · 港片经典镜头与杜可风手记',
  },
  {
    keywords: ['是枝', '夏日', '海街', '小偷家族', '步履不停', '家庭'],
    imagePrimary: ed('films/our_little_sister.jpg'),
    imageSecondary: ed('films/shoplifters.jpg'),
    imageMono: ed('films/still_walking.jpg'),
    portraitUrl: ed('films/hirokazu_kore_eda.jpg'),
    portraitHeadline: '是枝裕和 · 映后对谈真实留影',
    portraitSubline: '“我只是试着把镜头摆在离人稍微近一点、又不会打扰的位置。”',
    subject: 'HIROKAZU KORE-EDA · 35MM',
    quoteHeadline: '《海街日记》镰仓缘廊的夏',
    quoteSubline: '“能把觉得美好的东西纯粹地赞美出来，就已经是很温柔的事了。”',
    watchSummary: '是枝裕和日常光影 · 海街夏日剧照与访谈摘录',
  },
  {
    keywords: ['celine', '过往人生', 'inyeon'],
    imagePrimary: ed('films/past_lives.jpg'),
    imageSecondary: ed('films/aftersun.jpg'),
    imageMono: ed('films/yi_yi.jpg'),
    portraitUrl: ed('films/celine_song.jpg'),
    portraitHeadline: 'Celine Song · 东村导演手记',
    portraitSubline: '从戏剧舞台走进纽约电影节的作者导演 · 在细节里捕捉 Inyeon。',
    subject: 'CELINE SONG · INYEON',
    quoteHeadline: '《过往人生》纽约渡轮长镜头',
    quoteSubline: '“Inyeon”——八千层缘分才换来街角一次安静并肩。',
    watchSummary: 'Celine Song 剧本摘录 · A24 剧照与影展专访',
  },
  {
    keywords: ['诺兰', '奥本海默', '星际', '盗梦', 'imax'],
    imagePrimary: ed('films/oppenheimer.jpg'),
    imageSecondary: ed('films/interstellar.jpg'),
    imageMono: ed('films/inception.jpg'),
    portraitUrl: ed('films/christopher_nolan.jpg'),
    portraitHeadline: '克里斯托弗·诺兰 · 70mm 实拍肖像',
    portraitSubline: '坚持用实拍胶片而非绿幕去触摸时间重量的英国导演。',
    subject: 'CHRISTOPHER NOLAN · 70MM',
    quoteHeadline: '《奥本海默》65mm IMAX 实拍',
    quoteSubline: '“理论只能带你走到这里。”——拒绝电脑合成的胶片实拍。',
    watchSummary: '诺兰 70mm IMAX 重映 · 胶片实拍定格与时间对白',
  },
  {
    keywords: ['戛纳', '金棕榈', '霸王', '寄生虫', '影史', '威尼斯'],
    imagePrimary: ed('films/farewell_my_concubine.jpg'),
    imageSecondary: ed('films/parasite.jpg'),
    imageMono: ed('films/anatomy_of_a_fall.jpg'),
    portraitUrl: ed('films/tony_leung.jpg'),
    portraitHeadline: '梁朝伟 · 戛纳影人档案',
    portraitSubline: '第 53 届戛纳电影节最佳男演员 · 银幕内外同样的克制与余韵。',
    subject: 'PALME D’OR · CANNES',
    quoteHeadline: '戛纳金棕榈 · 传世修复档案',
    quoteSubline: '把三大影展高光时刻与获奖大师台本收进随身暗房。',
    watchSummary: '戛纳 / 威尼斯 4K 修复日历 · 颁奖季影史档案',
  },
  {
    keywords: ['a24', '怪谈', '仲夏夜', '遗传', '灯塔', '午夜'],
    imagePrimary: ed('films/midsommar.jpg'),
    imageSecondary: ed('films/hereditary.jpg'),
    imageMono: ed('films/the_lighthouse.jpg'),
    portraitUrl: ed('films/willem_dafoe.jpg'),
    portraitHeadline: '威廉·达福 · 影展肖像档案',
    portraitSubline: '用几乎如木刻版画般的面部线条撑起《灯塔》整座孤岛风浪。',
    subject: 'A24 · MIDNIGHT ARCHIVE',
    quoteHeadline: '《仲夏夜惊魂》与 A24 午夜怪谈',
    quoteSubline: '“Let the festivities begin.”——从北欧白昼秘境到孤岛灯塔。',
    watchSummary: 'A24 午夜怪谈片单 · 1.19:1 黑白正片与导演特辑',
  },
  {
    keywords: ['黑白', '银盐', '罗马', '柏林', '苍穹', '5222'],
    imagePrimary: ed('films/the_lighthouse.jpg'),
    imageSecondary: ed('films/roma.jpg'),
    imageMono: ed('films/wings_of_desire.jpg'),
    portraitUrl: ed('films/willem_dafoe.jpg'),
    portraitHeadline: '威廉·达福 · 银盐肖像',
    portraitSubline: '5222 黑白胶片反差下的戏剧张力与岁月质感。',
    subject: 'SILVER GELATIN · MONO',
    quoteHeadline: '银盐黑白暗房 · 经典胶片',
    quoteSubline: '“When the child was a child, it didn’t know it was a child.”',
    watchSummary: '过滤浮躁色彩，只留黑白正色底片与高反差暗房光影',
  },
  {
    keywords: ['公路', '滨口', '驾驶', '日落', '德州巴黎'],
    imagePrimary: ed('films/paris_texas.jpg'),
    imageSecondary: ed('films/drive_my_car.jpg'),
    imageMono: ed('films/aftersun.jpg'),
    portraitUrl: ed('films/paris_texas.jpg'),
    portraitHeadline: '莫哈韦公路与长镜头手记',
    portraitSubline: '跨过昼夜与海岸线后依然记得的那道回望。',
    subject: 'HIGHWAY SUNSET · 35MM',
    quoteHeadline: '《德州巴黎》莫哈韦公路远行',
    quoteSubline: '把地图摊开在汽车引擎盖上，穿过海岸隧道与暮色往远方开去。',
    watchSummary: '公路片暮色 · 城市晚风与长镜头对白切片',
  },
];

const MUSIC_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['陈奕迅', '周杰伦', 'eason', 'jay', '红馆', '林俊杰'],
    imagePrimary: ed('music/artworks/eason_chan_live.jpg'),
    imageSecondary: ed('music/artworks/jay_chou_portrait.jpg'),
    imageMono: ed('music/artworks/eason_chan_portrait.jpg'),
    portraitUrl: ed('music/artworks/jay_chou_portrait.jpg'),
    portraitHeadline: '周杰伦 · 《最伟大的作品》艺术典藏版',
    portraitSubline: '圣米歇尔山暮色钢琴剪影，如古典油画般展开的音乐典藏画报。',
    subject: 'EASON & JAY · ARTWORK',
    quoteHeadline: '陈奕迅《U87》· 典藏艺术画报',
    quoteSubline: '「无论世界如何喧嚣，至少在唱歌的两个半小时里，我们在一起做了一场梦。」',
    watchSummary: '陈奕迅 & 周杰伦 · 典藏专辑画报与音乐艺术视觉',
  },
  {
    keywords: ['田馥甄', '王菲', 'hebe', 'faye', '蔡依林', '邓紫棋', '天后', 'elle'],
    imagePrimary: ed('music/artworks/hebe_tien_elle.jpg'),
    imageSecondary: ed('music/artworks/faye_wong_concert.jpg'),
    imageMono: ed('music/artworks/faye_wong_portrait.jpg'),
    portraitUrl: ed('music/artworks/faye_wong_portrait.jpg'),
    portraitHeadline: '王菲 · 舞台暗光侧颜特写',
    portraitSubline: '标志性短发与银盐暗光构图，红馆极简纯粹的传奇瞬间。',
    subject: 'HEBE & FAYE · EXCLUSIVE',
    quoteHeadline: '田馥甄 · 独家银盐写真画报',
    quoteSubline: '「上台前耳机里只有自己的呼吸，抬起头看见你们亮起的灯，歌就自然开始了。」',
    watchSummary: '田馥甄 × 王菲 · 独家银盐写真与天后典藏艺术封面',
  },
  {
    keywords: ['iu', '李知恩', 'jennie', 'blackpink', '藤井风', '亚洲', '女团', '花絮'],
    imagePrimary: ed('music/artworks/iu_palette_tour.jpg'),
    imageSecondary: ed('music/artworks/iu_taipei_tour.jpg'),
    imageMono: ed('music/artworks/iu_seoul_concert.jpg'),
    portraitUrl: ed('music/artworks/jennie_stage.jpg'),
    portraitHeadline: 'Jennie · 暗房琥珀丝绒大片',
    portraitSubline: '暗场逆光发丝闪着金芒 · 雕塑感十足的偶像视觉画报。',
    subject: 'ASIA IDOL · ARTWORK',
    quoteHeadline: 'IU 李知恩 · 《Palette》典藏画报',
    quoteSubline: '「哪怕只有一首歌的时间，也想把今晚最亮眼的那一秒唱进你们眼里。」',
    watchSummary: 'IU & BLACKPINK & 藤井风 · 亚洲艺人典藏画报与写真特辑',
  },
  {
    keywords: ['taylor', 'eras', '霉霉', 'billie', 'lana', 'bowie', '欧美', '巡演'],
    imagePrimary: ed('music/artworks/taylor_swift_1989.jpg'),
    imageSecondary: ed('music/artworks/taylor_swift_stage.jpg'),
    imageMono: ed('music/artworks/david_bowie_live.jpg'),
    portraitUrl: ed('music/artworks/billie_eilish_portrait.jpg'),
    portraitHeadline: 'Billie Eilish · 《Happier Than Ever》暖金肖像画报',
    portraitSubline: '浅金复古柔光与泪痕特写，极具张力的艺术专辑肖像。',
    subject: 'GLOBAL ARTWORK · EDITION',
    quoteHeadline: 'Taylor Swift · 《folklore》黑白森林典藏画报',
    quoteSubline: '「谢谢手背上写着 13 的你们，与我一起照亮每一座体育场的夜晚。」',
    watchSummary: 'Taylor Swift & Billie Eilish · 全球经典专辑艺术画报与写真',
  },
  {
    keywords: ['后台', '化妆', '肖像', '黑白', '独家', '写真', 'music'],
    imagePrimary: ed('music/artworks/eason_chan_live.jpg'),
    imageSecondary: ed('music/artworks/hebe_tien_elle.jpg'),
    imageMono: ed('star_backstage_film.jpg'),
    portraitUrl: ed('star_backstage_film.jpg'),
    portraitHeadline: '登台前十二分钟 · 后台化妆镜花絮',
    portraitSubline: '在化妆镜暖灯旁校准监听耳返与整理手写歌单的真实幕后。',
    subject: 'STAR PHOTOBOOK & ART',
    quoteHeadline: '明星典藏画报 · 独家银盐写真与幕后',
    quoteSubline: '把极具质感的美术画报与偶像珍藏写真一同收进掌心。',
    watchSummary: '明星典藏艺术画报 · 独家银盐写真与后台化妆间花絮',
  },
];

const ANIME_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['国漫', '哪吒', '长安三万里', '时光代理人', '中国奇谭', '罗小黑', '雾山五行', '上美影', '追光'],
    imagePrimary: ed('anime/artworks/nezha.jpg'),
    imageSecondary: ed('anime/artworks/chang_an.jpg'),
    imageMono: ed('anime/artworks/fog_hill.jpg'),
    portraitUrl: ed('anime/artworks/chinese_folktales.jpg'),
    portraitHeadline: '《中国奇谭》· 上美影东方志怪棉纸版画',
    portraitSubline: '浪浪山小猪妖清晨启程，献给每个打工人与童年的奇想水墨手稿。',
    subject: 'GUOMAN · ORIENTAL ARTBOOK',
    quoteHeadline: '《哪吒》· 魔童降世 / 闹海原画',
    quoteSubline: '「若命运不公，就和它斗到底。」混天绫翻卷红莲业火与大唐盛世诗卷。',
    watchSummary: '哪吒 × 长安三万里 × 中国奇谭 × 时光代理人 · 热门国漫画集',
  },
  {
    keywords: ['宫崎骏', '吉卜力', '千与千寻', '哈尔', '幽灵公主', '夏目'],
    imagePrimary: ed('anime/artworks/spirited_away.jpg'),
    imageSecondary: ed('anime/artworks/howls_moving_castle.jpg'),
    imageMono: ed('anime/artworks/princess_mononoke.jpg'),
    portraitUrl: ed('anime/artworks/howls_moving_castle.jpg'),
    portraitHeadline: '《哈尔的移动城堡》· 荒野暮色原画版画',
    portraitSubline: '宫崎骏手绘云海与移动机械城堡，棉纸微粒呈现出美术馆原画集触感。',
    subject: 'STUDIO GHIBLI · ARTBOOK',
    quoteHeadline: '《千与千寻》· 汤屋夏夜与海上列车',
    quoteSubline: '「不要吃太胖哦，会被杀掉的。」第六站沼之底电车驶过夏夜水面。',
    watchSummary: '吉卜力美术馆原画集 · 宫崎骏经典手绘分镜与名台词',
  },
  {
    keywords: ['新海诚', '你的名字', '铃芽', '紫罗兰', '京阿尼', '今敏', '红辣椒'],
    imagePrimary: ed('anime/artworks/your_name.jpg'),
    imageSecondary: ed('anime/artworks/violet_evergarden.jpg'),
    imageMono: ed('anime/artworks/paprika.jpg'),
    portraitUrl: ed('anime/artworks/violet_evergarden.jpg'),
    portraitHeadline: '《紫罗兰永恒花园》· 京阿尼水色书信版',
    portraitSubline: '自动手记人偶执笔落款，细腻如绸的京都动画作画细节定格。',
    subject: 'SHINKAI & KYOANI · EDITION',
    quoteHeadline: '《你的名字。》· 逢魔之时彗星落日',
    quoteSubline: '「重要的人、不能忘记的人、不想忘记的人。你究竟是谁？」',
    watchSummary: '新海诚与京阿尼光影典藏 · 彗星暮色原画与水色分镜',
  },
  {
    keywords: ['灌篮高手', '巨人', '进击', '芙莉莲', '咒术', '鬼灭', '排球', '热血'],
    imagePrimary: ed('anime/artworks/slam_dunk.jpg'),
    imageSecondary: ed('anime/artworks/frieren.jpg'),
    imageMono: ed('anime/artworks/attack_on_titan.jpg'),
    portraitUrl: ed('anime/artworks/frieren.jpg'),
    portraitHeadline: '《葬送的芙莉莲》· 半世纪星空旅途版画',
    portraitSubline: '「人的生命真是短暂呢。」银发精灵在苍翠草原上望向流星的静谧一刻。',
    subject: 'SHONEN & NEW GEN · RISO',
    quoteHeadline: '《灌篮高手》· 湘北五虎孔版原画',
    quoteSubline: '井上雄彦亲绘笔触质感，朱红线条停在终场哨响前的最后一秒。',
    watchSummary: '井上雄彦 · 芙莉莲 · 巨人 · 热血名作与新世代画集',
  },
  {
    keywords: ['eva', '福音战士', '阿基拉', 'akira', '攻壳', '赛博', '边缘行者', '电锯人'],
    imagePrimary: ed('anime/artworks/evangelion.jpg'),
    imageSecondary: ed('anime/artworks/akira.jpg'),
    imageMono: ed('anime/artworks/ghost_in_the_shell.jpg'),
    portraitUrl: ed('anime/artworks/akira.jpg'),
    portraitHeadline: '《阿基拉》AKIRA · 1988 朱红孔版原画',
    portraitSubline: '大友克洋新东京红色机车孤影，丝网双色套印出的世纪末科幻张力。',
    subject: 'CYBER CULT · SILVER & RISO',
    quoteHeadline: '《新世纪福音战士：终》· 海滨告别画报',
    quoteSubline: '「再见了，所有的福音战士。」走出第三新东京站的湛蓝清晨。',
    watchSummary: 'EVA · 阿基拉 · 攻壳机动队 · 赛博银盐与孔版特绘',
  },
  {
    keywords: ['孤独摇滚', '星际牛仔', '命运石', '间谍', '银魂', '原画', '孔版', '深夜'],
    imagePrimary: ed('anime/artworks/bocchi_the_rock.jpg'),
    imageSecondary: ed('anime/artworks/cowboy_bebop.jpg'),
    imageMono: ed('anime/artworks/steins_gate.jpg'),
    portraitUrl: ed('anime/artworks/bocchi_the_rock.jpg'),
    portraitHeadline: '《孤独摇滚！》· 结束乐队粉黑画报',
    portraitSubline: '下北泽地下 Livehouse 吉他声响起前，小孤独在后台紧抱书包的瞬间。',
    subject: 'LATE NIGHT & CULT · ZINE',
    quoteHeadline: '《星际牛仔》· 1998 琥珀银盐赏金猎人',
    quoteSubline: '「See You Space Cowboy...」永不过时的爵士蓝调与宇宙孤烟。',
    watchSummary: '孤独摇滚 · 星际牛仔 · 命运石之门 · 深夜动画孔版典藏',
  },
];

const SPORT_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['郑钦文', '潘展乐', '全红婵', '谷爱凌', 'queen wen', '网球', '奥运', '中国'],
    imagePrimary: ed('sport/artworks/zheng_qinwen.jpg'),
    imageSecondary: ed('sport/artworks/pan_zhanle.jpg'),
    imageMono: ed('sport/artworks/quan_hongchan.jpg'),
    portraitUrl: ed('sport/artworks/quan_hongchan.jpg'),
    portraitHeadline: '全红婵 · 水花消失术三金棉纸版',
    portraitSubline: '十米跳台完美压水花一瞬，纯净明朗的中国新生代传奇。',
    subject: 'TEAM CHINA · PARIS GLORY',
    quoteHeadline: '郑钦文 · 巴黎红土女单金牌',
    quoteSubline: '「不要害怕失败，请永远勇敢地去做那个第一个吃螃蟹的人。」',
    watchSummary: '郑钦文 & 潘展乐 & 全红婵 & 谷爱凌 · 中国奥运新王画报',
  },
  {
    keywords: ['樊振东', '孙颖莎', '王楚钦', '国乒', '乒乓'],
    imagePrimary: ed('sport/artworks/fan_zhendong.jpg'),
    imageSecondary: ed('sport/artworks/sun_yingsha.jpg'),
    imageMono: ed('sport/artworks/wang_chuqin.jpg'),
    portraitUrl: ed('sport/artworks/sun_yingsha.jpg'),
    portraitHeadline: '孙颖莎 · 巴黎混双与女团双冠画报',
    portraitSubline: '赛场犀利正手与领奖台真挚笑容 · 乒坛绝对核心。',
    subject: 'CHINA TABLE TENNIS · GOLD',
    quoteHeadline: '樊振东 · 超级全满贯冠军版',
    quoteSubline: '「每一分打到最后一刻的拼搏，背后都是成千上万名中国支持者。」',
    watchSummary: '樊振东 & 孙颖莎 & 王楚钦 · 国乒荣耀特刊全集',
  },
  {
    keywords: ['阿森纳', '德比', '北伦敦', '萨卡', '梅西', 'c罗', '姆巴佩', '亚马尔', '足球', '绿茵'],
    imagePrimary: ed('sport/artworks/arsenal_matchday.jpg'),
    imageSecondary: ed('sport/artworks/bukayo_saka.jpg'),
    imageMono: ed('sport/artworks/lionel_messi.jpg'),
    portraitUrl: ed('sport/artworks/lionel_messi.jpg'),
    portraitHeadline: '梅西 · 潘帕斯雄鹰十号银盐版',
    portraitSubline: '八座金球与三星阿根廷战袍 · 跨越二十年的足球美学图腾。',
    subject: 'FOOTBALL · MATCHDAY MONOGRAPH',
    quoteHeadline: '北伦敦德比 · 酋长球场通道',
    quoteSubline: '「九十分钟的红白荣耀，从这一步踏入细雨草皮开始。」',
    watchSummary: '梅西 & C罗 & 萨卡 & 姆巴佩 & 亚马尔 · 足坛传奇比赛日',
  },
  {
    keywords: ['库里', '詹姆斯', '科比', '姚明', 'nba', '篮球', '曼巴'],
    imagePrimary: ed('sport/artworks/stephen_curry.jpg'),
    imageSecondary: ed('sport/artworks/kobe_bryant.jpg'),
    imageMono: ed('sport/artworks/lebron_james.jpg'),
    portraitUrl: ed('sport/artworks/kobe_bryant.jpg'),
    portraitHeadline: '科比 · 24 号永恒曼巴银盐版',
    portraitSubline: '凌晨四点的汗水化作五座冠军与永不熄灭的曼巴精神。',
    subject: 'BASKETBALL HALL · LEGENDS',
    quoteHeadline: '库里 · 巴黎终结时刻「晚安」三分',
    quoteSubline: '连续四记绝命远投定胜负 · 戴上奥运金牌的晚安时刻。',
    watchSummary: '库里 & 科比 & 詹姆斯 & 姚明 · 篮球殿堂档案',
  },
  {
    keywords: ['周冠宇', '维斯塔潘', '汉密尔顿', 'f1', '赛车', '大谷翔平', '费德勒', '德约', '阿尔卡拉斯'],
    imagePrimary: ed('sport/artworks/zhou_guanyu.jpg'),
    imageSecondary: ed('sport/artworks/max_verstappen.jpg'),
    imageMono: ed('sport/artworks/roger_federer.jpg'),
    portraitUrl: ed('sport/artworks/roger_federer.jpg'),
    portraitHeadline: '费德勒 · 温网八冠王优雅银盐',
    portraitSubline: '白衣单反穿梭绿草地二十载 · 永远的中心球场绅士。',
    subject: 'F1 PADDOCK & GRAND SLAM',
    quoteHeadline: '周冠宇 · 上赛道中国首位 F1 车手',
    quoteSubline: '站在家乡上海国际赛车场发车格上，向五万人看台致意。',
    watchSummary: '周冠宇 & 维斯塔潘 & 汉密尔顿 & 费德勒 · 极速与大满贯',
  },
];

const GAMING_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['黑神话', '悟空', '永劫', '燕云', '国产', 'wukong', 'naraka'],
    imagePrimary: ed('gaming/artworks/black_myth_wukong.jpg'),
    imageSecondary: ed('gaming/artworks/naraka_bladepoint.jpg'),
    imageMono: ed('gaming/artworks/where_winds_meet.jpg'),
    portraitUrl: ed('gaming/artworks/black_myth_wukong.jpg'),
    portraitHeadline: '《黑神话：悟空》· 天命人水墨金甲版',
    portraitSubline: '「既见未来，为何不拜。」国产单机 3A 美学封神典藏画报。',
    subject: 'CHINA AAA · BLACK MYTH',
    quoteHeadline: '《黑神话：悟空》· 直面天命',
    quoteSubline: '「踏平坎坷成大道，斗罢艰险又出发。」重走西游路的三千六百帧东方美学。',
    watchSummary: '黑神话：悟空 · 永劫无间 · 燕云十六声 · 国产 3A 美学特刊',
  },
  {
    keywords: ['原神', '星穹铁道', '星铁', '绝区零', '鸣潮', '明日方舟', '二游', '米哈游', 'genshin', 'honkai', 'arknights'],
    imagePrimary: ed('gaming/artworks/honkai_star_rail.jpg'),
    imageSecondary: ed('gaming/artworks/genshin_impact.jpg'),
    imageMono: ed('gaming/artworks/arknights.jpg'),
    portraitUrl: ed('gaming/artworks/zenless_zone_zero.jpg'),
    portraitHeadline: '《绝区零》· 新艾利都街头档案',
    portraitSubline: '录像店霓虹与空洞猎手交织的高饱和都市奇幻视觉特刊。',
    subject: 'GACHA & OPEN WORLD · ARTBOOK',
    quoteHeadline: '《崩坏：星穹铁道》· 星海列车启程',
    quoteSubline: '「愿此行，终抵群星。」横跨银河的星神群像与版本主视觉典藏。',
    watchSummary: '原神 · 崩坏：星穹铁道 · 绝区零 · 鸣潮 · 明日方舟版本画集',
  },
  {
    keywords: ['faker', 't1', 'worlds', 's赛', 's1mple', 'cs2', 'dota', '无畏契约', 'valorant', 'edg', '电竞', '冠军'],
    imagePrimary: ed('gaming/artworks/faker_t1.jpg'),
    imageSecondary: ed('gaming/artworks/worlds_arena.jpg'),
    imageMono: ed('gaming/artworks/s1mple_cs.jpg'),
    portraitUrl: ed('gaming/artworks/faker_t1.jpg'),
    portraitHeadline: 'FAKER · 五冠魔王银盐传奇肖像',
    portraitSubline: '十年饮冰从未走下山巅，「所有的道路都通向我。」',
    subject: 'ESPORTS LEGENDS · HALL',
    quoteHeadline: 'S赛全球总决赛 · 冠军穹顶',
    quoteSubline: '当聚光灯熄灭只剩中央水晶与五座银冠，万里之外同屏亮起欢呼。',
    watchSummary: 'Faker · Worlds 总决赛 · s1mple · 无畏契约 VCT · CS2 & DOTA2',
  },
  {
    keywords: ['法环', '艾尔登', '只狼', '怪物猎人', '荒野', '塞尔达', '王国之泪', 'elden', 'sekiro', 'zelda'],
    imagePrimary: ed('gaming/artworks/elden_ring.jpg'),
    imageSecondary: ed('gaming/artworks/zelda_totk.jpg'),
    imageMono: ed('gaming/artworks/sekiro.jpg'),
    portraitUrl: ed('gaming/artworks/monster_hunter_wilds.jpg'),
    portraitHeadline: '《怪物猎人：荒野》· 封禁之地猎人图鉴',
    portraitSubline: '沙海奔雷与古龙生态交织的次世代狩猎史诗主视觉。',
    subject: 'SOULS & ACTION EPIC',
    quoteHeadline: '《艾尔登法环》· 褪色者迈向黄金树',
    quoteSubline: '“Rise now, ye Tarnished.” 交界地微光之中，无数次倒下仍向艾尔登之王前行。',
    watchSummary: '艾尔登法环 · 只狼 · 王国之泪 · 怪物猎人荒野史诗画报',
  },
  {
    keywords: ['赛博朋克', '2077', '博德', '女神异闻录', 'p5r', '荒野大镖客', '尼尔', '2b', '空洞骑士', '独立'],
    imagePrimary: ed('gaming/artworks/cyberpunk_2077.jpg'),
    imageSecondary: ed('gaming/artworks/persona_5_royal.jpg'),
    imageMono: ed('gaming/artworks/nier_automata.jpg'),
    portraitUrl: ed('gaming/artworks/baldurs_gate_3.jpg'),
    portraitHeadline: '《博德之门 3》· 被遗忘国度众生相',
    portraitSubline: '拉瑞安工作室年度最佳 RPG · 每一枚骰子都在写下不可复制的史诗。',
    subject: 'NARRATIVE & INDIE ARCHIVE',
    quoteHeadline: '《赛博朋克 2077》· 夜之城琥珀夜景',
    quoteSubline: '「没有完美结局的城市，只有燃烧过不夜天的传奇。」',
    watchSummary: '2077 · 博德之门 3 · 女神异闻录 5 · 大镖客 2 · 尼尔 · 空洞骑士',
  },
];

const FASHION_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['刘雯', '范冰冰', '赞达亚', '贝拉', '凯特', '超模', '红毯', '高定', 'liu wen', 'zendaya'],
    imagePrimary: ed('fashion/artworks/liu_wen.jpg'),
    imageSecondary: ed('fashion/artworks/zendaya_couture.jpg'),
    imageMono: ed('fashion/artworks/kate_moss.jpg'),
    portraitUrl: ed('fashion/artworks/fan_bingbing.jpg'),
    portraitHeadline: '范冰冰 · CANNES ORIENTAL COUTURE',
    portraitSubline: '东方华服在电影节红毯绽放的高定剪裁与珠宝光影。',
    subject: 'HAUTE COUTURE · SUPERMODELS',
    quoteHeadline: '刘雯 · 巴黎高定周东方超模',
    quoteSubline: '“极简线条无需多余装饰，步履本身即是雕塑剪裁。”',
    watchSummary: '刘雯 · 范冰冰 · 赞达亚 · 贝拉 · 凯特莫斯高定秀场画册',
  },
  {
    keywords: ['赫本', '香奈儿', '拉格斐', '老佛爷', '银盐', 'hepburn', 'chanel', 'karl'],
    imagePrimary: ed('fashion/artworks/audrey_hepburn.jpg'),
    imageSecondary: ed('fashion/artworks/coco_chanel.jpg'),
    imageMono: ed('fashion/artworks/karl_lagerfeld.jpg'),
    portraitUrl: ed('fashion/artworks/coco_chanel.jpg'),
    portraitHeadline: '可可·香奈儿 · 康朋街传奇银盐',
    portraitSubline: '“流行易逝，风格永存。” 从巴黎小黑裙开启百年自由衣橱。',
    subject: 'PARIS ATELIER · SILVER ARCHIVE',
    quoteHeadline: '奥黛丽·赫本 · GIVENCHY 银盐缪斯',
    quoteSubline: '超越半世纪依然清晰动人的巴黎轮廓与明眸银盐肖像。',
    watchSummary: '奥黛丽·赫本 · 可可·香奈儿 · 卡尔·拉格斐巴黎银盐档案',
  },
  {
    keywords: ['山本耀司', '三宅一生', '麦昆', 'herpen', '解构', '先锋', '褶皱'],
    imagePrimary: ed('fashion/artworks/yohji_yamamoto.jpg'),
    imageSecondary: ed('fashion/artworks/alexander_mcqueen.jpg'),
    imageMono: ed('fashion/artworks/issey_miyake.jpg'),
    portraitUrl: ed('fashion/artworks/iris_van_herpen.jpg'),
    portraitHeadline: 'IRIS VAN HERPEN · 雕塑高定秀场',
    portraitSubline: '3D 流体结构宛如凝固波浪附着于身体之上。',
    subject: 'AVANT-GARDE · DECONSTRUCTION',
    quoteHeadline: '山本耀司 · 黑色布料诗意重构',
    quoteSubline: '“黑色既谦逊又傲慢，它慵懒而又神秘。” 东方解构大师肖像。',
    watchSummary: '山本耀司 · 三宅一生 · 亚历山大麦昆 · Iris van Herpen',
  },
  {
    keywords: ['莫奈', '梵高', '克林姆特', '维米尔', '北斋', '草间弥生', '波霍尔', '名画', '美术馆'],
    imagePrimary: ed('fashion/artworks/monet_water_lilies.jpg'),
    imageSecondary: ed('fashion/artworks/van_gogh_starry_night.jpg'),
    imageMono: ed('fashion/artworks/andy_warhol.jpg'),
    portraitUrl: ed('fashion/artworks/yayoi_kusama.jpg'),
    portraitHeadline: '草间弥生 · 无限波点当代展',
    portraitSubline: '波点宇宙与高饱和镜面交错的前卫艺术空间。',
    subject: 'WORLD MUSEUMS · MASTERPIECES',
    quoteHeadline: '克劳德·莫奈 · 橘园《睡莲》光影',
    quoteSubline: '在清晨水面天光与浮萍倒影里，静止一小时色彩呼吸。',
    watchSummary: '莫奈 · 梵高 · 克林姆特 · 维米尔 · 北斋 · 草间弥生馆藏版',
  },
  {
    keywords: ['贝聿铭', '安藤忠雄', '扎哈', '古根海姆', '罗丹', '卢浮宫', '建筑', '雕塑'],
    imagePrimary: ed('fashion/artworks/i_m_pei_louvre.jpg'),
    imageSecondary: ed('fashion/artworks/zaha_hadid.jpg'),
    imageMono: ed('fashion/artworks/tadao_ando.jpg'),
    portraitUrl: ed('fashion/artworks/rodin_thinker.jpg'),
    portraitHeadline: '罗丹 ·《思想者》青铜雕塑馆藏',
    portraitSubline: '美术馆天光与厚重青铜交织的静默思想张力。',
    subject: 'ARCHITECTURE & SCULPTURE',
    quoteHeadline: '贝聿铭 · 卢浮宫玻璃金字塔',
    quoteSubline: '让光线去作主设计 —— 古典巴黎庭院中央的几何永恒。',
    watchSummary: '贝聿铭 · 安藤忠雄 · 扎哈·哈迪德 · 古根海姆 · 罗丹雕塑',
  },
];

const PUBLIC_MATCH_RULES: MatchRule[] = [
  {
    keywords: ['奥巴马', '桑德斯', 'aoc', '科尔特斯', '哈里斯', '竞选', '集会', '海报', 'obama', 'sanders', 'harris', 'campaign', 'rally'],
    imagePrimary: ed('public/artworks/barack_obama.jpg'),
    imageSecondary: ed('public/artworks/bernie_sanders.jpg'),
    imageMono: ed('public/artworks/aoc_campaign.jpg'),
    portraitUrl: ed('public/artworks/kamala_harris.jpg'),
    portraitHeadline: '卡玛拉·哈里斯 · 大选辩论舞台',
    portraitSubline: '全国代表大会主舞台与电视辩论直播同屏应援海报。',
    subject: 'CAMPAIGN TRAIL · RALLY SYNC',
    quoteHeadline: '巴拉克·奥巴马 · 竞选演说时代',
    quoteSubline: '“Yes We Can.” 从万人集会现场到时代背屏同步的丝网海报。',
    watchSummary: '奥巴马 · 桑德斯 · AOC · 哈里斯全球竞选海报同期刊',
  },
  {
    keywords: ['特朗普', '马克龙', '梅洛尼', '莫迪', '白宫', '爱丽舍', 'g7', 'trump', 'macron', 'meloni', 'modi'],
    imagePrimary: ed('public/artworks/donald_trump.jpg'),
    imageSecondary: ed('public/artworks/giorgia_meloni.jpg'),
    imageMono: ed('public/artworks/emmanuel_macron.jpg'),
    portraitUrl: ed('public/artworks/narendra_modi.jpg'),
    portraitHeadline: '纳伦德拉·莫迪 · 新德里全球峰会',
    portraitSubline: '新德里全球南方议程与二十国集团峰会时代红框封面。',
    subject: 'WORLD LEADERS · SUMMIT PRESS',
    quoteHeadline: '唐纳德·特朗普 · 白宫与时代封面',
    quoteSubline: '2025 官方总统肖像 · 华盛顿政治议程与全球峰会封面。',
    watchSummary: '特朗普 · 马克龙 · 梅洛尼 · 莫迪在任领袖时代封面',
  },
  {
    keywords: ['斯塔默', '辛鲍姆', '冯德莱恩', '米莱', '阿德恩', '默克尔', '马斯克', '黄仁勋', '峰会', '欧盟', 'starmer', 'sheinbaum', 'ursula', 'milei', 'merkel'],
    imagePrimary: ed('public/artworks/keir_starmer.jpg'),
    imageSecondary: ed('public/artworks/claudia_sheinbaum.jpg'),
    imageMono: ed('public/artworks/angela_merkel.jpg'),
    portraitUrl: ed('public/artworks/ursula_von_der_leyen.jpg'),
    portraitHeadline: '乌尔苏拉·冯德莱恩 · 布鲁塞尔',
    portraitSubline: '欧盟委员会与欧洲议会年度国情咨文报纸版画。',
    subject: 'GLOBAL PARLIAMENT · GOVERNANCE',
    quoteHeadline: '基尔·斯塔默 · 唐宁街十号',
    quoteSubline: '威斯敏斯特下议院辩论与英国执政日程新闻头版。',
    watchSummary: '斯塔默 · 辛鲍姆 · 冯德莱恩 · 米莱 · 默克尔 · 阿德恩',
  },
  {
    keywords: ['李光耀', '丘吉尔', '戴高乐', '甘地', '新加坡', '威斯敏斯特', 'lee kuan yew', 'churchill', 'gaulle', 'gandhi'],
    imagePrimary: ed('public/artworks/lee_kuan_yew.jpg'),
    imageSecondary: ed('public/artworks/charles_de_gaulle.jpg'),
    imageMono: ed('public/artworks/winston_churchill.jpg'),
    portraitUrl: ed('public/artworks/mahatma_gandhi.jpg'),
    portraitHeadline: '圣雄甘地 · 非暴力公民运动',
    portraitSubline: '“成为你希望在世界上看到的改变。” 1931 历史档案馆版画。',
    subject: 'HISTORIC STATESMEN · SILVER',
    quoteHeadline: '李光耀 · 新加坡与亚洲格局',
    quoteSubline: '以务实治国与跨代远见塑造现代城市国家的亚洲政治家银盐档案。',
    watchSummary: '李光耀 · 丘吉尔 · 戴高乐 · 甘地世纪政治家档案',
  },
  {
    keywords: ['肯尼迪', '林肯', '曼德拉', '马丁', '演说', '演讲', 'kennedy', 'lincoln', 'mandela', 'king'],
    imagePrimary: ed('public/artworks/john_f_kennedy.jpg'),
    imageSecondary: ed('public/artworks/nelson_mandela.jpg'),
    imageMono: ed('public/artworks/martin_luther_king.jpg'),
    portraitUrl: ed('public/artworks/abraham_lincoln.jpg'),
    portraitHeadline: '亚伯拉罕·林肯 · 葛底斯堡演说',
    portraitSubline: '“民有、民治、民享的政府必不从地球上消逝。” 湿版档案版画。',
    subject: 'CENTURY SPEECHES · ARCHIVE',
    quoteHeadline: '约翰·F·肯尼迪 · 就职与登月宣言',
    quoteSubline: '“不要问你的国家能为你做什么，而要问你能为国家做什么。”',
    watchSummary: '肯尼迪 · 林肯 · 曼德拉 · 马丁·路德·金演说集',
  },
];

function extractShortIntentLabel(raw: string, fallback: string): string {
  const clean = raw.trim();
  if (!clean) return fallback;
  const known = [
    '王家卫',
    '杨德昌',
    '是枝裕和',
    'Celine Song',
    '诺兰',
    '周杰伦',
    '陈奕迅',
    '王菲',
    '田馥甄',
    'IU',
    'Taylor Swift',
    'Billie Eilish',
    'Jennie',
    '藤井风',
    '宫崎骏',
    '吉卜力',
    '千与千寻',
    '新海诚',
    '你的名字',
    'EVA',
    '芙莉莲',
    '灌篮高手',
    '阿基拉',
    '孤独摇滚',
    '星际牛仔',
    '电锯人',
    '哪吒',
    '长安三万里',
    '时光代理人',
    '中国奇谭',
    '罗小黑',
    '雾山五行',
    '郑钦文',
    '樊振东',
    '孙颖莎',
    '王楚钦',
    '潘展乐',
    '全红婵',
    '谷爱凌',
    '周冠宇',
    '梅西',
    'C罗',
    '萨卡',
    '姆巴佩',
    '库里',
    '科比',
    '詹姆斯',
    '姚明',
    '费德勒',
    '黑神话',
    '悟空',
    '原神',
    '星穹铁道',
    '绝区零',
    '鸣潮',
    '明日方舟',
    '永劫无间',
    '燕云十六声',
    'Faker',
    's1mple',
    '无畏契约',
    'CS2',
    'DOTA',
    '艾尔登法环',
    '王国之泪',
    '塞尔达',
    '赛博朋克',
    '博德之门',
    '女神异闻录',
    '只狼',
    '荒野大镖客',
    '尼尔',
    '怪物猎人',
    '空洞骑士',
    '刘雯',
    '范冰冰',
    '草间弥生',
    '山本耀司',
    '三宅一生',
    '贝聿铭',
    '卢浮宫',
    '安藤忠雄',
    '葛饰北斋',
    '赫本',
    '香奈儿',
    '拉格斐',
    '麦昆',
    '赞达亚',
    '贝拉',
    '凯特·莫斯',
    '莫奈',
    '睡莲',
    '梵高',
    '星月夜',
    '克林姆特',
    '维米尔',
    '扎哈',
    '沃霍尔',
    '古根海姆',
    '罗丹',
    '奥巴马',
    '桑德斯',
    'AOC',
    '哈里斯',
    '特朗普',
    '马克龙',
    '梅洛尼',
    '莫迪',
    '斯塔默',
    '辛鲍姆',
    '冯德莱恩',
    '米莱',
    '阿德恩',
    '默克尔',
    '马斯克',
    '黄仁勋',
    '李光耀',
    '丘吉尔',
    '肯尼迪',
    '林肯',
    '曼德拉',
    '马丁·路德·金',
    '戴高乐',
    '甘地',
  ].find((name) => clean.toLowerCase().includes(name.toLowerCase()));
  if (known) return known;
  return clean.replace(/[，。！？、,.!?].*$/, '').slice(0, 11) || fallback;
}

function inferDefaultRefinement(
  intentText: string,
  universe: UniverseId,
): ProofRefinement {
  const isCinema = universe === 'cinema';
  const isMusic = universe === 'music';
  const isAnime = universe === 'anime';
  const isSport = universe === 'sport';
  const isGaming = universe === 'gaming';
  const isFashion = universe === 'fashion';
  const isPublic = universe === 'public';
  const low = intentText.toLowerCase();
  if (isPublic) {
    const subjects: string[] = [
      low.includes('竞选') || low.includes('海报') || low.includes('集会')
        ? '竞选应援海报'
        : '在任领袖头版',
    ];
    if (low.includes('金句') || low.includes('引语') || low.includes('演说')) {
      subjects.push('铅字演说引语');
    } else if (low.includes('银盐') || low.includes('底片')) {
      subjects.push('银盐纪实底片');
    } else {
      subjects.push('世纪演说肖像');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('金句') || low.includes('引语') || low.includes('演说')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('竞选') || low.includes('集会') ? '竞选集会同屏' : '全球峰会特刊',
      '演说原文摘录',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  if (isFashion) {
    const subjects: string[] = [
      low.includes('莫奈') || low.includes('梵高') || low.includes('建筑') || low.includes('卢浮宫')
        ? '馆藏名画 / 建筑'
        : '高定秀场大片',
    ];
    if (low.includes('银盐') || low.includes('赫本') || low.includes('香奈儿')) {
      subjects.push('设计大师肖像');
    } else if (low.includes('台词') || low.includes('金句')) {
      subjects.push('策展手记');
    } else {
      subjects.push('设计大师肖像');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('手记') || low.includes('金句')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('特展') || low.includes('美术馆') ? '美术馆特展日历' : '高定秀场 Look',
      '馆藏编号上新',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  if (isGaming) {
    const subjects: string[] = [
      low.includes('faker') || low.includes('s赛') || low.includes('s1mple')
        ? '选手定妆 / 赛场'
        : '游戏主视觉',
    ];
    if (low.includes('台词') || low.includes('金句')) {
      subjects.push('台词战报卡');
    } else if (low.includes('设定') || low.includes('原画')) {
      subjects.push('设定集原画');
    } else {
      subjects.push('选手定妆 / 赛场');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('金句') || low.includes('台词')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('版本') || low.includes('发售') ? '版本更新日历' : '高光决胜时刻',
      '典藏图鉴上新',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  if (isSport) {
    const subjects: string[] = [
      low.includes('球衣') || low.includes('德比') ? '经典球衣档案' : '赛前通道大片',
    ];
    if (low.includes('传奇') || low.includes('梅西') || low.includes('科比')) {
      subjects.push('传奇选手肖像');
    } else if (low.includes('金句') || low.includes('格言')) {
      subjects.push('战报金句');
    } else {
      subjects.push('传奇选手肖像');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('格言') || low.includes('金句')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('大满贯') || low.includes('奥运') ? '冠军赛季回顾' : '比赛日首发名单',
      '大赛倒计时',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  if (isAnime) {
    const subjects: string[] = [
      low.includes('孔版') || low.includes('riso') ? '双色孔版印画' : '原版视觉图',
    ];
    if (low.includes('分镜') || low.includes('海') || low.includes('暮色')) {
      subjects.push('剧场版分镜');
    } else if (low.includes('台词') || low.includes('独白')) {
      subjects.push('手写名台词');
    } else {
      subjects.push('剧场版分镜');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('台词') || low.includes('对白')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('点映') || low.includes('首映') ? '剧场版点映' : '原画师特绘',
      '番剧更新日历',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  if (isMusic) {
    const subjects: string[] = [
      low.includes('直拍') || low.includes('现场') ? '舞台直拍' : '独家写真',
    ];
    if (low.includes('后台') || low.includes('花絮') || low.includes('彩排')) {
      subjects.push('后台花絮');
    } else if (low.includes('肖像') || low.includes('特写')) {
      subjects.push('银盐肖像');
    } else {
      subjects.push('舞台直拍');
    }
    const tone: ProofToneChoice =
      low.includes('黑白') || low.includes('银盐')
        ? 'mono'
        : low.includes('歌词') || low.includes('手记')
          ? 'quote'
          : low.includes('无字') || low.includes('纯净')
            ? 'pure'
            : 'mix';
    const focus = [
      low.includes('花絮') || low.includes('幕后')
        ? '后台排练花絮'
        : '巡演造型更新',
      '杂志独家大片',
    ];
    return { subjects, tone, focus, shuffleSeed: 0 };
  }
  const subjects: string[] = ['原版海报'];
  if (low.includes('导演') || low.includes('演员') || low.includes('肖像')) {
    subjects.push('导演/影人肖像');
  } else if (low.includes('雨') || low.includes('夜') || low.includes('霓虹')) {
    subjects.push('雨夜与霓虹');
  } else {
    subjects.push('经典剧照');
  }
  const tone: ProofToneChoice =
    low.includes('黑白') || low.includes('银盐')
      ? 'mono'
      : low.includes('台词') || low.includes('对白')
        ? 'quote'
        : low.includes('无字') || low.includes('纯净')
          ? 'pure'
          : 'mix';
  const focus = [
    low.includes('戛纳') || low.includes('影展') ? '影展获奖动态' : '4K 修复与重映',
    '经典台词考据',
  ];
  return { subjects, tone, focus, shuffleSeed: 0 };
}

function resolveStyleForSlot(
  slot: 0 | 1 | 2,
  tone: ProofToneChoice,
  universe: UniverseId,
): { style: 'pure' | 'cinema' | 'journal' | 'magazine' | 'pixel' | 'matchday' | 'broadsheet'; mono: boolean; tag: string } {
  const isCinema = universe === 'cinema';
  const isMusic = universe === 'music';
  const isAnime = universe === 'anime';
  const isSport = universe === 'sport';
  const isGaming = universe === 'gaming';
  const isFashion = universe === 'fashion';
  const isPublic = universe === 'public';
  const editorialStyle = isCinema
    ? 'cinema'
    : isMusic
      ? 'magazine'
      : isAnime
        ? 'pixel'
        : isSport
          ? 'matchday'
          : isGaming
            ? 'pixel'
            : isFashion
              ? 'magazine'
              : isPublic
                ? 'broadsheet'
                : 'journal';
  if (tone === 'pure') {
    return { style: 'pure', mono: false, tag: `0${slot + 1} · 纯净满幅` };
  }
  if (tone === 'quote') {
    return {
      style: editorialStyle,
      mono: false,
      tag: isMusic
        ? `0${slot + 1} · 刊头歌词`
        : isCinema
          ? `0${slot + 1} · 银幕对白`
          : isAnime
            ? `0${slot + 1} · 孔版台词`
            : isSport
              ? `0${slot + 1} · 比赛日战报`
              : isGaming
                ? `0${slot + 1} · 战术图鉴`
                : isFashion
                  ? `0${slot + 1} · 艺廊季刊`
                  : isPublic
                    ? `0${slot + 1} · 时代头版`
                    : `0${slot + 1} · 手记排版`,
    };
  }
  if (tone === 'mono') {
    return {
      style: slot === 1 && isCinema ? 'cinema' : 'pure',
      mono: true,
      tag: isAnime
        ? `0${slot + 1} · 银盐网点`
        : isGaming
          ? `0${slot + 1} · 银盐传奇`
          : isFashion
            ? `0${slot + 1} · 艺廊银盐`
            : isPublic
              ? `0${slot + 1} · 头版银盐`
              : `0${slot + 1} · 银盐黑白`,
    };
  }
  // 'mix'
  if (slot === 0) {
    return {
      style: 'pure',
      mono: false,
      tag: isMusic
        ? '01 · 独家写真'
        : isAnime
          ? '01 · 典藏原画'
          : isSport
            ? '01 · 赛场画报'
            : isGaming
              ? '01 · 官方主视觉'
              : isFashion
                ? '01 · 馆藏原版'
                : isPublic
                  ? '01 · 时代封面'
                  : '01 · 纯净剧照',
    };
  }
  if (slot === 1) {
    return {
      style: editorialStyle,
      mono: false,
      tag: isCinema
        ? '02 · 银幕对白'
        : isMusic
          ? '02 · 写真刊头'
          : isAnime
            ? '02 · 孔版台词'
            : isSport
              ? '02 · 比赛日战报'
              : isGaming
                ? '02 · 战术图鉴'
                : isFashion
                  ? '02 · 艺廊季刊'
                  : isPublic
                    ? '02 · 报纸档案'
                    : '02 · 手记排版',
    };
  }
  return {
    style: 'pure',
    mono: true,
    tag: isAnime
      ? '03 · 银盐网点'
      : isGaming
        ? '03 · 银盐传奇'
        : isFashion
          ? '03 · 艺廊银盐'
          : isPublic
            ? '03 · 头版银盐'
            : '03 · 银盐黑白',
  };
}

function buildDarkroomProofFrames(
  intentText: string,
  universe: UniverseId,
  blueprint?: AgentBlueprint,
  refinement?: ProofRefinement,
): ProofDraft {
  const cleanIntent = intentText.trim();
  const isCinema = universe === 'cinema';
  const isMusic = universe === 'music';
  const isAnime = universe === 'anime';
  const isSport = universe === 'sport';
  const isGaming = universe === 'gaming';
  const isFashion = universe === 'fashion';
  const isPublic = universe === 'public';
  const tone: ProofToneChoice = refinement?.tone ?? 'mix';
  const shift = refinement?.shuffleSeed ?? 0;
  const wantsPortrait = Boolean(
    refinement?.subjects.includes('导演/影人肖像') ||
      refinement?.subjects.includes('后台花絮') ||
      refinement?.subjects.includes('银盐肖像') ||
      refinement?.subjects.includes('剧场版分镜') ||
      refinement?.subjects.includes('传奇选手肖像') ||
      refinement?.subjects.includes('选手定妆 / 赛场') ||
      refinement?.subjects.includes('设计大师肖像') ||
      refinement?.subjects.includes('银盐纪实底片') ||
      refinement?.subjects.includes('世纪演说肖像') ||
      refinement?.subjects.includes('人物肖像'),
  );
  const focusNote =
    refinement?.focus && refinement.focus.length > 0
      ? refinement.focus.join(' · ')
      : undefined;

  if (blueprint) {
    const vars = blueprint.variants;
    const pick = (offset: number) => vars[(offset + shift) % vars.length];
    const v0 = pick(0);
    const v1 = pick(1);
    const v2 = pick(2);
    const title = cleanIntent
      ? extractShortIntentLabel(cleanIntent, blueprint.name)
      : blueprint.name;
    const subject = blueprint.defaultSubject;

    const s0 = resolveStyleForSlot(0, tone, universe);
    const s1 = resolveStyleForSlot(1, tone, universe);
    const s2 = resolveStyleForSlot(2, tone, universe);

    const ruleSource = isCinema
      ? CINEMA_MATCH_RULES
      : isMusic
        ? MUSIC_MATCH_RULES
        : isAnime
          ? ANIME_MATCH_RULES
          : isSport
            ? SPORT_MATCH_RULES
            : isGaming
              ? GAMING_MATCH_RULES
              : isFashion
                ? FASHION_MATCH_RULES
                : isPublic
                  ? PUBLIC_MATCH_RULES
                  : [];
    const matchedRule = ruleSource.find((r) =>
      r.keywords.some((kw) =>
        `${blueprint.name} ${cleanIntent}`.toLowerCase().includes(kw.toLowerCase()),
      ),
    );

    const frames: EditorialCardSpec[] = [
      {
        id: `proof-${blueprint.id}-0-${shift}`,
        style: s0.style,
        mono: s0.mono,
        subject,
        headline: v0.headline,
        subline: v0.subline,
        metaLeft: v0.metaLeft,
        metaRight: s0.tag,
        imageUrl: v0.imageUrl,
        editorialNote: v0.editorialNote,
      },
      {
        id: `proof-${blueprint.id}-1-${shift}`,
        style: s1.style,
        mono: s1.mono,
        subject,
        headline:
          wantsPortrait && matchedRule?.portraitHeadline
            ? matchedRule.portraitHeadline
            : v1.headline,
        subline:
          wantsPortrait && matchedRule?.portraitSubline
            ? matchedRule.portraitSubline
            : v1.subline,
        metaLeft: v1.metaLeft,
        metaRight:
          wantsPortrait && matchedRule?.portraitUrl
            ? isMusic
              ? '音乐人肖像'
              : isAnime
                ? '角色原画'
                : isSport
                  ? '传奇肖像'
                  : isGaming
                    ? '选手/角色版'
                    : isFashion
                      ? '大师与缪斯'
                      : isPublic
                        ? '时代人物志'
                        : '影人肖像'
            : s1.tag,
        imageUrl:
          wantsPortrait && matchedRule?.portraitUrl
            ? matchedRule.portraitUrl
            : v1.imageUrl,
        editorialNote:
          wantsPortrait && matchedRule?.portraitSubline
            ? matchedRule.portraitSubline
            : v1.editorialNote,
      },
      {
        id: `proof-${blueprint.id}-2-${shift}`,
        style: s2.style,
        mono: s2.mono,
        subject,
        headline: v2.headline,
        subline: v2.subline,
        metaLeft: v2.metaLeft,
        metaRight: s2.tag,
        imageUrl: v2.imageUrl,
        editorialNote: v2.editorialNote,
      },
    ];

    return {
      intentText: cleanIntent || blueprint.name,
      displayTitle: title,
      shortLabel: blueprint.shortTabLabel ?? title.slice(0, 10),
      blueprintId: blueprint.id,
      watchSummary: focusNote ?? blueprint.watchSummary ?? blueprint.description,
      frames,
    };
  }

  const lower = cleanIntent.toLowerCase();
  const matchedRule = isCinema
    ? CINEMA_MATCH_RULES.find((r) =>
        r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
      ) ?? CINEMA_MATCH_RULES[0]
    : isMusic
      ? MUSIC_MATCH_RULES.find((r) =>
          r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
        ) ?? MUSIC_MATCH_RULES[0]
      : isAnime
        ? ANIME_MATCH_RULES.find((r) =>
            r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
          ) ?? ANIME_MATCH_RULES[0]
        : isSport
          ? SPORT_MATCH_RULES.find((r) =>
              r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
            ) ?? SPORT_MATCH_RULES[0]
          : isGaming
            ? GAMING_MATCH_RULES.find((r) =>
                r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
              ) ?? GAMING_MATCH_RULES[0]
            : isFashion
              ? FASHION_MATCH_RULES.find((r) =>
                  r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
                ) ?? FASHION_MATCH_RULES[0]
              : isPublic
                ? PUBLIC_MATCH_RULES.find((r) =>
                    r.keywords.some((kw) => lower.includes(kw.toLowerCase())),
                  ) ?? PUBLIC_MATCH_RULES[0]
                : null;

  if (matchedRule) {
    const shortTitle = extractShortIntentLabel(cleanIntent, matchedRule.quoteHeadline);
    const s0 = resolveStyleForSlot(0, tone, universe);
    const s1 = resolveStyleForSlot(1, tone, universe);
    const s2 = resolveStyleForSlot(2, tone, universe);
    const poolImgs = [
      matchedRule.imagePrimary,
      matchedRule.imageSecondary,
      matchedRule.imageMono,
    ];
    const img0 = poolImgs[shift % 3];
    const img1 =
      wantsPortrait && matchedRule.portraitUrl
        ? matchedRule.portraitUrl
        : poolImgs[(shift + 1) % 3];
    const img2 = poolImgs[(shift + 2) % 3];

    const frames: EditorialCardSpec[] = [
      {
        id: `proof-custom-0-${shift}-${Date.now()}`,
        style: s0.style,
        mono: s0.mono,
        subject: matchedRule.subject,
        headline: matchedRule.quoteHeadline,
        subline: matchedRule.quoteSubline,
        metaLeft: isMusic
          ? 'LIVE PROOF'
          : isAnime
            ? 'KEY VISUAL'
            : isSport
              ? 'MATCHDAY'
              : isGaming
                ? 'ARENA KEY ART'
                : isPublic
                  ? 'PRESS COVER'
                  : '35MM PROOF',
        metaRight: s0.tag,
        imageUrl: img0,
        editorialNote: undefined,
      },
      {
        id: `proof-custom-1-${shift}-${Date.now()}`,
        style: s1.style,
        mono: s1.mono,
        subject: matchedRule.subject,
        headline:
          wantsPortrait && matchedRule.portraitHeadline
            ? matchedRule.portraitHeadline
            : matchedRule.quoteHeadline,
        subline:
          wantsPortrait && matchedRule.portraitSubline
            ? matchedRule.portraitSubline
            : matchedRule.quoteSubline,
        metaLeft: isMusic
          ? 'MASTER TAPE'
          : isAnime
            ? 'TOKYO ARTBOOK'
            : isSport
              ? 'EDITION PLATE'
              : isGaming
                ? 'HUD EDITION'
                : isPublic
                  ? 'BROADSHEET'
                  : 'RESTORED 4K',
        metaRight:
          wantsPortrait && matchedRule.portraitUrl
            ? isMusic
              ? '音乐人肖像'
              : isAnime
                ? '角色原画'
                : isSport
                  ? '传奇肖像'
                  : isGaming
                    ? '选手/角色版'
                    : isFashion
                      ? '大师与缪斯'
                      : isPublic
                        ? '时代人物志'
                        : '影人肖像'
            : s1.tag,
        imageUrl: img1,
        editorialNote:
          wantsPortrait && matchedRule.portraitSubline
            ? matchedRule.portraitSubline
            : undefined,
      },
      {
        id: `proof-custom-2-${shift}-${Date.now()}`,
        style: s2.style,
        mono: s2.mono,
        subject: matchedRule.subject,
        headline: matchedRule.quoteHeadline,
        subline: matchedRule.quoteSubline,
        metaLeft: isMusic
          ? 'TRI-X 400'
          : isAnime
            ? 'RISO MONO'
            : isSport
              ? 'SILVER LEGEND'
              : isGaming
                ? 'SILVER LEGEND'
                : isPublic
                  ? 'SILVER GELATIN'
                  : 'KODAK 5222',
        metaRight: s2.tag,
        imageUrl: img2,
        editorialNote: undefined,
      },
    ];
    return {
      intentText: cleanIntent || matchedRule.quoteHeadline,
      displayTitle: shortTitle,
      shortLabel: shortTitle.slice(0, 10),
      watchSummary: focusNote ?? matchedRule.watchSummary,
      frames,
    };
  }

  // Non-cinema/music fallback proof frames from active universe blueprints
  const pool = AGENT_BLUEPRINTS.filter((b) => b.category === universe);
  const baseBp = pool[shift % Math.max(1, pool.length)] ?? AGENT_BLUEPRINTS[0];
  const v0 = baseBp.variants[0];
  const v1 = baseBp.variants[1] ?? baseBp.variants[0];
  const shortTitle = extractShortIntentLabel(cleanIntent, baseBp.name);
  const s0 = resolveStyleForSlot(0, tone, universe);
  const s1 = resolveStyleForSlot(1, tone, universe);
  const s2 = resolveStyleForSlot(2, tone, universe);

  return {
    intentText: cleanIntent || baseBp.name,
    displayTitle: shortTitle,
    shortLabel: shortTitle.slice(0, 10),
    blueprintId: baseBp.id,
    watchSummary: focusNote ?? baseBp.watchSummary ?? baseBp.description,
    frames: [
      {
        id: `proof-uni-0-${shift}-${Date.now()}`,
        style: s0.style,
        mono: s0.mono,
        subject: cleanIntent || baseBp.defaultSubject,
        headline: v0.headline,
        subline: v0.subline,
        metaLeft: v0.metaLeft,
        metaRight: s0.tag,
        imageUrl: v0.imageUrl,
        editorialNote: v0.editorialNote,
      },
      {
        id: `proof-uni-1-${shift}-${Date.now()}`,
        style: s1.style,
        mono: s1.mono,
        subject: cleanIntent || baseBp.defaultSubject,
        headline: v1.headline,
        subline: v1.subline,
        metaLeft: v1.metaLeft,
        metaRight: s1.tag,
        imageUrl: v1.imageUrl,
        editorialNote: v1.editorialNote,
      },
      {
        id: `proof-uni-2-${shift}-${Date.now()}`,
        style: s2.style,
        mono: s2.mono,
        subject: cleanIntent || baseBp.defaultSubject,
        headline: v0.headline,
        subline: v0.subline,
        metaLeft: 'SILVER PRINT',
        metaRight: s2.tag,
        imageUrl: v0.imageUrl,
        editorialNote: v0.editorialNote,
      },
    ],
  };
}

export function AgentsTab({
  state,
  authenticated,
  activeUniverse,
  currentDisplay,
  onRequireLogin,
  onOpenPreview,
  onGoToResonate,
}: AgentsTabProps) {
  const isCinema = activeUniverse === 'cinema';
  const isMusic = activeUniverse === 'music';
  const isAnime = activeUniverse === 'anime';
  const isSport = activeUniverse === 'sport';
  const isGaming = activeUniverse === 'gaming';
  const isFashion = activeUniverse === 'fashion';
  const isPublic = activeUniverse === 'public';
  const universeProfile = getUniverseProfile(activeUniverse);
  const darkroomConfig = UNIVERSE_DARKROOM_CONFIG[activeUniverse];
  const accentSolidText =
    activeUniverse === 'cinema' || activeUniverse === 'gaming'
      ? 'text-[#080706]'
      : 'text-white';
  const primaryBtnCls = AMBIENT_PRIMARY_BTN;

  const [activeRollIdx, setActiveRollIdx] = useState(0);
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [developKeys, setDevelopKeys] = useState<Record<string, number>>({});
  const [refreshingIds, setRefreshingIds] = useState<Record<string, boolean>>({});
  const carouselRef = useRef<HTMLDivElement | null>(null);

  // Darkroom Whisper Bar (top of page)
  const [quickWish, setQuickWish] = useState('');
  const [voiceListening, setVoiceListening] = useState(false);

  // Darkroom 1-Step Proof-First Sheet
  const [proofDraft, setProofDraft] = useState<ProofDraft | null>(null);
  const [proofFrameIdx, setProofFrameIdx] = useState(0);
  const [proofCadence, setProofCadence] = useState<AgentCadence>('weekly');
  const [proofSourceBp, setProofSourceBp] = useState<AgentBlueprint | undefined>(
    undefined,
  );
  const [showRefineDetails, setShowRefineDetails] = useState(false);
  const [refineIntent, setRefineIntent] = useState('');
  const [refineSubjects, setRefineSubjects] = useState<string[]>([
    darkroomConfig.subjects[0],
    darkroomConfig.subjects[1],
  ]);
  const [refineTone, setRefineTone] = useState<ProofToneChoice>('mix');
  const [refineFocus, setRefineFocus] = useState<string[]>([
    darkroomConfig.focuses[0],
    darkroomConfig.focuses[1],
  ]);
  const [proofShuffleSeed, setProofShuffleSeed] = useState(0);
  const [luckySlot, setLuckySlot] = useState<{
    idx: number;
    prevLabel: string | null;
    tick: number;
  }>({ idx: 0, prevLabel: null, tick: 0 });

  // Layer A Taste Nudge Drawer
  const [nudgeTarget, setNudgeTarget] = useState<AgentCompanion | null>(null);
  const [confirmRemoveRoll, setConfirmRemoveRoll] = useState(false);

  // Ticket-Stub Friend Send Sheet
  const [quickSendCard, setQuickSendCard] = useState<EditorialCardSpec | null>(
    null,
  );
  const [quickSendNote, setQuickSendNote] = useState('');

  // Social Poster Share Sheet
  const [shareSheet, setShareSheet] = useState<{
    card: EditorialCardSpec;
    posterUrl: string;
  } | null>(null);

  const renderOverlay = (node: ReactNode) => {
    const host =
      typeof document !== 'undefined'
        ? document.getElementById('xingwu-overlay-root')
        : null;
    return host ? createPortal(node, host) : node;
  };

  // Active rolls strictly scoped to the current universe; sample fallback only when logged out
  const displayRolls = useMemo<{
    rolls: AgentCompanion[];
    isSampleFallback: boolean;
  }>(() => {
    const universeAgents = state.agents.filter(
      (a) => a.category === activeUniverse,
    );
    if (authenticated) {
      return { rolls: universeAgents, isSampleFallback: false };
    }

    const uniBlueprints = AGENT_BLUEPRINTS.filter(
      (b) => b.category === activeUniverse,
    ).slice(0, 2);
    const fallbackList =
      uniBlueprints.length > 0 ? uniBlueprints : AGENT_BLUEPRINTS.slice(0, 2);

    const sampleRolls: AgentCompanion[] = fallbackList.map((bp) => {
      const cards: EditorialCardSpec[] = bp.variants.map((v, i) => ({
        id: `sample-${bp.id}-${i}`,
        style: bp.style,
        subject: bp.defaultSubject,
        ...v,
      }));
      return {
        id: `sample-${bp.id}`,
        blueprintId: bp.id,
        name: bp.name,
        shortLabel: bp.shortTabLabel ?? bp.name,
        subject: bp.defaultSubject,
        category: bp.category,
        style: bp.style,
        triggers: bp.triggers,
        cadence: (bp.weeklyCost ?? 15) >= 30 ? 'daily' : 'weekly',
        weeklyCost: bp.weeklyCost ?? 15,
        shareAsRecipe: false,
        nextMomentLabel: '示例胶片卷 · 登录后可专属订阅',
        lastUpdatedLabel: '本期',
        watchSummary: bp.watchSummary ?? bp.description,
        variantIndex: 0,
        latestCard: cards[0],
        historyCards: cards,
      };
    });

    return { rolls: sampleRolls, isSampleFallback: true };
  }, [authenticated, state.agents, activeUniverse]);

  const safeRollIdx = Math.min(
    activeRollIdx,
    Math.max(0, displayRolls.rolls.length - 1),
  );
  const activeRoll = displayRolls.rolls[safeRollIdx];
  const rollFrames = useMemo(() => {
    if (!activeRoll) return [];
    const list =
      activeRoll.historyCards && activeRoll.historyCards.length > 0
        ? activeRoll.historyCards
        : [activeRoll.latestCard];
    return list.slice(0, 4);
  }, [activeRoll]);

  const safeFrameIdx = Math.min(activeFrameIdx, Math.max(0, rollFrames.length - 1));
  const activeFrame = rollFrames[safeFrameIdx] ?? activeRoll?.latestCard;

  // Sync horizontal scroll when switching roll
  useEffect(() => {
    setActiveFrameIdx(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeRoll?.id]);

  // Reset roll selection when universe switches
  useEffect(() => {
    setActiveRollIdx(0);
    setActiveFrameIdx(0);
  }, [activeUniverse]);

  const scrollToFrame = (idx: number) => {
    setActiveFrameIdx(idx);
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== safeFrameIdx && idx >= 0 && idx < rollFrames.length) {
      setActiveFrameIdx(idx);
    }
  };

  const scrollPageTop = () => {
    if (typeof document !== 'undefined') {
      document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFreshFrame = (roll: AgentCompanion) => {
    if (displayRolls.isSampleFallback || !authenticated) {
      const next = (safeFrameIdx + 1) % Math.max(1, rollFrames.length);
      scrollToFrame(next);
      return;
    }
    if (refreshingIds[roll.id]) return;
    setRefreshingIds((prev) => ({ ...prev, [roll.id]: true }));
    window.setTimeout(() => {
      const nextCard = regenerateAgentCard(roll.id);
      setRefreshingIds((prev) => ({ ...prev, [roll.id]: false }));
      if (nextCard) {
        scrollToFrame(0);
        setDevelopKeys((prev) => ({
          ...prev,
          [roll.id]: (prev[roll.id] ?? 0) + 1,
        }));
        toast.success(`已切换「${roll.shortLabel ?? roll.name}」新一帧`);
      }
    }, 360);
  };

  const applyRefinementAndBuild = (
    intent: string,
    bp: AgentBlueprint | undefined,
    refinement: ProofRefinement,
  ) => {
    const draft = buildDarkroomProofFrames(intent, activeUniverse, bp, refinement);
    setProofSourceBp(bp);
    setProofDraft(draft);
    setProofFrameIdx(0);
  };

  // Open 1-step instant proof directly from Whisper Bar or Zine Shelf
  const openInstantProof = (intentText: string, bp?: AgentBlueprint) => {
    const clean = intentText.trim() || moodSeeds[0].intent;
    const defaults = inferDefaultRefinement(clean, activeUniverse);
    setShowRefineDetails(false);
    setRefineIntent(clean);
    setRefineSubjects(defaults.subjects);
    setRefineTone(defaults.tone);
    setRefineFocus(defaults.focus);
    setProofShuffleSeed(0);
    setProofCadence('weekly');
    applyRefinementAndBuild(clean, bp, defaults);
  };

  const openShelfProof = (bp: AgentBlueprint) => {
    if (authenticated) {
      const existingIdx = displayRolls.rolls.findIndex(
        (r) => r.blueprintId === bp.id,
      );
      if (existingIdx >= 0) {
        setActiveRollIdx(existingIdx);
        setActiveFrameIdx(0);
        scrollPageTop();
        toast.info('该卷已在今日洗片台，已为你切换');
        return;
      }
    }
    openInstantProof(bp.name, bp);
  };

  const handleToneChipSelect = (nextTone: ProofToneChoice) => {
    setRefineTone(nextTone);
    const nextIntent = refineIntent.trim() || moodSeeds[0].intent;
    applyRefinementAndBuild(nextIntent, proofSourceBp, {
      subjects: refineSubjects,
      tone: nextTone,
      focus: refineFocus,
      shuffleSeed: proofShuffleSeed,
    });
  };

  const developRefinedProof = () => {
    const nextSeed = 0;
    setProofShuffleSeed(nextSeed);
    const nextIntent = refineIntent.trim() || moodSeeds[0].intent;
    applyRefinementAndBuild(nextIntent, proofSourceBp, {
      subjects: refineSubjects,
      tone: refineTone,
      focus: refineFocus,
      shuffleSeed: nextSeed,
    });
    setShowRefineDetails(false);
  };

  const handleVoiceWhisper = () => {
    if (voiceListening) return;
    setVoiceListening(true);
    window.setTimeout(() => {
      setVoiceListening(false);
      const sample = isCinema
        ? '最近很迷杨德昌的台北夜景，想要带一点孤独感'
        : isMusic
          ? '想要田馥甄和 IU 的独家巡演写真，多加几张后台化妆间花絮'
          : isAnime
            ? '想要宫崎骏《千与千寻》海上列车，或者 EVA 东京银盐原画'
            : isSport
              ? '想要郑钦文巴黎夺金画报，或樊振东与孙颖莎国乒特刊'
              : isGaming
                ? '想要《黑神话：悟空》天命人画报，或 Faker 五冠王银盐传奇'
                : isFashion
                  ? '想要刘雯巴黎高定、奥黛丽赫本银盐肖像，或莫奈《睡莲》馆藏'
                  : isPublic
                    ? '想要奥巴马竞选丝网海报、特朗普白宫封面，或李光耀银盐演说档案'
                    : moodSeeds[0].intent;
      setQuickWish(sample);
      toast.success('已识别语音灵感，点「先洗小样」试试看');
    }, 950);
  };

  const shuffleProofSamples = () => {
    const nextSeed = proofShuffleSeed + 1;
    setProofShuffleSeed(nextSeed);
    const nextIntent = refineIntent.trim() || moodSeeds[0].intent;
    applyRefinementAndBuild(nextIntent, proofSourceBp, {
      subjects: refineSubjects,
      tone: refineTone,
      focus: refineFocus,
      shuffleSeed: nextSeed,
    });
  };

  const handleJoinContactSheet = () => {
    if (!proofDraft) return;
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const res = subscribeDarkroomRoll({
      name: proofDraft.displayTitle,
      shortLabel: proofDraft.shortLabel,
      subject: proofDraft.frames[0]?.subject ?? proofDraft.displayTitle,
      category: activeUniverse,
      cadence: proofCadence,
      cards: proofDraft.frames,
      watchSummary: proofDraft.watchSummary,
      blueprintId: proofDraft.blueprintId,
    });
    if (!res.ok) {
      toast.error(res.reason ?? '加入未能完成');
      return;
    }
    const plan = AGENT_CADENCE_PLANS[proofCadence];
    const title = proofDraft.shortLabel;
    setProofDraft(null);
    setQuickWish('');
    setActiveRollIdx(0);
    setActiveFrameIdx(0);
    if (res.agent) {
      setDevelopKeys((prev) => ({
        ...prev,
        [res.agent!.id]: (prev[res.agent!.id] ?? 0) + 1,
      }));
    }
    scrollPageTop();
    toast.success(`已加入今日洗片台 ·「${title}」`, {
      description: `${plan.nextLabel}（每次需你手动确认上屏）`,
    });
  };

  const handleApplyTasteNudge = (nudge: TasteNudgeId) => {
    if (!nudgeTarget) return;
    if (!authenticated) {
      setNudgeTarget(null);
      onRequireLogin();
      return;
    }
    const res = nudgeAgentTaste(nudgeTarget.id, nudge);
    if (res.ok) {
      setDevelopKeys((prev) => ({
        ...prev,
        [nudgeTarget.id]: (prev[nudgeTarget.id] ?? 0) + 1,
      }));
      const picked = TASTE_NUDGE_OPTIONS.find((o) => o.id === nudge);
      toast.success(`已微调为「${picked?.label}」`, {
        description: '已按新口味更新。',
      });
      setNudgeTarget(null);
    }
  };

  const handleOpenShareSheet = async (card: EditorialCardSpec) => {
    try {
      const cardUrl = await renderEditorialCard(card);
      const posterUrl = await renderSharePoster(card, cardUrl);
      setShareSheet({ card, posterUrl });
    } catch {
      toast.error('生成分享画报时遇到一点小问题');
    }
  };

  const handleCopyShareCaption = async (card: EditorialCardSpec) => {
    const notePart = card.editorialNote ? `\n${card.editorialNote}` : '';
    const caption = `「${card.headline}」— ${card.subject}\n${card.subline}${notePart}\n#星坞${universeProfile.darkroomTabLabel}`;
    try {
      await navigator.clipboard.writeText(caption);
      toast.success('已复制配文文案');
    } catch {
      toast.success('请长按图片保存后分享');
    }
  };

  const moodSeeds = isCinema
    ? CINEMA_MOOD_SEEDS
    : UNIVERSE_MOOD_SEEDS[activeUniverse] ?? CINEMA_MOOD_SEEDS;

  const shelfBlueprints = AGENT_BLUEPRINTS.filter(
    (b) => b.category === activeUniverse,
  );

  const luckyPool = useMemo(() => {
    const seedIds = new Set(
      moodSeeds.map((s) => s.blueprintId).filter(Boolean) as string[],
    );
    const seedEntries = moodSeeds.map((s) => ({
      id: s.id,
      label: s.label,
      intent: s.intent,
      blueprintId: s.blueprintId,
    }));
    const trendingEntries = [...shelfBlueprints]
      .sort((a, b) => b.cloneCount - a.cloneCount)
      .filter((bp) => !seedIds.has(bp.id))
      .map((bp) => ({
        id: `trend-${bp.id}`,
        label: bp.shortTabLabel ?? bp.name,
        intent: bp.watchSummary ?? bp.description,
        blueprintId: bp.id,
      }));
    return [...seedEntries, ...trendingEntries];
  }, [moodSeeds, shelfBlueprints]);

  const rollLucky = () => {
    if (luckyPool.length <= 1) return;
    setLuckySlot((prev) => {
      const poolLen = luckyPool.length;
      const currentIdx = prev.idx % poolLen;
      let nextIdx = Math.floor(Math.random() * poolLen);
      if (nextIdx === currentIdx) nextIdx = (currentIdx + 1) % poolLen;
      return {
        idx: nextIdx,
        prevLabel: luckyPool[currentIdx]?.label ?? null,
        tick: prev.tick + 1,
      };
    });
  };

  useEffect(() => {
    setLuckySlot({ idx: 0, prevLabel: null, tick: 0 });
  }, [activeUniverse]);

  useEffect(() => {
    if (luckyPool.length <= 1 || proofDraft !== null) return;
    const timer = window.setInterval(rollLucky, 4200);
    return () => window.clearInterval(timer);
  }, [luckyPool, proofDraft]);

  const currentLucky =
    luckyPool[luckySlot.idx % Math.max(1, luckyPool.length)] ?? moodSeeds[0];

  const handleFeelingLucky = () => {
    if (!currentLucky) return;
    const linkedBp = currentLucky.blueprintId
      ? AGENT_BLUEPRINTS.find((b) => b.id === currentLucky.blueprintId)
      : undefined;
    openInstantProof(currentLucky.intent, linkedBp);
    rollLucky();
  };

  const renderZineShelfCard = (bp: AgentBlueprint, aspectClass: string) => {
    const coverSpec: EditorialCardSpec = {
      id: `zine-${bp.id}`,
      style: bp.style,
      subject: bp.defaultSubject,
      ...bp.variants[0],
      imageUrl: bp.shelfCoverUrl ?? bp.variants[0].imageUrl,
    };
    const isOnTable =
      authenticated && state.agents.some((a) => a.blueprintId === bp.id);

    return (
      <button
        key={bp.id}
        type="button"
        onClick={() => openShelfProof(bp)}
        className="relative z-10 w-full text-left group space-y-2"
      >
        <div
          className={`relative ${aspectClass} w-full u-media-frame overflow-hidden ring-1 ring-foreground/[0.06] shadow-[0_14px_32px_rgba(0,0,0,0.20)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.62)] transition-transform duration-500 group-hover:-translate-y-0.5`}
        >
          <EditorialCardView
            spec={coverSpec}
            className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
          />
          {isOnTable && (
            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-sm text-white/95 font-mono text-[8.5px] leading-none">
              已在洗片台
            </span>
          )}
        </div>

        <div className="px-0.5 space-y-0.5">
          <h4 className="font-editorial text-[13.5px] font-semibold text-foreground truncate leading-snug">
            {bp.name}
          </h4>
          <p className="font-mono text-[10px] text-soft-3 tabular-nums truncate">
            {bp.cloneCount.toLocaleString()} 人在追 · 免费加片
          </p>
        </div>
      </button>
    );
  };

  const renderSubmergedTitle = (
    title: string,
    sub: string,
    align: 'left' | 'right',
    large = false,
    delaySec = 0,
  ) => (
    <div
      aria-hidden="true"
      style={{ animationDelay: `${delaySec}s` }}
      className={`pointer-events-none select-none relative z-0 -mb-2 px-0.5 submerged-float ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <p
        className={`font-editorial font-black leading-[0.95] tracking-[0.06em] blur-[0.3px] ${
          large
            ? 'text-[26px] text-foreground/[0.12]'
            : 'text-[22px] text-foreground/[0.10]'
        }`}
      >
        {title}
      </p>
      <p className="font-mono text-[8px] tracking-[0.28em] text-foreground/[0.16] uppercase mt-0.5">
        {sub}
      </p>
    </div>
  );

  const renderMasonryShelf = (items: AgentBlueprint[], offsetSeed = 0) => {
    const leftItems = items.filter((_, i) => i % 2 === 0);
    const rightItems = items.filter((_, i) => i % 2 === 1);
    return (
      <div className="relative z-10 grid grid-cols-2 gap-x-4 items-start">
        <div className="pt-4 flex flex-col gap-6">
          {leftItems.map((bp, idx) => (
            <div key={bp.id} className="contents">
              {renderZineShelfCard(
                bp,
                SHELF_ASPECTS[(idx * 2 + offsetSeed) % SHELF_ASPECTS.length],
              )}
              {(isCinema || isMusic || isAnime || isSport || isGaming || isFashion || isPublic) &&
                idx === 0 &&
                leftItems.length > 1 &&
                renderSubmergedTitle(
                  isMusic
                    ? '华语巨星'
                    : isAnime
                      ? '大师原画'
                      : isSport
                        ? '中国冠军'
                        : isGaming
                          ? '国产大作'
                          : isFashion
                            ? '东方风尚'
                            : isPublic
                              ? '竞选现场'
                              : '导演宇宙',
                  isMusic
                    ? 'MANDOPOP ICONS'
                    : isAnime
                      ? 'AUTEUR ANIME'
                      : isSport
                        ? 'CN CHAMPIONS'
                        : isGaming
                          ? 'CN AAA & GACHA'
                          : isFashion
                            ? 'ASIAN COUTURE & ART'
                            : isPublic
                              ? 'CAMPAIGN TRAIL'
                              : 'AUTEUR UNIVERSE',
                  'left',
                  false,
                  -1.8,
                )}
              {(isCinema || isMusic || isAnime || isSport || isGaming || isFashion || isPublic) &&
                idx === 2 &&
                leftItems.length > 3 &&
                renderSubmergedTitle(
                  isMusic
                    ? '全球巡演'
                    : isAnime
                      ? '赛博深夜'
                      : isSport
                        ? '极速传奇'
                        : isGaming
                          ? '殿堂神作'
                          : isFashion
                            ? '美术馆藏'
                            : isPublic
                              ? '世纪演说'
                              : '银幕情绪',
                  isMusic
                    ? 'GLOBAL STAGE'
                    : isAnime
                      ? 'CULT & LATE NIGHT'
                      : isSport
                        ? 'F1 & GRAND SLAM'
                        : isGaming
                          ? 'MASTERPIECES'
                          : isFashion
                            ? 'MUSEUM ARCHIVE'
                            : isPublic
                              ? 'HISTORIC STATESMEN'
                              : 'NOCTURNE MOODS',
                  'left',
                  false,
                  -5.1,
                )}
            </div>
          ))}
        </div>
        <div className="pt-3 flex flex-col gap-6">
          {renderSubmergedTitle(
            isCinema
              ? '影迷订刊'
              : isMusic
                ? '星光订刊'
                : isAnime
                  ? '次元订刊'
                  : isSport
                    ? '比赛日刊'
                    : isGaming
                      ? '装备订刊'
                      : isFashion
                        ? '艺廊订刊'
                        : isPublic
                          ? '政经特刊'
                          : '主题订刊',
            isAnime
              ? 'CURATED ARTBOOK SHELF'
              : isSport
                ? 'MATCHDAY ARCHIVE'
                : isGaming
                  ? 'ARENA ARCHIVE'
                  : isFashion
                    ? 'GALLERY LOOKBOOK'
                    : isPublic
                      ? 'MONUMENTAL PRESS'
                      : 'CURATED ZINE SHELF',
            'right',
            true,
            0,
          )}
          {rightItems.map((bp, idx) => (
            <div key={bp.id} className="contents">
              {renderZineShelfCard(
                bp,
                SHELF_ASPECTS[(idx * 2 + 1 + offsetSeed) % SHELF_ASPECTS.length],
              )}
              {(isCinema || isMusic || isAnime || isSport || isGaming || isFashion || isPublic) &&
                idx === 1 &&
                rightItems.length > 2 &&
                renderSubmergedTitle(
                  isMusic
                    ? '亚洲人气'
                    : isAnime
                      ? '热血名作'
                      : isSport
                        ? '绿茵篮坛'
                        : isGaming
                          ? '电竞传奇'
                          : isFashion
                            ? '高定百年'
                            : isPublic
                              ? '全球元首'
                              : '影史时刻',
                  isMusic
                    ? 'ASIA PHOTOBOOK'
                    : isAnime
                      ? 'SHONEN & NEW GEN'
                      : isSport
                        ? 'FOOTBALL & NBA'
                        : isGaming
                          ? 'ESPORTS ARENA'
                          : isFashion
                            ? 'PARIS ATELIER'
                            : isPublic
                              ? 'WORLD LEADERS'
                              : 'FESTIVAL ARCHIVE',
                  'right',
                  false,
                  -3.4,
                )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-4">
      {/* ================================================================= */}
      {/* TOP BAR — Intent Whisper Bar + Voice Input                        */}
      {/* ================================================================= */}
      <section>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            openInstantProof(quickWish || currentLucky.intent);
          }}
          className="w-full flex items-center gap-1.5 rounded-xl border border-foreground/12 bg-glass-1 backdrop-blur-md p-1.5 shadow-[0_2px_10px_-6px_rgba(0,0,0,0.12)]"
        >
            <button
              type="button"
              onClick={handleVoiceWhisper}
              aria-label="语音输入想法"
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                voiceListening
                  ? 'bg-signal-red/15 text-signal-red animate-pulse'
                  : 'text-soft-2 hover:text-foreground hover:bg-foreground/[0.06]'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
            <input
              type="text"
              value={quickWish}
              onChange={(e) => setQuickWish(e.target.value)}
              placeholder="想追什么，说一句就行…"
              className="flex-1 min-w-0 bg-transparent text-xs text-foreground placeholder:text-soft-3 focus:outline-none"
            />
            {currentLucky && (
              <button
                type="button"
                onClick={handleFeelingLucky}
                aria-label={`手气不错：${currentLucky.label}`}
                title="手气不错 · 随机逛热门灵感"
                className="px-2 py-1 rounded-full bg-foreground/[0.05] hover:bg-foreground/[0.10] border border-foreground/[0.08] text-[11px] leading-tight text-soft-2 hover:text-foreground inline-flex items-center transition-colors shrink-0 max-w-[116px]"
              >
                <span className="relative inline-grid overflow-hidden max-w-[100px] align-middle">
                  {luckySlot.prevLabel && luckySlot.tick > 0 && (
                    <span
                      key={`out-${luckySlot.tick}`}
                      aria-hidden="true"
                      className="col-start-1 row-start-1 truncate lucky-slide-out pointer-events-none"
                    >
                      {luckySlot.prevLabel}
                    </span>
                  )}
                  <span
                    key={`in-${luckySlot.tick}-${currentLucky.id}`}
                    className={`col-start-1 row-start-1 truncate ${
                      luckySlot.tick > 0 ? 'lucky-slide-in' : ''
                    }`}
                  >
                    {currentLucky.label}
                  </span>
                </span>
              </button>
            )}
            <button
              type="submit"
              className={`shrink-0 px-2.5 py-1.5 rounded-lg ${primaryBtnCls} text-[11px] font-medium whitespace-nowrap transition-colors active:scale-[0.97]`}
            >
              先洗小样
            </button>
          </form>
      </section>

      {/* ================================================================= */}
      {/* LAYER A — Hero: 「本期显影」 + Inline Collection Tags              */}
      {/* ================================================================= */}
      {activeRoll && activeFrame ? (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red shrink-0" />
              <h2 className="font-editorial text-[14px] font-semibold text-foreground whitespace-nowrap">
                {darkroomConfig.deskTitle}
              </h2>
            </div>

            {displayRolls.rolls.length > 1 && (
              <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {displayRolls.rolls.map((roll, idx) => {
                  const selected = idx === safeRollIdx;
                  return (
                    <button
                      key={roll.id}
                      type="button"
                      onClick={() => setActiveRollIdx(idx)}
                      className={`shrink-0 px-2.5 py-0.5 u-badge text-[11px] transition-colors ${
                        selected
                          ? AMBIENT_ACTIVE_CHIP
                          : 'bg-glass-1 text-soft-2 hover:text-foreground'
                      }`}
                    >
                      <span className="truncate max-w-[120px] block">
                        {roll.shortLabel ?? roll.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Large, Borderless 35mm E-Ink Contact Sheet (~60% viewport) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.18em] text-soft-3 uppercase px-0.5">
              <span className="truncate">
                {darkroomConfig.rollPrefix} {String(safeRollIdx + 1).padStart(2, '0')} · {activeRoll.subject}
              </span>
              <span className="shrink-0 tabular-nums">
                {darkroomConfig.framePrefix} {String(safeFrameIdx + 1).padStart(2, '0')} /{' '}
                {String(rollFrames.length).padStart(2, '0')}
              </span>
            </div>

            <div
              className={
                isFashion
                  ? 'p-3.5 bg-card border border-foreground/10 shadow-[0_14px_34px_-18px_rgba(11,11,11,0.16)] dark:shadow-[0_18px_38px_-16px_rgba(0,0,0,0.6)]'
                  : isPublic
                    ? 'border-y-2 border-foreground/25 py-2.5 px-1.5 bg-card/60'
                    : isSport
                      ? 'border border-foreground/15 border-t-2 border-t-signal-red bg-[#0A0E14]'
                      : isGaming
                        ? 'rounded-[8px] p-1 bg-[#090B0E] border border-signal-red/28 shadow-[0_14px_34px_-14px_rgba(245,158,11,0.18)]'
                        : isAnime
                          ? 'relative p-2 bg-card border border-foreground/25 rounded-[6px]'
                          : ''
              }
            >
              {isAnime && (
                <>
                  <span aria-hidden className="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t border-l border-signal-red/75 z-20" />
                  <span aria-hidden className="pointer-events-none absolute top-1 right-1 w-2 h-2 border-t border-r border-signal-red/75 z-20" />
                  <span aria-hidden className="pointer-events-none absolute bottom-1 left-1 w-2 h-2 border-b border-l border-signal-red/75 z-20" />
                  <span aria-hidden className="pointer-events-none absolute bottom-1 right-1 w-2 h-2 border-b border-r border-signal-red/75 z-20" />
                </>
              )}
              <div className={`relative overflow-hidden bg-[#0B0A09] ${isGaming ? 'rounded-[5px]' : isAnime ? 'rounded-[3px]' : ''}`}>
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
                >
                  {rollFrames.map((frame, fIdx) => (
                    <div
                      key={frame.id}
                      onClick={() =>
                        onOpenPreview({
                          card: frame,
                          actionLabel: '长按显影至 LIVE',
                        })
                      }
                      className="relative w-full shrink-0 snap-center cursor-pointer select-none"
                    >
                      <EditorialCardView
                        spec={frame}
                        developKey={fIdx === 0 ? developKeys[activeRoll.id] ?? 0 : 0}
                        className="w-full aspect-[528/768]"
                      />
                    </div>
                  ))}
                </div>

                {/* Subtle bottom gradient for quiet darkroom micro-gestures */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 0%, rgba(8,7,6,0.68) 100%)',
                  }}
                />

                {/* Frame Roman Ticks (I · II · III · IV) */}
                {rollFrames.length > 1 && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1 z-10">
                    {rollFrames.map((fr, idx) => {
                      const active = idx === safeFrameIdx;
                      return (
                        <button
                          key={fr.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToFrame(idx);
                          }}
                          className={`px-2 py-0.5 font-mono text-[10px] tracking-widest transition-all ${
                            active
                              ? `bg-signal-red ${accentSolidText} font-semibold`
                              : 'bg-black/45 text-white/70 hover:text-white backdrop-blur-sm'
                          }`}
                        >
                          {ROMAN_NUMERALS[idx] ?? idx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Implicit Taste Steering: 换一帧 & 微调口味 */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFreshFrame(activeRoll);
                    }}
                    className="px-2.5 py-1 bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-white/90 text-[11px] inline-flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw
                      className={`w-3 h-3 text-signal-red ${
                        refreshingIds[activeRoll.id] ? 'animate-spin' : ''
                      }`}
                    />
                    <span>换一帧</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmRemoveRoll(false);
                      setNudgeTarget(activeRoll);
                    }}
                    className="px-2.5 py-1 bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-white/90 text-[11px] inline-flex items-center gap-1 transition-colors"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-signal-red" />
                    <span>微调口味</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Single Quiet Projectionist Arrival Line */}
            <p className="font-editorial text-[13.5px] text-foreground/90 leading-relaxed px-0.5">
              {activeFrame.editorialNote || activeFrame.subline || activeFrame.headline}
            </p>
          </div>

          {/* Zero-Effort 3-Action Bar */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenPreview({
                  card: activeFrame,
                  actionLabel: state.boundDevice ? '长按显影至背屏' : '长按显影至虚拟背屏',
                })
              }
              className={`py-2.5 u-btn-primary ${primaryBtnCls} text-xs font-medium inline-flex items-center justify-center gap-1`}
            >
              <Sparkles className="w-3.5 h-3.5 text-signal-red" />
              <span>显影上屏</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQuickSendCard(activeFrame);
                setQuickSendNote('');
              }}
              className="py-2.5 u-btn-ghost bg-glass-1 text-foreground text-xs font-medium inline-flex items-center justify-center gap-1"
            >
              <Send className="w-3 h-3 text-signal-red" />
              <span>送给同频好友</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenShareSheet(activeFrame)}
              className="py-2.5 u-btn-ghost bg-glass-1 text-foreground text-xs font-medium inline-flex items-center justify-center gap-1"
            >
              <Share2 className="w-3 h-3 text-soft-2" />
              <span>分享画报</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="u-surface bg-glass-1 p-5 text-center space-y-2.5">
          <p className="font-editorial text-sm font-semibold text-foreground">
            今日洗片台还没有胶片卷
          </p>
          <p className="text-xs text-soft-3 leading-relaxed">
            在上方输入一句话灵感先洗小样，或从下方免费挑一卷加入洗片台。
          </p>
          <button
            type="button"
            onClick={() => openInstantProof(quickWish || currentLucky?.intent || '')}
            className={`px-4 py-2 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
          >
            先洗一卷小样
          </button>
        </section>
      )}

      {/* ================================================================= */}
      {/* LAYER C — Submerged Ocean Typography + Seamless Floating Shelf     */}
      {/* ================================================================= */}
      <section className="relative pt-2 pb-2">
        {(() => {
          const mergedShelfItems = isCinema
            ? CINEMA_SHELF_GROUPS.flatMap((group) =>
                shelfBlueprints.filter((b) => b.shelfGroup === group.id),
              )
            : isMusic
              ? MUSIC_SHELF_GROUPS.flatMap((group) =>
                  shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                )
              : isAnime
                ? ANIME_SHELF_GROUPS.flatMap((group) =>
                    shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                  )
                : isSport
                  ? SPORT_SHELF_GROUPS.flatMap((group) =>
                      shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                    )
                  : isGaming
                    ? GAMING_SHELF_GROUPS.flatMap((group) =>
                        shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                      )
                    : isFashion
                      ? FASHION_SHELF_GROUPS.flatMap((group) =>
                          shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                        )
                      : isPublic
                        ? PUBLIC_SHELF_GROUPS.flatMap((group) =>
                            shelfBlueprints.filter((b) => b.shelfGroup === group.id),
                          )
                        : shelfBlueprints;
          return renderMasonryShelf(mergedShelfItems, 0);
        })()}
      </section>

      {/* ================================================================= */}
      {/* 1-Step Proof-First Darkroom Sheet                                 */}
      {/* ================================================================= */}
      {proofDraft &&
        renderOverlay(
          (() => {
            const activeProof =
              proofDraft.frames[proofFrameIdx] ?? proofDraft.frames[0];
            const subjectPool = darkroomConfig.subjects;
            const focusPool = darkroomConfig.focuses;

            return (
              <div
                onClick={() => setProofDraft(null)}
                className="fixed inset-0 z-[900] flex items-end justify-center bg-black/65 backdrop-blur-md"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col w-full max-w-[448px] max-h-[92%] u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
                >
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-border flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="editorial-kicker text-signal-red truncate">
                        DARKROOM PROOF · 1 步确认
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 min-w-0">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-medium text-foreground shrink-0 bg-signal-red/18 border border-signal-red/40">
                          小样
                        </span>
                        <h3 className="font-editorial text-base font-semibold truncate text-foreground">
                          {proofDraft.shortLabel}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProofDraft(null)}
                      aria-label={`关闭${universeProfile.darkroomTabLabel}试片`}
                      className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 space-y-4 no-scrollbar">
                    {/* Featured E-ink Proof Print */}
                    <div className="relative w-full max-w-[236px] mx-auto">
                      <div
                        onClick={() =>
                          onOpenPreview({
                            card: activeProof,
                            actionLabel: state.boundDevice
                              ? '长按显影至背屏'
                              : '长按显影至虚拟背屏',
                          })
                        }
                        className="relative aspect-[528/740] w-full u-media-frame overflow-hidden shadow-xl cursor-pointer"
                      >
                        <EditorialCardView
                          spec={activeProof}
                          className="w-full h-full"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenPreview({
                              card: activeProof,
                              actionLabel: state.boundDevice
                                ? '长按显影至背屏'
                                : '长按显影至虚拟背屏',
                            });
                          }}
                          className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-black/70 backdrop-blur-md text-white text-[10.5px] inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3 text-signal-red" />
                          <span>立即上屏预览</span>
                        </button>
                      </div>
                    </div>

                    {/* 3-Frame Switcher + Shuffle */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        {proofDraft.frames.map((fr, idx) => {
                          const selected = idx === proofFrameIdx;
                          return (
                            <button
                              key={fr.id}
                              type="button"
                              onClick={() => setProofFrameIdx(idx)}
                              className={`p-1.5 u-surface text-left transition-all ${
                                selected
                                  ? 'border-2 border-signal-red bg-secondary'
                                  : 'border border-border/60 bg-glass-1 opacity-75 hover:opacity-100'
                              }`}
                            >
                              <div className="aspect-[5/7] w-full u-media-frame overflow-hidden mb-1">
                                <EditorialCardView
                                  spec={fr}
                                  className="w-full h-full"
                                />
                              </div>
                              <p className="font-mono text-[9.5px] text-center text-foreground truncate">
                                {fr.metaRight}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between gap-2 px-1">
                        <span className="text-[11px] text-soft-3 truncate">
                          {activeProof.editorialNote ||
                            activeProof.subline ||
                            proofDraft.watchSummary}
                        </span>
                        <button
                          type="button"
                          onClick={shuffleProofSamples}
                          className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-signal-red hover:opacity-80"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>换一批</span>
                        </button>
                      </div>
                    </div>

                    {/* Inline 1-Tap Tone Chips */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium text-soft-2 block">
                        轻触即时切换色调与版式
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {PROOF_TONE_OPTIONS.map((opt) => {
                          const active = refineTone === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleToneChipSelect(opt.id)}
                              className={`px-2.5 py-1.5 u-badge text-[11px] inline-flex items-center gap-1 transition-all ${
                                active
                                  ? 'border border-signal-red bg-signal-red/18 text-foreground font-semibold'
                                  : 'bg-glass-1 text-soft-2 hover:text-foreground'
                              }`}
                            >
                              {active && <Check className="w-3 h-3 text-signal-red" />}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inline Free Wash Cadence Selector */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-soft-2">
                          备片节奏（按时洗好放入洗片台，手动确认上屏）
                        </span>
                        <span className="font-mono text-[10px] text-pine-accent">
                          免费
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {CADENCE_ORDER.map((cid) => {
                          const plan = AGENT_CADENCE_PLANS[cid];
                          const active = proofCadence === cid;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => setProofCadence(cid)}
                              className={`py-2 px-2 u-surface text-center transition-all ${
                                active
                                  ? 'border-2 border-signal-red bg-signal-red/14'
                                  : 'border border-border/70 bg-glass-1 text-soft-2'
                              }`}
                            >
                              <p className="text-xs font-semibold text-foreground">
                                {plan.title}
                              </p>
                              <p className="font-mono text-[9.5px] text-soft-3 mt-0.5 truncate">
                                {cid === 'weekly'
                                  ? '每周五'
                                  : cid === 'daily'
                                    ? '每早备片'
                                    : darkroomConfig.momentCadenceLabel}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Collapsible Advanced Direction & Subject Drawer */}
                    <div className="u-surface bg-glass-1 border border-border/70 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowRefineDetails((v) => !v)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-foreground"
                      >
                        <span>细调方向与素材</span>
                        {showRefineDetails ? (
                          <ChevronUp className="w-4 h-4 text-soft-3" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-soft-3" />
                        )}
                      </button>
                      {showRefineDetails && (
                        <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-border/50">
                          <textarea
                            value={refineIntent}
                            onChange={(e) => {
                              setRefineIntent(e.target.value);
                              if (proofSourceBp) setProofSourceBp(undefined);
                            }}
                            rows={3}
                            placeholder={darkroomConfig.refinePlaceholder}
                            className="w-full px-3 py-2 u-input text-xs leading-relaxed text-foreground focus:outline-none focus:border-foreground resize-none"
                          />

                          <div className="space-y-1.5">
                            <span className="text-[10.5px] text-soft-3 block">
                              画面素材偏爱
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {subjectPool.map((item) => {
                                const active = refineSubjects.includes(item);
                                return (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() =>
                                      setRefineSubjects((prev) =>
                                        active
                                          ? prev.length > 1
                                            ? prev.filter((x) => x !== item)
                                            : prev
                                          : [...prev, item],
                                      )
                                    }
                                    className={`px-2 py-1 u-badge text-[10.5px] inline-flex items-center gap-1 transition-colors ${
                                      active
                                        ? AMBIENT_ACTIVE_CHIP
                                        : 'bg-secondary text-soft-2 hover:text-foreground'
                                    }`}
                                  >
                                    {active && <Check className="w-2.5 h-2.5" />}
                                    <span>{item}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10.5px] text-soft-3 block">
                              关注方向
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {focusPool.map((item) => {
                                const active = refineFocus.includes(item);
                                return (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() =>
                                      setRefineFocus((prev) =>
                                        active
                                          ? prev.length > 1
                                            ? prev.filter((x) => x !== item)
                                            : prev
                                          : [...prev, item],
                                      )
                                    }
                                    className={`px-2 py-1 u-badge text-[10.5px] inline-flex items-center gap-1 transition-colors ${
                                      active
                                        ? AMBIENT_ACTIVE_CHIP
                                        : 'bg-secondary text-soft-2 hover:text-foreground'
                                    }`}
                                  >
                                    {active && <Check className="w-2.5 h-2.5" />}
                                    <span>{item}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={developRefinedProof}
                            className="w-full py-2 u-btn-ghost bg-secondary text-foreground text-xs font-medium"
                          >
                            按修改重洗这组小样
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 px-5 pt-3 pb-5 border-t border-border bg-card grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPreview({
                          card: activeProof,
                          actionLabel: state.boundDevice
                            ? '长按显影至背屏'
                            : '长按显影至虚拟背屏',
                        })
                      }
                      className="py-3 u-btn-ghost bg-secondary text-foreground text-xs font-medium"
                    >
                      显影试看此帧
                    </button>
                    <button
                      type="button"
                      onClick={handleJoinContactSheet}
                      className={`py-3 u-btn-primary ${primaryBtnCls} text-xs font-semibold`}
                    >
                      加入洗片台（免费）
                    </button>
                  </div>
                </div>
              </div>
            );
          })(),
        )}

      {/* ================================================================= */}
      {/* Lightweight 1-Tap Mood Nudge Drawer (微调口味)                     */}
      {/* ================================================================= */}
      {nudgeTarget &&
        renderOverlay(
          <div
            onClick={() => setNudgeTarget(null)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/65 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[85%] u-modal-sheet shadow-2xl overflow-y-auto overscroll-contain touch-pan-y p-6 space-y-4 animate-in slide-in-from-bottom duration-200 no-scrollbar"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="editorial-kicker text-signal-red">
                    DARKROOM TASTE NUDGE
                  </p>
                  <h3 className="font-editorial text-xl font-semibold truncate mt-0.5">
                    微调「{nudgeTarget.shortLabel ?? nudgeTarget.name}」口味
                  </h3>
                  <p className="text-[11px] text-soft-3 mt-0.5">
                    切换色调或画面方向，后续更新同步沿用。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNudgeTarget(null)}
                  aria-label="关闭口味微调"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TASTE_NUDGE_OPTIONS.map((opt) => {
                  const active = nudgeTarget.tasteNudge === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleApplyTasteNudge(opt.id)}
                      className={`p-3.5 u-surface text-left space-y-1 transition-all ${
                        active
                          ? 'ring-1 ring-signal-red bg-secondary'
                          : 'bg-glass-1 hover:bg-secondary/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-foreground">
                          {opt.label}
                        </span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-signal-red shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-soft-3 leading-snug">
                        {opt.hint}
                      </p>
                    </button>
                  );
                })}
              </div>

              {!displayRolls.isSampleFallback && authenticated && (
                <div className="space-y-3 pt-2 border-t border-border">
                  {!nudgeTarget.isOneOffRoll && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium text-soft-2 block">
                        备片节奏（免费）
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['weekly', 'daily', 'moment'] as const).map((cad) => {
                          const plan = AGENT_CADENCE_PLANS[cad];
                          const active = nudgeTarget.cadence === cad;
                          return (
                            <button
                              key={cad}
                              type="button"
                              onClick={() => {
                                if (active) return;
                                const res = updateAgentIntent(nudgeTarget.id, { cadence: cad });
                                if (!res.ok) {
                                  toast.error(res.reason ?? '切换节奏失败');
                                  return;
                                }
                                setNudgeTarget({
                                  ...nudgeTarget,
                                  cadence: cad,
                                  weeklyCost: 0,
                                  nextMomentLabel: plan.nextLabel,
                                });
                                toast.success(`已调整为「${plan.title}」`);
                              }}
                              className={`py-2 px-1.5 u-surface text-center transition-colors ${
                                active
                                  ? 'ring-1 ring-signal-red bg-secondary'
                                  : 'bg-glass-1 hover:bg-secondary/60'
                              }`}
                            >
                              <p className="text-[11px] font-semibold text-foreground">
                                {plan.title}
                              </p>
                              <p className="font-mono text-[9.5px] text-soft-3 mt-0.5">
                                {cad === 'weekly'
                                  ? '每周五'
                                  : cad === 'daily'
                                    ? '每日清晨'
                                    : darkroomConfig.momentCadenceLabel}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] text-soft-3 truncate">
                      {nudgeTarget.nextMomentLabel}
                    </span>
                    {confirmRemoveRoll ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveRoll(false)}
                          className="px-2 py-1 u-btn-ghost text-[11px] text-soft-3"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeAgent(nudgeTarget.id);
                            setActiveRollIdx(0);
                            setConfirmRemoveRoll(false);
                            toast.success(`已退订「${nudgeTarget.shortLabel ?? nudgeTarget.name}」`);
                            setNudgeTarget(null);
                          }}
                          className="px-2.5 py-1 rounded bg-signal-red text-white text-[11px] font-medium"
                        >
                          确认退订
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveRoll(true)}
                        className="inline-flex items-center gap-1 text-[11px] text-soft-3 hover:text-signal-red transition-colors shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{nudgeTarget.isOneOffRoll ? '移除此卷' : '退订此卷'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>,
        )}

      {/* ================================================================= */}
      {/* Movie Ticket Stub Friend Send Sheet (送给同频好友)                 */}
      {/* ================================================================= */}
      {quickSendCard &&
        renderOverlay(
          <div
            onClick={() => setQuickSendCard(null)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/65 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[85%] u-modal-sheet shadow-2xl overflow-y-auto overscroll-contain touch-pan-y p-6 space-y-4 animate-in slide-in-from-bottom duration-200 no-scrollbar"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="editorial-kicker text-signal-red inline-flex items-center gap-1">
                    <Ticket className="w-3 h-3" />
                    <span>{darkroomConfig.stubKicker}</span>
                  </p>
                  <h3 className="font-editorial text-xl font-semibold truncate">
                    {darkroomConfig.stubHeading}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickSendCard(null)}
                  aria-label="关闭发送"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Ticket Stub Preview */}
              <div className="u-surface bg-glass-1 p-3 flex items-center gap-3 border border-dashed border-foreground/20">
                <div className="w-12 aspect-[5/7] u-media-frame overflow-hidden shrink-0">
                  <EditorialCardView spec={quickSendCard} className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-mono text-[9.5px] text-signal-red truncate">
                    {quickSendCard.subject}
                  </p>
                  <p className="font-editorial text-sm font-semibold truncate">
                    {quickSendCard.headline}
                  </p>
                  <p className="text-[11px] text-soft-3 line-clamp-1">
                    {quickSendCard.editorialNote ?? quickSendCard.subline}
                  </p>
                </div>
              </div>

              <input
                value={quickSendNote}
                onChange={(e) => setQuickSendNote(e.target.value)}
                placeholder="在票根背面写一句附言（选填）"
                className="w-full px-3.5 py-2.5 u-input text-xs focus:outline-none focus:border-foreground"
              />

              {!authenticated || state.friends.length === 0 ? (
                <div className="py-6 text-center space-y-2.5">
                  <p className="text-xs text-soft-2">
                    {authenticated
                      ? '还没有同频好友，去「同频」认识同好吧。'
                      : '登录后即可把胶片票根递给好友。'}
                  </p>
                  {!authenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickSendCard(null);
                        onRequireLogin();
                      }}
                      className={`px-4 py-2 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
                    >
                      立即登录
                    </button>
                  ) : (
                    onGoToResonate && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuickSendCard(null);
                          onGoToResonate();
                        }}
                        className={`px-4 py-2 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
                      >
                        去「同频」看看
                      </button>
                    )
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {state.friends.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => {
                        sendCardToFriend(fr.id, quickSendCard, quickSendNote);
                        toast.success(`已将票根递给「${fr.nickname}」`, {
                          description:
                            '已送达对方私信对话，轻点即可显影预览这一帧。',
                        });
                        setQuickSendCard(null);
                      }}
                      className="w-full p-2.5 u-surface bg-glass-1 flex items-center justify-between gap-3 text-left hover:bg-secondary transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={fr.avatarUrl}
                          alt={fr.nickname}
                          className="w-10 h-10 u-media-frame object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-editorial text-sm font-semibold truncate">
                            {fr.nickname}
                          </p>
                          <p className="text-[11px] text-soft-3 truncate">
                            {isMusic
                              ? (fr.musicSharedLove ?? fr.sharedLove)
                              : isCinema
                                ? (fr.cinemaSharedLove ?? fr.sharedLove)
                                : fr.sharedLove}
                          </p>
                        </div>
                      </div>
                      <span className={`shrink-0 px-2.5 py-1 ${AMBIENT_PRIMARY_BTN} text-[11px] font-medium`}>
                        递出票根
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
        )}

      {/* ================================================================= */}
      {/* Quick Social Poster Share Sheet (分享)                              */}
      {/* ================================================================= */}
      {shareSheet &&
        renderOverlay(
          <div
            onClick={() => setShareSheet(null)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/65 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[90%] u-modal-sheet shadow-2xl overflow-y-auto overscroll-contain touch-pan-y p-6 space-y-4 animate-in slide-in-from-bottom duration-200 no-scrollbar"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="editorial-kicker text-signal-red">
                    SHARE POSTER
                  </p>
                  <h3 className="font-editorial text-xl font-semibold truncate">
                    分享
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShareSheet(null)}
                  aria-label="关闭分享"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="u-media-frame overflow-hidden shadow-xl max-w-[270px] mx-auto">
                <img
                  src={shareSheet.posterUrl}
                  alt={shareSheet.card.headline}
                  className="w-full h-auto block"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={shareSheet.posterUrl}
                  download={`xingwu-${shareSheet.card.id}.png`}
                  onClick={() => toast.success('已保存纪念画报')}
                  className={`py-3 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium flex items-center justify-center gap-1.5`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>保存画报</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyShareCaption(shareSheet.card)}
                  className="py-3 u-btn-ghost bg-glass-1 text-foreground text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5 text-signal-red" />
                  <span>复制配文</span>
                </button>
              </div>
            </div>
          </div>,
        )}
    </div>
  );
}
