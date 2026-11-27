import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Download,
  GitFork,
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
  SWAP_MARKET_CARDS,
  type AgentBlueprint,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  AGENT_CADENCE_PLANS,
  ONE_OFF_ROLL_COST,
  developOneOffRoll,
  nudgeAgentTaste,
  regenerateAgentCard,
  removeAgent,
  sendCardToFriend,
  subscribeDarkroomRoll,
  type AgentCadence,
  type AgentCompanion,
  type DarkroomForkSeed,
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
  pendingForkSeed?: DarkroomForkSeed | null;
  onClearPendingFork?: () => void;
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
  'bg-[#E0A44A]/18 hover:bg-[#E0A44A]/26 border border-[#E0A44A]/40 text-foreground';
const AMBIENT_ACTIVE_CHIP =
  'bg-foreground/[0.12] border border-foreground/25 text-foreground font-medium';

const CINEMA_SUBJECT_OPTIONS = [
  '原版海报',
  '经典剧照',
  '导演/影人肖像',
  '雨夜与霓虹',
  '胶片颗粒',
];

const GENERAL_SUBJECT_OPTIONS = [
  '原版刊面',
  '现场瞬间',
  '人物肖像',
  '夜色氛围',
  '纸墨留白',
];

const CINEMA_FOCUS_OPTIONS = [
  '4K 修复与重映',
  '经典台词考据',
  '影展获奖动态',
  '导演幕后手记',
];

const GENERAL_FOCUS_OPTIONS = [
  '日程倒计时',
  '金句与手记',
  '重要纪念日',
  '幕后胶片瞬间',
];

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
      label: '巡演后台胶片',
      intent: '林鹿 2026 巡演后台暖灯与彩排胶片',
      thumbUrl: ed('star_concert_stage.jpg'),
      blueprintId: 'bp-concert-mag',
    },
    {
      id: 'm-vinyl',
      label: '午夜黑胶 B 面',
      intent: '深夜试音室黑胶唱盘与模拟手记',
      thumbUrl: ed('music_vinyl_night.jpg'),
      blueprintId: 'bp-vinyl-night',
    },
    {
      id: 'm-encore',
      label: '安可万人合唱',
      intent: '万人体育馆开演倒计时与安可现场',
      thumbUrl: ed('star_backstage_film.jpg'),
    },
    {
      id: 'm-rain',
      label: '城市夜风歌单',
      intent: '随城市晚风与天气切换的音乐心情帧',
      thumbUrl: ed('cinema_rain_frame.jpg'),
    },
  ],
  anime: [
    {
      id: 'a-blade',
      label: '苍穹天台原画',
      intent: '苍穹之刃剧场版天台暮色与角色名台词',
      thumbUrl: ed('anime_hero_blade.jpg'),
      blueprintId: 'bp-anime-riso',
    },
    {
      id: 'a-riso',
      label: '涩谷 RISO 双色',
      intent: '东京孔版印刷朱红叠印特典特绘',
      thumbUrl: ed('anime_idol_risograph.jpg'),
      blueprintId: 'bp-anime-soundtrack',
    },
  ],
  sport: [
    {
      id: 's-derby',
      label: '北伦敦德比夜',
      intent: '主队比赛日通道大片与赛前首发',
      thumbUrl: ed('football_derby_tunnel.jpg'),
      blueprintId: 'bp-derby-matchday',
    },
    {
      id: 's-94',
      label: '1994 复古看台',
      intent: '1990s 复古球衣 Lookbook 与清晨赛道',
      thumbUrl: ed('football_pitch_heritage.jpg'),
      blueprintId: 'bp-track-club',
    },
  ],
  gaming: [
    {
      id: 'g-finals',
      label: '总决赛穹顶夜',
      intent: '冠军主舞台孤光背影与赛点战报',
      thumbUrl: ed('esports_arena_champion.jpg'),
      blueprintId: 'bp-gaming-hud',
    },
    {
      id: 'g-mvp',
      label: 'FMVP 出征定妆',
      intent: '琥珀追光选手通道定妆与高光语录',
      thumbUrl: ed('gaming_cyber_hero.jpg'),
      blueprintId: 'bp-gaming-mvp',
    },
  ],
  fashion: [
    {
      id: 'f-runway',
      label: '巴黎高定廓形',
      intent: '极简建筑投影与黑色羊绒秀场拍立得',
      thumbUrl: ed('fashion_couture_model.jpg'),
      blueprintId: 'bp-runway-polaroid',
    },
    {
      id: 'f-sculpture',
      label: '黑曜石当代展',
      intent: '美术馆当代雕塑与极简器物策展',
      thumbUrl: ed('art_sculpture_gallery.jpg'),
      blueprintId: 'bp-gallery-sculpture',
    },
  ],
  public: [
    {
      id: 'p-podium',
      label: '世纪演讲头版',
      intent: '时代领袖演讲台经典对白与铅字头版',
      thumbUrl: ed('public_leader_podium.jpg'),
      blueprintId: 'bp-public-press',
    },
    {
      id: 'p-civic',
      label: '银盐人物档案',
      intent: '大会堂银盐肖像与历史今日摘录',
      thumbUrl: ed('public_visionary_portrait.jpg'),
      blueprintId: 'bp-public-manifesto',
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
    portraitUrl: ed('films/celine_song.jpg'),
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
    portraitUrl: ed('films/greta_lee.jpg'),
    portraitHeadline: '格蕾塔·李 · 公路与城市微光',
    portraitSubline: '跨过昼夜与海岸线后依然记得的那道回望。',
    subject: 'HIGHWAY SUNSET · 35MM',
    quoteHeadline: '《德州巴黎》莫哈韦公路远行',
    quoteSubline: '把地图摊开在汽车引擎盖上，穿过海岸隧道与暮色往远方开去。',
    watchSummary: '公路片暮色 · 城市晚风与长镜头对白切片',
  },
];

function extractShortIntentLabel(raw: string, fallback: string): string {
  const clean = raw.trim();
  if (!clean) return fallback;
  const known = ['王家卫', '杨德昌', '是枝裕和', 'Celine Song', '诺兰'].find((name) =>
    clean.toLowerCase().includes(name.toLowerCase()),
  );
  if (known) return known;
  return clean.replace(/[，。！？、,.!?].*$/, '').slice(0, 11) || fallback;
}

function inferDefaultRefinement(
  intentText: string,
  universe: UniverseId,
): ProofRefinement {
  const isCinema = universe === 'cinema';
  const low = intentText.toLowerCase();
  if (!isCinema) {
    return {
      subjects: [GENERAL_SUBJECT_OPTIONS[0], GENERAL_SUBJECT_OPTIONS[1]],
      tone: 'mix',
      focus: [GENERAL_FOCUS_OPTIONS[0], GENERAL_FOCUS_OPTIONS[1]],
      shuffleSeed: 0,
    };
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
  isCinema: boolean,
): { style: 'pure' | 'cinema' | 'journal'; mono: boolean; tag: string } {
  if (tone === 'pure') {
    return { style: 'pure', mono: false, tag: `0${slot + 1} · 纯净满幅` };
  }
  if (tone === 'quote') {
    return {
      style: isCinema ? 'cinema' : 'journal',
      mono: false,
      tag: `0${slot + 1} · 银幕对白`,
    };
  }
  if (tone === 'mono') {
    return {
      style: slot === 1 && isCinema ? 'cinema' : 'pure',
      mono: true,
      tag: `0${slot + 1} · 银盐黑白`,
    };
  }
  // 'mix'
  if (slot === 0) return { style: 'pure', mono: false, tag: '01 · 纯净剧照' };
  if (slot === 1) {
    return {
      style: isCinema ? 'cinema' : 'journal',
      mono: false,
      tag: isCinema ? '02 · 银幕对白' : '02 · 手记排版',
    };
  }
  return { style: 'pure', mono: true, tag: '03 · 银盐黑白' };
}

function buildDarkroomProofFrames(
  intentText: string,
  universe: UniverseId,
  blueprint?: AgentBlueprint,
  refinement?: ProofRefinement,
): ProofDraft {
  const cleanIntent = intentText.trim();
  const isCinema = universe === 'cinema';
  const tone: ProofToneChoice = refinement?.tone ?? 'mix';
  const shift = refinement?.shuffleSeed ?? 0;
  const wantsPortrait = Boolean(
    refinement?.subjects.includes('导演/影人肖像') ||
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

    const s0 = resolveStyleForSlot(0, tone, isCinema);
    const s1 = resolveStyleForSlot(1, tone, isCinema);
    const s2 = resolveStyleForSlot(2, tone, isCinema);

    const matchedRule = isCinema
      ? CINEMA_MATCH_RULES.find((r) =>
          r.keywords.some((kw) =>
            `${blueprint.name} ${cleanIntent}`.toLowerCase().includes(kw.toLowerCase()),
          ),
        )
      : undefined;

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
        metaRight: wantsPortrait && matchedRule?.portraitUrl ? '影人肖像' : s1.tag,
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
    : null;

  if (matchedRule) {
    const shortTitle = extractShortIntentLabel(cleanIntent, matchedRule.quoteHeadline);
    const s0 = resolveStyleForSlot(0, tone, true);
    const s1 = resolveStyleForSlot(1, tone, true);
    const s2 = resolveStyleForSlot(2, tone, true);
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
        metaLeft: '35MM PROOF',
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
        metaLeft: 'RESTORED 4K',
        metaRight: wantsPortrait && matchedRule.portraitUrl ? '影人肖像' : s1.tag,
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
        metaLeft: 'KODAK 5222',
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

  // Non-cinema fallback proof frames from active universe blueprints
  const pool = AGENT_BLUEPRINTS.filter((b) => b.category === universe);
  const baseBp = pool[shift % Math.max(1, pool.length)] ?? AGENT_BLUEPRINTS[0];
  const v0 = baseBp.variants[0];
  const v1 = baseBp.variants[1] ?? baseBp.variants[0];
  const shortTitle = extractShortIntentLabel(cleanIntent, baseBp.name);
  const s0 = resolveStyleForSlot(0, tone, false);
  const s1 = resolveStyleForSlot(1, tone, false);
  const s2 = resolveStyleForSlot(2, tone, false);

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

interface SimilarCommunityMatch {
  curatorName: string;
  title: string;
  coCount: number;
  forkCount: number;
  blueprint?: AgentBlueprint;
  sampleCard?: EditorialCardSpec;
  intentText: string;
}

const COMMUNITY_CURATORS: Record<string, string> = {
  'bp-cinema-journal': '奶芙朵朵',
  'bp-cinema-koreeda': '晚风轻语',
  'bp-cinema-celine': '橘子汽水',
  'bp-cinema-nolan': '海布里老邮差',
  'bp-cinema-festival': 'MayQueen',
  'bp-cinema-cannes': '金棕榈旧票根',
  'bp-cinema-noir': '亚麻潮汐',
  'bp-cinema-road': 'Wenders84',
};

const MATCH_KEYWORDS = [
  '王家卫',
  '花样年华',
  '重庆森林',
  '春光乍泄',
  '堕落天使',
  '杨德昌',
  '台北',
  '一一',
  '牯岭街',
  '是枝裕和',
  '海街',
  '小偷家族',
  '步履不停',
  '诺兰',
  '奥本海默',
  '星际穿越',
  '盗梦空间',
  'a24',
  '仲夏夜',
  '过往人生',
  '晒后假日',
  '戛纳',
  '金棕榈',
  '德州巴黎',
  '霸王别姬',
  '黑白',
  '银盐',
  '灯塔',
];

function findSimilarCommunityRoll(
  intentText: string,
  universe: UniverseId,
): SimilarCommunityMatch | null {
  const low = intentText.trim().toLowerCase();
  if (low.length < 2) return null;

  const hitKeys = MATCH_KEYWORDS.filter((kw) => low.includes(kw));
  const blueprints = AGENT_BLUEPRINTS.filter((b) => b.category === universe);

  let bestBp: { bp: AgentBlueprint; score: number } | null = null;
  for (const bp of blueprints) {
    const hay = `${bp.name} ${bp.defaultSubject} ${bp.description} ${bp.variants.map((v) => `${v.headline} ${v.subline}`).join(' ')}`.toLowerCase();
    let score = 0;
    if (low.includes(bp.name.toLowerCase())) score += 4;
    for (const kw of hitKeys) {
      if (hay.includes(kw)) score += 2;
    }
    if (score > 0 && (!bestBp || score > bestBp.score)) {
      bestBp = { bp, score };
    }
  }

  const driftPool = SWAP_MARKET_CARDS.filter((m) => m.category === universe);
  let bestDrift: { item: (typeof driftPool)[number]; score: number; idx: number } | null = null;
  for (let idx = 0; idx < driftPool.length; idx++) {
    const item = driftPool[idx];
    const hay = `${item.card.headline} ${item.card.subject} ${item.card.subline} ${item.ownerNickname}`.toLowerCase();
    let score = 0;
    if (low.includes(item.card.headline.replace(/[《》]/g, '').toLowerCase())) score += 4;
    for (const kw of hitKeys) {
      if (hay.includes(kw)) score += 2;
    }
    if (score > 0 && (!bestDrift || score > bestDrift.score)) {
      bestDrift = { item, score, idx };
    }
  }

  if (bestBp && (!bestDrift || bestBp.score >= bestDrift.score)) {
    const bp = bestBp.bp;
    return {
      curatorName: COMMUNITY_CURATORS[bp.id] ?? '暗房同好',
      title: bp.name,
      coCount: bp.cloneCount,
      forkCount: 8 + (bp.variants.length * 3),
      blueprint: bp,
      sampleCard: {
        id: `sim-${bp.id}`,
        style: bp.style,
        subject: bp.defaultSubject,
        ...bp.variants[0],
      },
      intentText: `${bp.name} · ${bp.description}`,
    };
  }

  if (bestDrift) {
    const { item, idx } = bestDrift;
    return {
      curatorName: item.ownerNickname,
      title: item.card.headline,
      coCount: 18 + ((idx * 17) % 48),
      forkCount: 3 + ((idx * 5) % 14),
      sampleCard: item.card,
      intentText: `${item.card.headline} · ${item.card.subline}`,
    };
  }

  return null;
}

function getSimilarTargets(
  intentText: string,
  currentBlueprintId: string | undefined,
  universe: UniverseId,
): { bp: AgentBlueprint; reason: string }[] {
  const pool = AGENT_BLUEPRINTS.filter(
    (b) => b.category === universe && b.id !== currentBlueprintId,
  );
  if (universe !== 'cinema') {
    return pool.slice(0, 2).map((bp) => ({
      bp,
      reason: '同星域影迷常一起加订',
    }));
  }

  const low = intentText.toLowerCase();
  const reasonFor = (bp: AgentBlueprint): string => {
    if (low.includes('杨德昌') || low.includes('台北') || low.includes('王家卫')) {
      if (bp.id === 'bp-cinema-journal') return '同属华语作者夜色美学';
      if (bp.id === 'bp-cinema-celine') return '同款克制城市余韵';
      if (bp.id === 'bp-cinema-koreeda') return '同样擅长日常静谧细节';
      if (bp.id === 'bp-cinema-road') return '深夜霓虹与独行公路质感相近';
    }
    if (low.includes('a24') || low.includes('黑白')) {
      if (bp.id === 'bp-cinema-noir') return '相近的暗房高反差银盐质感';
      if (bp.id === 'bp-cinema-festival') return '同一制片厂的冷冽作者美学';
    }
    if (bp.shelfGroup === 'director') return '同系列作者导演胶片手记';
    if (bp.shelfGroup === 'festival') return '同频影迷常顺便一起订阅';
    return '相似银盐胶片银幕氛围';
  };

  // Prioritize cross-recommended matches
  const ranked = [...pool].sort((a, b) => {
    const score = (x: AgentBlueprint) => {
      if (
        (low.includes('杨德昌') || low.includes('王家卫')) &&
        (x.id === 'bp-cinema-celine' ||
          x.id === 'bp-cinema-koreeda' ||
          x.id === 'bp-cinema-journal')
      ) {
        return 0;
      }
      if (
        (low.includes('是枝') || low.includes('celine')) &&
        (x.id === 'bp-cinema-celine' ||
          x.id === 'bp-cinema-koreeda' ||
          x.id === 'bp-cinema-road')
      ) {
        return 0;
      }
      return 1;
    };
    return score(a) - score(b);
  });

  return ranked.slice(0, 3).map((bp) => ({ bp, reason: reasonFor(bp) }));
}

export function AgentsTab({
  state,
  authenticated,
  activeUniverse,
  pendingForkSeed,
  onClearPendingFork,
  onRequireLogin,
  onOpenPreview,
  onGoToResonate,
}: AgentsTabProps) {
  const isCinema = activeUniverse === 'cinema';

  const [activeRollIdx, setActiveRollIdx] = useState(0);
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [developKeys, setDevelopKeys] = useState<Record<string, number>>({});
  const [refreshingIds, setRefreshingIds] = useState<Record<string, boolean>>({});
  const carouselRef = useRef<HTMLDivElement | null>(null);

  // Darkroom Whisper Bar (top of page)
  const [quickWish, setQuickWish] = useState('');
  const [voiceListening, setVoiceListening] = useState(false);

  // Darkroom Proof Sheet (shared by Whisper & Zine Shelf) — progressive 5-step flow
  const [proofDraft, setProofDraft] = useState<ProofDraft | null>(null);
  const [proofPhase, setProofPhase] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    title: string;
    detail: string;
  } | null>(null);
  const [proofFrameIdx, setProofFrameIdx] = useState(0);
  const [proofCadence, setProofCadence] = useState<AgentCadence>('weekly');
  const [proofSourceBp, setProofSourceBp] = useState<AgentBlueprint | undefined>(
    undefined,
  );
  const [refineIntent, setRefineIntent] = useState('');
  const [refineSubjects, setRefineSubjects] = useState<string[]>([
    CINEMA_SUBJECT_OPTIONS[0],
    CINEMA_SUBJECT_OPTIONS[1],
  ]);
  const [refineTone, setRefineTone] = useState<ProofToneChoice>('mix');
  const [refineFocus, setRefineFocus] = useState<string[]>([
    CINEMA_FOCUS_OPTIONS[0],
    CINEMA_FOCUS_OPTIONS[1],
  ]);
  const [proofShuffleSeed, setProofShuffleSeed] = useState(0);
  const [activeForkSource, setActiveForkSource] =
    useState<DarkroomForkSeed | null>(null);
  const [forkBaselineTone, setForkBaselineTone] =
    useState<ProofToneChoice>('mix');
  const [forkBaselineFocus, setForkBaselineFocus] = useState<string[]>([]);
  const [luckySlot, setLuckySlot] = useState<{
    idx: number;
    prevLabel: string | null;
    tick: number;
  }>({ idx: 0, prevLabel: null, tick: 0 });

  // Layer A Taste Nudge Drawer
  const [nudgeTarget, setNudgeTarget] = useState<AgentCompanion | null>(null);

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

  // Active rolls strictly scoped to the current universe; graceful sample fallback when logged out or empty
  const displayRolls = useMemo<{
    rolls: AgentCompanion[];
    isSampleFallback: boolean;
  }>(() => {
    const universeAgents = state.agents.filter(
      (a) => a.category === activeUniverse,
    );
    if (authenticated && universeAgents.length > 0) {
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

  // Layer B entry: whisper / mood seed opens Phase 1 to refine requirements gradually
  const openWhisperPhase1 = (intentText: string, bp?: AgentBlueprint) => {
    const clean = intentText.trim() || moodSeeds[0].intent;
    const defaults = inferDefaultRefinement(clean, activeUniverse);
    setConfirmedSummary(null);
    setActiveForkSource(null);
    setRefineIntent(clean);
    setRefineSubjects(defaults.subjects);
    setRefineTone(defaults.tone);
    setRefineFocus(defaults.focus);
    setProofShuffleSeed(0);
    const cost = bp?.weeklyCost ?? 15;
    setProofCadence(cost >= 50 ? 'moment' : cost >= 30 ? 'daily' : 'weekly');
    applyRefinementAndBuild(clean, bp, defaults);
    setProofPhase(1);
  };

  // Layer C entry: pre-curated shelf zine already has curated samples → open at Phase 3 (小样)
  const openShelfPhase2 = (bp: AgentBlueprint) => {
    const defaults = inferDefaultRefinement(bp.name, activeUniverse);
    setConfirmedSummary(null);
    setActiveForkSource(null);
    setRefineIntent(bp.name);
    setRefineSubjects(defaults.subjects);
    setRefineTone(defaults.tone);
    setRefineFocus(defaults.focus);
    setProofShuffleSeed(0);
    const cost = bp?.weeklyCost ?? 15;
    setProofCadence(cost >= 50 ? 'moment' : cost >= 30 ? 'daily' : 'weekly');
    applyRefinementAndBuild(bp.name, bp, defaults);
    setProofPhase(3);
  };

  useEffect(() => {
    if (!pendingForkSeed) return;
    const defaults = inferDefaultRefinement(
      pendingForkSeed.intentText,
      activeUniverse,
    );
    const linkedBp = pendingForkSeed.blueprintId
      ? AGENT_BLUEPRINTS.find((b) => b.id === pendingForkSeed.blueprintId)
      : undefined;
    setConfirmedSummary(null);
    setActiveForkSource(pendingForkSeed);
    setForkBaselineTone(defaults.tone);
    setForkBaselineFocus(defaults.focus);
    setRefineIntent(pendingForkSeed.intentText);
    setRefineSubjects(defaults.subjects);
    setRefineTone(defaults.tone);
    setRefineFocus(defaults.focus);
    setProofShuffleSeed(0);
    setProofCadence('weekly');
    applyRefinementAndBuild(pendingForkSeed.intentText, linkedBp, defaults);
    setProofPhase(1);
    onClearPendingFork?.();
  }, [pendingForkSeed, activeUniverse, onClearPendingFork]);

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
    setProofPhase(3);
  };

  const handleVoiceWhisper = () => {
    if (voiceListening) return;
    setVoiceListening(true);
    window.setTimeout(() => {
      setVoiceListening(false);
      const sample = isCinema
        ? '最近很迷杨德昌的台北夜景，想要带一点孤独感'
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

  const openSimilarTarget = (bp: AgentBlueprint) => {
    openShelfPhase2(bp);
  };

  const handleOneOffDevelop = () => {
    if (!proofDraft) return;
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const forkLineage = activeForkSource
      ? {
          curatorName: activeForkSource.curatorName,
          sourceTitle: activeForkSource.sourceTitle,
        }
      : undefined;
    const res = developOneOffRoll({
      name: proofDraft.displayTitle,
      shortLabel: proofDraft.shortLabel,
      subject: proofDraft.frames[0]?.subject ?? proofDraft.displayTitle,
      category: activeUniverse,
      cards: proofDraft.frames,
      watchSummary: proofDraft.watchSummary,
      blueprintId: proofDraft.blueprintId,
      forkedFrom: forkLineage,
    });
    if (!res.ok) {
      toast.error(res.reason ?? '洗印未能完成');
      return;
    }
    const confirmTitle = `已收录「${proofDraft.shortLabel}」一卷三帧`;
    const confirmDetail = forkLineage
      ? `已放上暗房显影桌 · 并向原主理人「${forkLineage.curatorName}」流转 5 星点心意`
      : '已放到暗房显影桌最前方，轻滑即可浏览。';

    setActiveForkSource(null);
    setQuickWish('');
    setActiveRollIdx(0);
    setActiveFrameIdx(0);
    if (res.agent) {
      setDevelopKeys((prev) => ({
        ...prev,
        [res.agent!.id]: (prev[res.agent!.id] ?? 0) + 1,
      }));
    }
    setConfirmedSummary({ title: confirmTitle, detail: confirmDetail });
    setProofPhase(5);
    toast.success(confirmTitle, { description: confirmDetail });
  };

  const handleSubscribeRoll = () => {
    if (!proofDraft) return;
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const forkLineage = activeForkSource
      ? {
          curatorName: activeForkSource.curatorName,
          sourceTitle: activeForkSource.sourceTitle,
        }
      : undefined;
    const res = subscribeDarkroomRoll({
      name: proofDraft.displayTitle,
      shortLabel: proofDraft.shortLabel,
      subject: proofDraft.frames[0]?.subject ?? proofDraft.displayTitle,
      category: activeUniverse,
      cadence: proofCadence,
      cards: proofDraft.frames,
      watchSummary: proofDraft.watchSummary,
      blueprintId: proofDraft.blueprintId,
      forkedFrom: forkLineage,
    });
    if (!res.ok) {
      toast.error(res.reason ?? '订阅未能完成');
      return;
    }
    const plan = AGENT_CADENCE_PLANS[proofCadence];
    const confirmTitle = `已开启「${proofDraft.shortLabel}」· ${plan.title}`;
    const confirmDetail = forkLineage
      ? `${plan.nextLabel} · 已向原主理人「${forkLineage.curatorName}」流转 5 星点心意`
      : `${plan.nextLabel} · 已加入本期显影`;

    setActiveForkSource(null);
    setQuickWish('');
    setActiveRollIdx(0);
    setActiveFrameIdx(0);
    if (res.agent) {
      setDevelopKeys((prev) => ({
        ...prev,
        [res.agent!.id]: (prev[res.agent!.id] ?? 0) + 1,
      }));
    }
    setConfirmedSummary({ title: confirmTitle, detail: confirmDetail });
    setProofPhase(5);
    toast.success(confirmTitle, { description: confirmDetail });
  };

  const handleApplyTasteNudge = (nudge: TasteNudgeId) => {
    if (!nudgeTarget) return;
    if (displayRolls.isSampleFallback || !authenticated) {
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
    const caption = `「${card.headline}」— ${card.subject}\n${card.subline}${notePart}\n#星坞暗房`;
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
    openWhisperPhase1(currentLucky.intent, linkedBp);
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
    const weeklyCost = bp.weeklyCost ?? 15;
    const isOnTable =
      authenticated && state.agents.some((a) => a.blueprintId === bp.id);

    return (
      <button
        key={bp.id}
        type="button"
        onClick={() => openShelfPhase2(bp)}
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
              已在显影桌
            </span>
          )}
        </div>

        <div className="px-0.5 space-y-0.5">
          <h4 className="font-editorial text-[13.5px] font-semibold text-foreground truncate leading-snug">
            {bp.name}
          </h4>
          <p className="font-mono text-[10px] text-soft-3 tabular-nums truncate">
            {bp.cloneCount.toLocaleString()} 共订 · {weeklyCost} 星点/周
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
              {isCinema &&
                idx === 0 &&
                leftItems.length > 1 &&
                renderSubmergedTitle('导演宇宙', 'AUTEUR UNIVERSE', 'left', false, -1.8)}
              {isCinema &&
                idx === 2 &&
                leftItems.length > 3 &&
                renderSubmergedTitle('银幕情绪', 'NOCTURNE MOODS', 'left', false, -5.1)}
            </div>
          ))}
        </div>
        <div className="pt-3 flex flex-col gap-6">
          {renderSubmergedTitle(
            isCinema ? '影迷订刊' : '主题订刊',
            'CURATED ZINE SHELF',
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
              {isCinema &&
                idx === 1 &&
                rightItems.length > 2 &&
                renderSubmergedTitle('影史时刻', 'FESTIVAL ARCHIVE', 'right', false, -3.4)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 pt-3 pb-28 space-y-4">
      {/* ================================================================= */}
      {/* TOP BAR — Intent Whisper Bar + Voice Input + Feeling Lucky Tag    */}
      {/* ================================================================= */}
      <section>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            openWhisperPhase1(quickWish || currentLucky.intent);
          }}
          className="w-full flex items-center gap-1.5 u-surface bg-glass-1 p-1.5"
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
              className="px-2 py-1 rounded-full bg-foreground/[0.05] hover:bg-foreground/[0.10] border border-foreground/[0.08] text-[11px] leading-tight text-soft-2 hover:text-foreground inline-flex items-center transition-colors shrink-0 max-w-[88px]"
            >
              <span className="relative inline-grid overflow-hidden max-w-[72px] align-middle">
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
            className={`shrink-0 px-2.5 py-1.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-[11px] font-medium whitespace-nowrap`}
          >
            先洗小样
          </button>
        </form>
      </section>

      {/* ================================================================= */}
      {/* LAYER A — Hero: 「本期显影」 + Inline Collection Tags              */}
      {/* ================================================================= */}
      {activeRoll && activeFrame && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red shrink-0" />
              <h2 className="font-editorial text-[14px] font-semibold text-foreground whitespace-nowrap">
                本期显影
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
                ROLL {String(safeRollIdx + 1).padStart(2, '0')} · {activeRoll.subject}
              </span>
              <span className="shrink-0 tabular-nums">
                FRAME {String(safeFrameIdx + 1).padStart(2, '0')} /{' '}
                {String(rollFrames.length).padStart(2, '0')}
              </span>
            </div>

            <div className="relative overflow-hidden bg-[#0B0A09]">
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
                        actionLabel: '长按显影并停驻此刻',
                      })
                    }
                    className="relative w-full shrink-0 snap-center cursor-pointer select-none"
                  >
                    <EditorialCardView
                      spec={frame}
                      developKey={fIdx === 0 ? developKeys[activeRoll.id] ?? 0 : 0}
                      className="w-full aspect-[528/690]"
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
                            ? 'bg-[#E0A44A] text-[#080706] font-semibold'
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
                    className={`w-3 h-3 text-[#E0A44A] ${
                      refreshingIds[activeRoll.id] ? 'animate-spin' : ''
                    }`}
                  />
                  <span>换一帧</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setNudgeTarget(activeRoll);
                  }}
                  className="px-2.5 py-1 bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-white/90 text-[11px] inline-flex items-center gap-1 transition-colors"
                >
                  <SlidersHorizontal className="w-3 h-3 text-[#E0A44A]" />
                  <span>微调口味</span>
                </button>
              </div>
            </div>

            {/* Single Quiet Projectionist Arrival Line */}
            <p className="font-editorial text-[13.5px] text-foreground/90 leading-relaxed px-0.5">
              {activeFrame.editorialNote || activeFrame.subline || activeFrame.headline}
            </p>

            {activeRoll.forkedFrom && (
              <div className="inline-flex items-center gap-1.5 px-0.5 text-[11px] text-soft-3">
                <GitFork className="w-3 h-3 text-[#E0A44A] shrink-0" />
                <span className="truncate">
                  派生自 · {activeRoll.forkedFrom.curatorName}「{activeRoll.forkedFrom.sourceTitle}」
                </span>
              </div>
            )}
          </div>

          {/* Zero-Effort 3-Action Bar */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                onOpenPreview({
                  card: activeFrame,
                  actionLabel: '长按显影并停驻此刻',
                })
              }
              className={`py-2.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium inline-flex items-center justify-center gap-1`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E0A44A]" />
              <span>显影预览</span>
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
              <span>分享得星点</span>
            </button>
          </div>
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
            : shelfBlueprints;
          return renderMasonryShelf(mergedShelfItems, 0);
        })()}
      </section>

      {/* ================================================================= */}
      {/* Guided 3-Phase Darkroom Proof Sheet (Shared by Layer B & Layer C) */}
      {/* ================================================================= */}
      {proofDraft &&
        renderOverlay(
          (() => {
            const activeProof =
              proofDraft.frames[proofFrameIdx] ?? proofDraft.frames[0];
            const selectedPlan = AGENT_CADENCE_PLANS[proofCadence];
            const subjectPool = isCinema
              ? CINEMA_SUBJECT_OPTIONS
              : GENERAL_SUBJECT_OPTIONS;
            const focusPool = isCinema
              ? CINEMA_FOCUS_OPTIONS
              : GENERAL_FOCUS_OPTIONS;
            const similarTargets = getSimilarTargets(
              proofDraft.intentText,
              proofDraft.blueprintId,
              activeUniverse,
            );
            const similarMatch = !activeForkSource
              ? findSimilarCommunityRoll(refineIntent, activeUniverse)
              : null;
            const hasUserTweakedFork =
              Boolean(activeForkSource) &&
              (refineTone !== forkBaselineTone ||
                refineFocus.join('|') !== forkBaselineFocus.join('|') ||
                refineIntent.trim() !== activeForkSource!.intentText.trim());

            return (
              <div
                onClick={() => {
                  setProofDraft(null);
                  setConfirmedSummary(null);
                  setActiveForkSource(null);
                }}
                className="fixed inset-0 z-[900] flex items-end justify-center bg-black/65 backdrop-blur-md"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col w-full max-w-[448px] max-h-[92%] u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
                >
                  {/* 4-Step Progress Bar & Header */}
                  <div className="shrink-0 px-5 pt-4 pb-3 border-b border-border space-y-2.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-[2.5px] transition-colors ${
                            step <= proofPhase
                              ? 'bg-signal-red'
                              : 'bg-foreground/15'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="editorial-kicker text-signal-red truncate">
                          {proofPhase === 1
                            ? activeForkSource
                              ? 'STEP 01 / 04 · 顺着微调'
                              : 'STEP 01 / 04 · 写下想法'
                            : proofPhase === 2
                              ? 'STEP 02 / 04 · 色调与素材'
                              : proofPhase === 3
                                ? 'STEP 03 / 04 · 暗房试片'
                                : proofPhase === 4
                                  ? 'STEP 04 / 04 · 确认这一卷'
                                  : 'DONE · 已加入显影桌'}
                        </p>
                        {proofPhase === 1 && activeForkSource ? (
                          <div className="flex items-center gap-2 mt-0.5 min-w-0">
                            <span className="px-2 py-0.5 rounded bg-[#E0A44A]/18 border border-[#E0A44A]/40 font-mono text-[10px] font-medium text-foreground shrink-0">
                              微调
                            </span>
                            <h3 className="font-editorial text-base font-semibold truncate text-foreground">
                              {activeForkSource.sourceTitle}
                            </h3>
                          </div>
                        ) : proofPhase === 3 ? (
                          <div className="flex items-center gap-2 mt-0.5 min-w-0">
                            <span className="px-2 py-0.5 rounded bg-[#E0A44A]/18 border border-[#E0A44A]/40 font-mono text-[10px] font-medium text-foreground shrink-0">
                              小样
                            </span>
                            <h3 className="font-editorial text-base font-semibold truncate text-foreground">
                              {proofDraft.shortLabel}
                            </h3>
                          </div>
                        ) : (
                          <h3 className="font-editorial text-lg font-semibold truncate mt-0.5">
                            {proofPhase === 1
                              ? '写下你想追的方向'
                              : proofPhase === 2
                                ? '挑色调与素材偏爱'
                                : proofPhase === 4
                                  ? `「${proofDraft.displayTitle}」已准备就绪`
                                  : confirmedSummary?.title ?? '已加入你的暗房显影桌'}
                          </h3>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProofDraft(null);
                          setConfirmedSummary(null);
                          setActiveForkSource(null);
                        }}
                        aria-label="关闭暗房试片"
                        className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Phase Body */}
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 space-y-4 no-scrollbar">
                    {proofPhase === 1 && (
                      <>
                        {/* Active Derivative Lineage Pill OR Compact Duplicate Detection */}
                        {activeForkSource ? (
                          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#E0A44A]/40 bg-[#E0A44A]/10 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 text-foreground truncate">
                              <GitFork className="w-3 h-3 text-[#E0A44A] shrink-0" />
                              <span className="truncate">
                                基于 {activeForkSource.curatorName} · 完成后将流转 5 星点心意
                              </span>
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[10px] ${
                                hasUserTweakedFork
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-soft-3'
                              }`}
                            >
                              {hasUserTweakedFork ? '✓ 已改写' : '改出你的视角'}
                            </span>
                          </div>
                        ) : similarMatch ? (
                          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-border/70 bg-glass-1 text-[11px]">
                            <span className="text-soft-2 truncate">
                              相近暗房：{similarMatch.curatorName}（{similarMatch.coCount} 共养）
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {similarMatch.blueprint && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openShelfPhase2(similarMatch.blueprint!);
                                    toast.success('已载入原卷小样');
                                  }}
                                  className="px-2 py-0.5 rounded bg-secondary text-foreground text-[10px] font-medium hover:bg-secondary/80"
                                >
                                  直接共订
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const nextTone: ProofToneChoice =
                                    refineTone === 'mono' ? 'quote' : 'mono';
                                  setActiveForkSource({
                                    curatorName: similarMatch.curatorName,
                                    sourceTitle: similarMatch.title,
                                    intentText: refineIntent.trim() || similarMatch.intentText,
                                    sampleCard: similarMatch.sampleCard,
                                    blueprintId: similarMatch.blueprint?.id,
                                  });
                                  setForkBaselineTone(refineTone);
                                  setForkBaselineFocus(refineFocus);
                                  setRefineTone(nextTone);
                                  toast.info('已进入微调模式');
                                }}
                                className={`px-2 py-0.5 rounded ${AMBIENT_PRIMARY_BTN} text-[10px] font-medium inline-flex items-center gap-0.5`}
                              >
                                <GitFork className="w-2.5 h-2.5 text-[#E0A44A]" />
                                <span>顺着微调</span>
                              </button>
                            </div>
                          </div>
                        ) : null}

                        {/* Spacious Multiline Intent Canvas */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-foreground block">
                            {activeForkSource ? '写出你的改编方向或专属氛围' : '想追的主题、导演或氛围'}
                          </label>
                          <textarea
                            value={refineIntent}
                            onChange={(e) => setRefineIntent(e.target.value)}
                            rows={5}
                            placeholder={
                              isCinema
                                ? '例如：杨德昌的台北夜景，想要带一点孤独感、减少台词遮挡，偏向银盐暗房灰阶…'
                                : '写下你想追的作者、画面情绪、节奏偏好或想避开的元素…'
                            }
                            className="w-full min-h-[132px] px-3.5 py-3 u-input text-sm leading-relaxed text-foreground focus:outline-none focus:border-foreground resize-none"
                          />
                          <p className="text-[11px] text-soft-3">
                            写得越具体，下一步选出的色调与画面就越贴近你想要的感觉。
                          </p>
                        </div>
                      </>
                    )}

                    {proofPhase === 2 && (
                      <>
                        <p className="px-3 py-2 rounded-lg bg-glass-1 border border-border/60 text-xs text-soft-2 truncate">
                          当前想法：<span className="text-foreground">{refineIntent || moodSeeds[0].intent}</span>
                        </p>

                        {/* Compact Material Preferences */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-soft-2 block">
                            识别到的画面素材（可轻点增减）
                          </label>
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
                                  className={`px-2 py-1 u-badge text-[11px] inline-flex items-center gap-1 transition-colors ${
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

                        {/* Visual Tone / Style */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-soft-2 block">
                            小样的色调与版式
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {PROOF_TONE_OPTIONS.map((opt) => {
                              const active = refineTone === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setRefineTone(opt.id)}
                                  className={`p-2.5 u-surface text-left transition-all ${
                                    active
                                      ? 'border-2 border-[#E0A44A] bg-[#E0A44A]/14'
                                      : 'border border-border/70 bg-glass-1 opacity-80 hover:opacity-100'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-semibold text-foreground">
                                      {opt.label}
                                    </span>
                                    {active && (
                                      <Check className="w-3.5 h-3.5 text-[#E0A44A] shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-[10px] text-soft-3 mt-0.5 leading-snug">
                                    {opt.hint}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Compact Tracking Focus */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-soft-2 block">
                            关注方向
                          </label>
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
                                  className={`px-2 py-1 u-badge text-[11px] inline-flex items-center gap-1 transition-colors ${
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
                      </>
                    )}

                    {proofPhase === 3 && (
                      <>
                        {/* Featured E-ink Proof Print */}
                        <div className="relative w-full max-w-[244px] mx-auto">
                          <div
                            onClick={() =>
                              onOpenPreview({
                                card: activeProof,
                                actionLabel: '长按显影并停驻此刻',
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
                                  actionLabel: '长按显影并停驻此刻',
                                });
                              }}
                              className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-black/70 backdrop-blur-md text-white text-[10.5px] inline-flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3 text-[#E0A44A]" />
                              <span>显影预览</span>
                            </button>
                          </div>
                        </div>

                        {/* 3-Frame Proof Switcher */}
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
                                    ? 'border-2 border-[#E0A44A] bg-secondary'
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

                        {/* Direct Film Caption & Re-shuffle */}
                        <div className="p-3 u-surface bg-glass-1 space-y-2">
                          <p className="font-editorial text-xs text-foreground leading-relaxed">
                            {activeProof.editorialNote || activeProof.subline || activeProof.headline}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-foreground/8">
                            <span className="text-[11px] text-soft-3 truncate">
                              {proofDraft.watchSummary}
                            </span>
                            <button
                              type="button"
                              onClick={shuffleProofSamples}
                              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-signal-red hover:opacity-80"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>换一批再看看</span>
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {proofPhase === 4 && (
                      <>
                        {/* Confirmed 3-Frame Filmstrip Summary */}
                        <div className="p-3 u-surface bg-glass-1 space-y-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            {proofDraft.frames.map((fr, idx) => (
                              <button
                                key={fr.id}
                                type="button"
                                onClick={() => {
                                  setProofFrameIdx(idx);
                                  onOpenPreview({
                                    card: fr,
                                    actionLabel: '长按显影并停驻此刻',
                                  });
                                }}
                                className="aspect-[5/7] w-full u-media-frame overflow-hidden shadow-sm"
                              >
                                <EditorialCardView
                                  spec={fr}
                                  className="w-full h-full"
                                />
                              </button>
                            ))}
                          </div>
                          <p className="text-[11px] text-soft-2 leading-relaxed">
                            {proofDraft.watchSummary}
                          </p>
                        </div>

                        {/* Ritual Cadence Selector with Explicit Visual Highlight */}
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-foreground">
                              如想长期更新 · 选择更新节奏
                            </span>
                            <span className="font-mono text-[10.5px] text-soft-3">
                              余额 {authenticated ? state.balance : 0} 星点
                            </span>
                          </div>
                          <div className="space-y-2">
                            {CADENCE_ORDER.map((cid) => {
                              const plan = AGENT_CADENCE_PLANS[cid];
                              const active = proofCadence === cid;
                              return (
                                <button
                                  key={cid}
                                  type="button"
                                  onClick={() => setProofCadence(cid)}
                                  className={`w-full p-3 u-surface text-left flex items-center justify-between gap-3 transition-all ${
                                    active
                                      ? 'border-2 border-[#E0A44A] bg-[#E0A44A]/14 shadow-sm'
                                      : 'border border-border/70 bg-glass-1 opacity-75 hover:opacity-100'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                        active
                                          ? 'bg-[#E0A44A] text-[#080706]'
                                          : 'border border-foreground/30 bg-transparent'
                                      }`}
                                    >
                                      {active && <Check className="w-3 h-3 stroke-[2.5]" />}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-foreground truncate">
                                        {plan.title}
                                      </p>
                                      <p className="text-[11px] text-soft-2 mt-0.5 truncate">
                                        {plan.detail}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                                      active ? 'text-[#E0A44A]' : 'text-soft-2'
                                    }`}
                                  >
                                    {plan.cost} 星点/周
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10.5px] text-soft-3 leading-relaxed">
                            说明：影展直击包含每日一帧，并在首映、颁奖与 4K 修复消息出现时额外加印特刊。
                          </p>
                        </div>
                      </>
                    )}

                    {proofPhase === 5 && (
                      <>
                        {/* Confirmed Summary */}
                        <div className="p-4 u-surface border border-[#E0A44A]/45 bg-[#E0A44A]/10 space-y-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-[#E0A44A] text-[#080706] flex items-center justify-center shrink-0">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-foreground truncate">
                                {confirmedSummary?.title ?? '已加入本期显影'}
                              </p>
                              <p className="text-[11px] text-soft-2 mt-0.5 leading-snug">
                                {confirmedSummary?.detail}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {proofDraft.frames.map((fr, idx) => (
                              <button
                                key={fr.id}
                                type="button"
                                onClick={() => {
                                  setProofFrameIdx(idx);
                                  onOpenPreview({
                                    card: fr,
                                    actionLabel: '长按显影并停驻此刻',
                                  });
                                }}
                                className="aspect-[5/7] w-full u-media-frame overflow-hidden shadow-sm"
                              >
                                <EditorialCardView
                                  spec={fr}
                                  className="w-full h-full"
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Similar Targets to Follow — Casual Spread Cards (Shown Only After Confirmation) */}
                        {similarTargets.length > 0 && (
                          <div className="space-y-3 pt-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-medium text-foreground">
                                同口味延伸 · 挑一张顺便追
                              </span>
                              <span className="text-[10px] text-soft-3">
                                点卡面直接看小样
                              </span>
                            </div>
                            <div className="flex items-end justify-center pt-2 pb-1 px-2">
                              {similarTargets.slice(0, 3).map(({ bp, reason }, idx) => {
                                const thumb =
                                  bp.shelfCoverUrl ?? bp.variants[0]?.imageUrl;
                                const fanClass =
                                  idx === 0
                                    ? '-rotate-[6deg] translate-y-2'
                                    : idx === 1
                                      ? 'z-10 -translate-y-1 shadow-xl'
                                      : 'rotate-[6deg] translate-y-2';
                                return (
                                  <button
                                    key={bp.id}
                                    type="button"
                                    onClick={() => openSimilarTarget(bp)}
                                    className={`relative w-[34%] shrink-0 -mx-1.5 aspect-[5/7] u-media-frame overflow-hidden border border-white/20 shadow-md text-left group transition-transform hover:scale-[1.04] hover:z-20 ${fanClass}`}
                                  >
                                    {thumb && (
                                      <img
                                        src={thumb}
                                        alt={bp.name}
                                        className="w-full h-full object-cover"
                                      />
                                    )}
                                    <div
                                      aria-hidden
                                      className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/35 to-transparent pointer-events-none"
                                    />
                                    <div className="absolute inset-x-2 bottom-2 text-[#F5F5F3]">
                                      <p className="font-editorial text-[11px] font-semibold truncate leading-tight">
                                        {bp.name}
                                      </p>
                                      <p className="text-[9px] text-white/75 truncate mt-0.5">
                                        {reason}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {proofSourceBp && (
                          <p className="text-[10.5px] text-soft-3 text-center">
                            已有 {proofSourceBp.cloneCount.toLocaleString()} 位影迷共订 ·{' '}
                            {proofSourceBp.inResonateCount ?? 38} 张已在「同频」流转
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Sticky Phase Footer */}
                  <div className="shrink-0 px-5 pt-3 pb-5 border-t border-border bg-card">
                    {proofPhase === 1 && (
                      <button
                        type="button"
                        onClick={() => setProofPhase(2)}
                        className={`w-full py-3.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium tracking-wider`}
                      >
                        下一步 · 调整色调与素材 →
                      </button>
                    )}

                    {proofPhase === 2 && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setProofPhase(1)}
                          className="flex-1 py-3 u-btn-ghost bg-secondary text-foreground text-xs font-medium"
                        >
                          ← 改文字
                        </button>
                        <button
                          type="button"
                          onClick={developRefinedProof}
                          className={`flex-[1.5] py-3 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
                        >
                          洗一批小样 →
                        </button>
                      </div>
                    )}

                    {proofPhase === 3 && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setProofPhase(2)}
                          className="flex-1 py-3 u-btn-ghost bg-secondary text-foreground text-xs font-medium"
                        >
                          ← 调整色调
                        </button>
                        <button
                          type="button"
                          onClick={() => setProofPhase(4)}
                          className={`flex-[1.5] py-3 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium`}
                        >
                          就是这个感觉 · 下一步 →
                        </button>
                      </div>
                    )}

                    {proofPhase === 4 && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={handleOneOffDevelop}
                            className="py-3 px-3 u-btn-ghost bg-secondary text-foreground text-xs font-medium flex flex-col items-center justify-center"
                          >
                            <span>先洗一卷</span>
                            <span className="font-mono text-[10px] text-signal-red mt-0.5">
                              {ONE_OFF_ROLL_COST} 星点 · 仅此一卷
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={handleSubscribeRoll}
                            className={`py-3 px-3 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium flex flex-col items-center justify-center`}
                          >
                            <span>长期更新</span>
                            <span className="font-mono text-[10px] text-[#E0A44A] mt-0.5">
                              {selectedPlan.cost} 星点/周 · {selectedPlan.title}
                            </span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProofPhase(3)}
                          className="w-full py-1 text-[11px] text-soft-3 hover:text-foreground transition-colors"
                        >
                          ← 返回再看一遍小样
                        </button>
                      </div>
                    )}

                    {proofPhase === 5 && (
                      <button
                        type="button"
                        onClick={() => {
                          setProofDraft(null);
                          setConfirmedSummary(null);
                          setActiveForkSource(null);
                          scrollPageTop();
                        }}
                        className={`w-full py-3.5 u-btn-primary ${AMBIENT_PRIMARY_BTN} text-xs font-medium tracking-wider`}
                      >
                        去显影桌看看
                      </button>
                    )}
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
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="font-mono text-[10.5px] text-soft-3 truncate">
                    {nudgeTarget.nextMomentLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      removeAgent(nudgeTarget.id);
                      setActiveRollIdx(0);
                      toast.success(`已暂别「${nudgeTarget.shortLabel ?? nudgeTarget.name}」`);
                      setNudgeTarget(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-soft-3 hover:text-signal-red transition-colors shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>暂别这一卷</span>
                  </button>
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
                    <span>CINEMA TICKET STUB</span>
                  </p>
                  <h3 className="font-editorial text-xl font-semibold truncate">
                    递一张片帧给同频好友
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
                            '对方打开「此刻 → 新收到」就能试看与显影这一帧。',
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
                            {fr.sharedLove}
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
