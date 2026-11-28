import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  Check,
  ChevronLeft,
  Clock,
  Eye,
  Lock,
  Radio,
  Sparkles,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  AGENT_BLUEPRINTS,
  BIG_STAGE_EVENTS,
  FAN_GROUPS,
  LIVE_RESONANCES,
  OFFICIAL_CHANNELS,
  STAR_COLLABS,
  getUniverseProfile,
  type BigStageEvent,
  type FanGroup,
  type FanMomentNote,
  type IdolConnection,
  type LiveResonance,
  type OfficialChannel,
  type SecretReelMeta,
  type StarCollab,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  joinCollab,
  joinResonance,
  joinScreening,
  leaveScreening,
  postClubNote,
  postPlazaNote,
  setCurrentDisplay,
  toggleCampaignRsvp,
  toggleChannelSub,
  togglePlazaReaction,
  type XingwuState,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { EditorialCardView } from './EditorialCardView';
import { HoldToLightButton } from './HoldToLightButton';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';
import { StarPlazaBackdrop } from './StarPlazaBackdrop';
import {
  UniverseBigStage,
  UniverseMasthead,
  UniverseSectionHeader,
} from './UniverseChrome';

interface StarPlazaTabProps {
  state: XingwuState;
  authenticated: boolean;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  onOpenUniverseSwitcher: () => void;
  onRequireLogin: () => void;
  onOpenTouchPair: () => void;
  onOpenNowSheet: () => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
  onOpenDeviceBinding?: () => void;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

interface UniversePlazaMeta {
  backLabel: string;
  collabHeaderKicker: string;
  resonanceHeaderKicker: string;
  carouselCornerLabel: string;
  resonanceCornerLabel: string;
  itemPrefix: string;
  stubBadge: string;
  stubHallLabel: string;
  secretReelTag: string;
  reactions: string[];
  audienceNoun: string;
  seatLabel: string;
  noteSuccessToast: string;
  notePlaceholder: string;
  campaignNoteHeader: string;
  campaignNotePlaceholder: string;
  sec01Title: string;
  sec01LiveVerb: string;
  sec01UpcomingCta: string;
  sec01OrganizerFallback: string;
  rsvpNoun: string;
  sec02Kicker: string;
  sec02Title: string;
  sec02MetaUnit: string;
  sec03Kicker: string;
  sec03Title: string;
  sec03RightMeta: string;
  channelPosterFilter: string;
  channelStillFilter: string;
  channelPosterBadge: string;
  channelStillBadge: string;
}

const UNIVERSE_PLAZA_META: Record<UniverseId, UniversePlazaMeta> = {
  cinema: {
    backLabel: '返回放映厅',
    collabHeaderKicker: "DIRECTOR'S CUT",
    resonanceHeaderKicker: 'MIDNIGHT CHECK-IN',
    carouselCornerLabel: '35MM · ARCHIVE',
    resonanceCornerLabel: '35MM · MIDNIGHT HALL',
    itemPrefix: 'PROGRAM',
    stubBadge: 'ADMIT ONE · 35MM',
    stubHallLabel: 'MIDNIGHT HALL',
    secretReelTag: '35MM NEGATIVE',
    reactions: ['留灯', '胶片控', '重映见'],
    audienceNoun: '影迷',
    seatLabel: '午夜打卡席 · 新座',
    noteSuccessToast: '观影手记已贴上放映墙',
    notePlaceholder: '在熄灯前留一句给同场的人…',
    campaignNoteHeader: 'AFTERGLOW NOTES · 影迷留声',
    campaignNotePlaceholder: '写一句关于这场放映的话…',
    sec01Title: '官方限时同屏企划',
    sec01LiveVerb: '放映中',
    sec01UpcomingCta: '预约开映提醒',
    sec01OrganizerFallback: '官方特映',
    rsvpNoun: '开映',
    sec02Kicker: 'SPECIAL SCREENINGS',
    sec02Title: '特映双联企划',
    sec02MetaUnit: 'PROGRAMS',
    sec03Kicker: 'CINEMA ARCHIVES',
    sec03Title: '导演与影展片库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '银幕海报',
    channelStillFilter: '剧照原片',
    channelPosterBadge: '海报',
    channelStillBadge: '剧照',
  },
  music: {
    backLabel: '返回演出现场',
    collabHeaderKicker: 'STAGE EDITION',
    resonanceHeaderKicker: 'LIVE ENCORE',
    carouselCornerLabel: 'LIVE · PHOTOBOOK',
    resonanceCornerLabel: 'LIVE · ENCORE STAGE',
    itemPrefix: 'SET',
    stubBadge: 'ADMIT ONE · LIVE',
    stubHallLabel: 'LIVE STAGE',
    secretReelTag: 'EXCLUSIVE BTS',
    reactions: ['神颜写真', '幕后花絮', '现场见'],
    audienceNoun: '乐迷',
    seatLabel: '现场同步席 · 新座',
    noteSuccessToast: '乐迷手记已贴上现场墙',
    notePlaceholder: '在灯光暗下前留一句给同场乐迷…',
    campaignNoteHeader: 'ENCORE NOTES · 乐迷留声',
    campaignNotePlaceholder: '写一句关于这场演出的话…',
    sec01Title: '官方限时同屏场',
    sec01LiveVerb: '演出中',
    sec01UpcomingCta: '预约开唱提醒',
    sec01OrganizerFallback: '官方演出同屏',
    rsvpNoun: '开唱',
    sec02Kicker: 'STAR PHOTOBOOK & BTS',
    sec02Title: '明星独家写真与幕后',
    sec02MetaUnit: 'SETS',
    sec03Kicker: 'STAR ARCHIVES',
    sec03Title: '歌手工作室与写真片库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '独家写真',
    channelStillFilter: '幕后花絮',
    channelPosterBadge: '写真',
    channelStillBadge: '幕后',
  },
  anime: {
    backLabel: '返回二次元专场',
    collabHeaderKicker: 'TOKYO ARTBOOK',
    resonanceHeaderKicker: 'PREMIERE SYNC',
    carouselCornerLabel: 'RISO · KEY VISUAL',
    resonanceCornerLabel: 'RISO · PREMIERE HALL',
    itemPrefix: 'STAGE',
    stubBadge: 'SPECIAL PASS · RISO',
    stubHallLabel: 'PREMIERE SCREEN',
    secretReelTag: 'ROUGH SKETCH',
    reactions: ['神仙原画', '名场面', '跨城同担'],
    audienceNoun: '同担',
    seatLabel: '次元同担席 · 新座',
    noteSuccessToast: '同担手记已贴上应援墙',
    notePlaceholder: '在正片开场前留一句给同担的话…',
    campaignNoteHeader: 'OTAKU NOTES · 同担留声',
    campaignNotePlaceholder: '写一句关于这场同屏企划的话…',
    sec01Title: '官方限时同屏企划',
    sec01LiveVerb: '点映中',
    sec01UpcomingCta: '预约开播提醒',
    sec01OrganizerFallback: '官方次元企划',
    rsvpNoun: '开播',
    sec02Kicker: 'CURATED ARTBOOK',
    sec02Title: '原画特绘与特典企划',
    sec02MetaUnit: 'STAGES',
    sec03Kicker: 'STUDIO ARCHIVES',
    sec03Title: '官方制作委员会画库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '封面原画',
    channelStillFilter: '分镜特绘',
    channelPosterBadge: '原画',
    channelStillBadge: '特绘',
  },
  sport: {
    backLabel: '返回比赛日看台',
    collabHeaderKicker: 'MATCHDAY EDITION',
    resonanceHeaderKicker: 'KICKOFF SYNC',
    carouselCornerLabel: 'MATCHDAY · STILL',
    resonanceCornerLabel: 'MATCHDAY · STADIUM',
    itemPrefix: 'MATCH',
    stubBadge: 'MATCHDAY PASS · 14',
    stubHallLabel: 'NORTH STAND',
    secretReelTag: 'TUNNEL ACCESS',
    reactions: ['红白荣光', '破门瞬间', '主队必胜'],
    audienceNoun: '球迷',
    seatLabel: '主队看台席 · 新座',
    noteSuccessToast: '看台助威已贴上主场墙',
    notePlaceholder: '在开哨前留一句给主队与同袍…',
    campaignNoteHeader: 'STADIUM NOTES · 看台留声',
    campaignNotePlaceholder: '写一句关于这场比赛的话…',
    sec01Title: '官方比赛日同屏',
    sec01LiveVerb: '比赛中',
    sec01UpcomingCta: '预约开赛提醒',
    sec01OrganizerFallback: '俱乐部官方场',
    rsvpNoun: '开赛',
    sec02Kicker: 'CLUB MONOGRAPH',
    sec02Title: '经典战纪与荣耀档案',
    sec02MetaUnit: 'MATCHES',
    sec03Kicker: 'CLUB ARCHIVES',
    sec03Title: '俱乐部与传奇档案库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '赛事特刊',
    channelStillFilter: '更衣室底片',
    channelPosterBadge: '特刊',
    channelStillBadge: '纪实',
  },
  gaming: {
    backLabel: '返回决胜赛场',
    collabHeaderKicker: 'ARENA EDITION',
    resonanceHeaderKicker: 'FINALS SYNC',
    carouselCornerLabel: 'ARENA · TELEMETRY',
    resonanceCornerLabel: 'FINALS · MAIN STAGE',
    itemPrefix: 'ARENA',
    stubBadge: 'ARENA PASS · HUD',
    stubHallLabel: 'MAIN ARENA',
    secretReelTag: 'COMMS ARCHIVE',
    reactions: ['神作封神', '高光定格', '天命所归'],
    audienceNoun: '玩家',
    seatLabel: '主舞台观众席 · 新座',
    noteSuccessToast: '应援讯号已贴上战区墙',
    notePlaceholder: '在开战或发售前留一句给同好与战友…',
    campaignNoteHeader: 'ARENA NOTES · 赛区留声',
    campaignNotePlaceholder: '写一句关于这部大作或对决的话…',
    sec01Title: '官方同屏 · 赛点与大作夜',
    sec01LiveVerb: '决战中',
    sec01UpcomingCta: '预约开战提醒',
    sec01OrganizerFallback: '官方赛事组',
    rsvpNoun: '开战',
    sec02Kicker: 'GAME & ARENA ARTBOOK',
    sec02Title: '大作原画与决胜企划',
    sec02MetaUnit: 'ARENAS',
    sec03Kicker: 'STUDIO & ARENA ARCHIVES',
    sec03Title: '大作画集与电竞视觉库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '官方主视觉',
    channelStillFilter: '设定与典藏',
    channelPosterBadge: '主视觉',
    channelStillBadge: '典藏',
  },
  fashion: {
    backLabel: '返回艺廊展厅',
    collabHeaderKicker: 'GALLERY LOOKBOOK',
    resonanceHeaderKicker: 'PRIVATE VIEW',
    carouselCornerLabel: 'RUNWAY · PLATE',
    resonanceCornerLabel: 'PRIVATE VIEW · HALL',
    itemPrefix: 'LOOK',
    stubBadge: 'INVITATION · PLATE',
    stubHallLabel: 'GALLERY HALL',
    secretReelTag: 'BACKSTAGE PROOF',
    reactions: ['廓形神图', '质感绝了', '展厅见'],
    audienceNoun: '观展人',
    seatLabel: '私享预展席 · 新座',
    noteSuccessToast: '观展笔记已收入展厅墙',
    notePlaceholder: '在落幕前留下一句策展观感…',
    campaignNoteHeader: 'SALON NOTES · 展厅留声',
    campaignNotePlaceholder: '写一句关于这场展陈或大秀的话…',
    sec01Title: '官方限时同屏展陈',
    sec01LiveVerb: '导览中',
    sec01UpcomingCta: '预约预展提醒',
    sec01OrganizerFallback: '美术馆官方展',
    rsvpNoun: '预展',
    sec02Kicker: 'CURATED LOOKBOOK',
    sec02Title: '高定秀场与艺术企划',
    sec02MetaUnit: 'LOOKS',
    sec03Kicker: 'MAISON ARCHIVES',
    sec03Title: '时装屋与美术馆片库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '秀场画报',
    channelStillFilter: '后台试装',
    channelPosterBadge: '画报',
    channelStillBadge: '幕后',
  },
  public: {
    backLabel: '返回头版阅览室',
    collabHeaderKicker: 'PRESS ARCHIVE',
    resonanceHeaderKicker: 'FORUM SYNC',
    carouselCornerLabel: 'BROADSHEET · PROOF',
    resonanceCornerLabel: 'CHRONICLE · PRESS',
    itemPrefix: 'COVER',
    stubBadge: 'PRESS PASS · VOL.26',
    stubHallLabel: 'PRESS ROOM',
    secretReelTag: 'ARCHIVAL PRINT',
    reactions: ['世纪定格', '掷地有声', '共读见'],
    audienceNoun: '读者',
    seatLabel: '阅览共读席 · 新座',
    noteSuccessToast: '批注手记已收入阅览墙',
    notePlaceholder: '在合卷前留下一句关于时代的笔记…',
    campaignNoteHeader: 'READER NOTES · 读者批注',
    campaignNotePlaceholder: '写一句关于这期档案或演讲的话…',
    sec01Title: '官方限时同屏共读',
    sec01LiveVerb: '共读中',
    sec01UpcomingCta: '预约开讲提醒',
    sec01OrganizerFallback: '官方档案馆',
    rsvpNoun: '开讲',
    sec02Kicker: 'MONUMENTAL ISSUES',
    sec02Title: '时代人物与演讲档案',
    sec02MetaUnit: 'COVERS',
    sec03Kicker: 'PRESS ARCHIVES',
    sec03Title: '杂志社与历史人物片库',
    sec03RightMeta: 'FREE ARCHIVE',
    channelPosterFilter: '头版刊页',
    channelStillFilter: '历史底片',
    channelPosterBadge: '头版',
    channelStillBadge: '底片',
  },
};

function CinemaReelCarousel({
  slides,
  activeIdx,
  onChangeIdx,
  cornerLabel,
  solidTextClass = 'text-white',
  showCaption = false,
  onTapSlide,
}: {
  slides: EditorialCardSpec[];
  activeIdx: number;
  onChangeIdx: (idx: number) => void;
  cornerLabel: string;
  solidTextClass?: string;
  showCaption?: boolean;
  onTapSlide?: (slide: EditorialCardSpec) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedUntilRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeSlide = slides[activeIdx] ?? slides[0];

  const pauseAutoplay = () => {
    pausedUntilRef.current = Date.now() + 8000;
  };

  const jumpTo = (idx: number) => {
    pauseAutoplay();
    onChangeIdx(idx);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const targetLeft = activeIdx * el.clientWidth;
    if (Math.abs(el.scrollLeft - targetLeft) > 8) {
      el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [activeIdx]);

  useEffect(() => {
    const el = trackRef.current;
    if (el && activeIdx === 0 && el.scrollLeft > 4) {
      el.scrollTo({ left: 0 });
    }
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntilRef.current) return;
      const next = (activeIdx + 1) % slides.length;
      onChangeIdx(next);
      const el = trackRef.current;
      if (el) {
        el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeIdx, slides.length, onChangeIdx]);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIdx && idx >= 0 && idx < slides.length) {
      onChangeIdx(idx);
    }
  };

  return (
    <div className="relative h-[430px] overflow-hidden bg-black">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={(e) => {
          pauseAutoplay();
          pointerStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = pointerStartRef.current;
          pointerStartRef.current = null;
          if (!start || !onTapSlide || !activeSlide) return;
          if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) {
            onTapSlide(activeSlide);
          }
        }}
        onPointerCancel={() => {
          pointerStartRef.current = null;
        }}
        onTouchStart={pauseAutoplay}
        className={`flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar ${
          onTapSlide ? 'cursor-pointer' : ''
        }`}
      >
        {slides.map((st) => (
          <div key={st.id} className="w-full h-full shrink-0 snap-center">
            <img
              src={st.imageUrl}
              alt={st.headline}
              className="w-full h-full object-cover object-[50%_20%] brightness-[0.94] contrast-[1.04] saturate-[0.86] select-none"
              draggable={false}
            />
          </div>
        ))}
      </div>

      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,7,6,0.22) 0%, transparent 32%, rgba(8,7,6,0.78) 76%, rgba(8,7,6,0.92) 100%)',
        }}
      />
      <span className="absolute top-3.5 left-4 font-mono text-[11px] tracking-[0.06em] pointer-events-none text-signal-red">
        {cornerLabel}
      </span>

      <div
        className={`absolute bottom-5 inset-x-4 z-10 flex items-end gap-2 ${
          showCaption && activeSlide ? 'justify-between' : 'justify-end'
        }`}
      >
        {showCaption && activeSlide && (
          <div className="min-w-0 pointer-events-none">
            <p className="font-mono text-[11px] tracking-[0.06em] text-white/65 truncate">
              {activeSlide.subject}
            </p>
            <p className="font-editorial text-[13px] font-medium text-white truncate">
              {activeSlide.headline}
            </p>
          </div>
        )}
        {slides.length > 1 && (
          <div className="flex gap-1.5 shrink-0">
            {slides.map((st, idx) => (
              <button
                key={st.id}
                onClick={() => jumpTo(idx)}
                className={`px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] border backdrop-blur-md transition-all ${
                  activeIdx === idx
                    ? `bg-signal-red ${solidTextClass} border-signal-red font-semibold`
                    : 'bg-black/55 text-[#F4EFE6]/75 border-white/20 hover:text-white'
                }`}
              >
                {ROMAN_NUMERALS[idx] ?? `0${idx + 1}`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StarPlazaTab({
  state,
  authenticated,
  activeUniverse,
  currentDisplay,
  unseenCount,
  onOpenUniverseSwitcher,
  onRequireLogin,
  onOpenTouchPair: _onOpenTouchPair,
  onOpenNowSheet,
  onOpenPreview,
  onOpenDeviceBinding,
}: StarPlazaTabProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const stageScrollerRef = useRef<HTMLDivElement>(null);
  const plazaRootRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  const [selectedCollab, setSelectedCollab] = useState<StarCollab | null>(null);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(0);
  const [selectedResonance, setSelectedResonance] = useState<LiveResonance | null>(null);
  const [resonanceStillIdx, setResonanceStillIdx] = useState(0);
  const [selectedChannel, setSelectedChannel] = useState<OfficialChannel | null>(null);
  const [channelFilter, setChannelFilter] = useState<'all' | 'poster' | 'still'>('all');
  const [channelScrolled, setChannelScrolled] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<FanGroup | null>(null);
  const [campaignNoteDraft, setCampaignNoteDraft] = useState('');
  const [confirmLeaveCampaignId, setConfirmLeaveCampaignId] = useState<string | null>(null);
  const premiereScrollRef = useRef<HTMLDivElement>(null);
  const ticketStubRef = useRef<HTMLDivElement>(null);

  const renderOverlay = (node: ReactNode) => {
    const host =
      typeof document !== 'undefined'
        ? document.getElementById('xingwu-overlay-root')
        : null;
    return host ? createPortal(node, host) : node;
  };
  const [justJoinedCollabId, setJustJoinedCollabId] = useState<string | null>(null);
  const [justJoinedResonance, setJustJoinedResonance] = useState<{
    id: string;
    mode: 'light' | 'chip';
    seatNum?: number;
  } | null>(null);
  const [draftNote, setDraftNote] = useState('');

  useEffect(() => {
    setActiveStageIdx(0);
    stageScrollerRef.current?.scrollTo({ left: 0 });
  }, [activeUniverse]);

  useEffect(() => {
    const scroller = plazaRootRef.current?.closest('main');
    if (!scroller) return;
    const onScroll = () => setScrollY(scroller.scrollTop);
    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [activeUniverse]);

  const allResonances = [...state.customResonances, ...LIVE_RESONANCES];
  const filteredStages = BIG_STAGE_EVENTS.filter((s) => s.category === activeUniverse);
  const officialCampaigns = FAN_GROUPS.filter(
    (g) => g.category === activeUniverse && !g.isUserCreated,
  );
  const filteredCollabs = STAR_COLLABS.filter((c) => c.category === activeUniverse);
  const filteredChannels = OFFICIAL_CHANNELS.filter((c) => c.category === activeUniverse);
  const isCinema = activeUniverse === 'cinema';
  const plazaMeta = UNIVERSE_PLAZA_META[activeUniverse];
  const universeProfile = getUniverseProfile(activeUniverse);
  const accentSolidText =
    activeUniverse === 'cinema' || activeUniverse === 'gaming'
      ? 'text-[#080706]'
      : 'text-white';

  const resolveCampaignCard = (grp: FanGroup): EditorialCardSpec => {
    if (grp.screeningCard) return grp.screeningCard;
    const bp = grp.recommendedBlueprintId
      ? AGENT_BLUEPRINTS.find((b) => b.id === grp.recommendedBlueprintId)
      : undefined;
    if (bp?.variants[0]) {
      return {
        id: `campaign-card-${grp.id}`,
        style: bp.style,
        subject: bp.defaultSubject,
        ...bp.variants[0],
        imageUrl: grp.coverUrl || bp.variants[0].imageUrl,
      };
    }
    return {
      id: `campaign-card-${grp.id}`,
      style: 'cinema',
      subject: grp.badgeText,
      headline: grp.name,
      subline: grp.tagline,
      metaLeft: grp.badgeText,
      metaRight: 'OFFICIAL SYNC',
      imageUrl: grp.coverUrl,
      accent: universeProfile.accentHex,
    };
  };

  const handlePreviewDevelop = (card: EditorialCardSpec) => {
    onOpenPreview({
      card,
      actionLabel: state.boundDevice ? '长按显影至背屏' : '长按显影至虚拟背屏',
    });
  };

  const handleOpenStage = (stage: BigStageEvent) => {
    if (stage.targetType === 'resonance') {
      const target = allResonances.find((r) => r.id === stage.targetId) ?? allResonances[0];
      if (target) {
        setSelectedResonance(target);
        setResonanceStillIdx(0);
        setJustJoinedResonance(null);
      }
      return;
    }
    const target = STAR_COLLABS.find((c) => c.id === stage.targetId) ?? STAR_COLLABS[0];
    if (target) {
      setSelectedCollab(target);
      setSelectedFrameIdx(0);
      setJustJoinedCollabId(null);
    }
  };

  const handleJumpStage = (idx: number) => {
    setActiveStageIdx(idx);
    const el = stageScrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  const handleStageScroll = () => {
    const el = stageScrollerRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeStageIdx && idx >= 0 && idx < filteredStages.length) {
      setActiveStageIdx(idx);
    }
  };

  const handleJoinCollab = (collab: StarCollab, frameIdx: number): boolean => {
    const targetFrame = collab.frames[frameIdx] ?? collab.frames[0];
    if (state.activeScreening) {
      toast.error(`「${state.activeScreening.title}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return false;
    }
    if (!authenticated) {
      const ok = setCurrentDisplay(targetFrame, {
        kind: 'plaza',
        title: collab.title,
        curator: collab.partnerLabel,
        story: collab.posterStory || collab.story,
        venueOrMeta: '星场特映预览',
      });
      if (!ok) return false;
      toast.success(`已显影「${collab.title}」至虚拟背屏`, {
        description: '登录后可记录共同点亮进度与收藏。',
      });
      return true;
    }
    const result = joinCollab(collab.id, frameIdx);
    if (result.locked) {
      toast.error(`「${result.lockedTitle}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return false;
    }
    setJustJoinedCollabId(collab.id);
    toast.success(`已点亮「${collab.title}」`, {
      description: state.boundDevice
        ? '已同步写入星坞随身背屏。'
        : '已显影至虚拟背屏预览（绑定背屏后可同步真机）。',
    });
    return true;
  };

  const handleJoinResonance = (
    res: LiveResonance,
    mode: 'light' | 'chip',
    selectedCard?: EditorialCardSpec,
  ): boolean => {
    if (mode === 'chip') return false;
    const targetCard = selectedCard ?? res.card;
    if (state.activeScreening) {
      toast.error(`「${state.activeScreening.title}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return false;
    }
    if (!authenticated) {
      const ok = setCurrentDisplay(targetCard, {
        kind: 'plaza',
        title: res.title,
        curator: res.cityOrScene,
        story: res.milestoneNote,
        venueOrMeta: res.timeWindow,
      });
      if (!ok) return false;
      toast.success(`已显影「${res.title}」至虚拟背屏`, {
        description: '登录后即可永久留存本场编号电子票根。',
      });
      return true;
    }
    const result = joinResonance(res.id, 'light', 0, targetCard);
    if (!result.ok) {
      toast.error(result.reason ?? '参与未能完成');
      return false;
    }
    setJustJoinedResonance({
      id: res.id,
      mode: 'light',
      seatNum: result.stub?.participantNumber,
    });
    toast.success(`已打卡「${res.title}」`, {
      description: result.stub
        ? `留存第 ${result.stub.participantNumber} 号电子票根，${
            state.boundDevice ? '已同步写入背屏。' : '已显影至虚拟背屏。'
          }`
        : state.boundDevice
          ? '已同步写入星坞随身背屏。'
          : '已显影至虚拟背屏。',
    });
    return true;
  };

  const handleToggleFollowChannel = (channel: OfficialChannel) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const followed = toggleChannelSub(channel.id);
    toast.success(
      followed
        ? `已关注「${channel.name}」片库`
        : `已取消关注「${channel.name}」`,
    );
  };

  const renderCinemaFramePreviewBar = ({
    items,
    activeIdx,
    onSelectIdx,
    onPreviewClick,
  }: {
    items: EditorialCardSpec[];
    activeIdx: number;
    onSelectIdx: (idx: number) => void;
    onPreviewClick?: () => void;
  }) => {
    const chosen = items[activeIdx] ?? items[0];
    if (!chosen) return null;
    const roman = ROMAN_NUMERALS[activeIdx] ?? `0${activeIdx + 1}`;

    return (
      <div className="bg-card dark:bg-[#120F0C] border border-signal-red/25 p-3 flex items-center justify-between gap-3">
        <div
          onClick={onPreviewClick}
          role={onPreviewClick ? 'button' : undefined}
          tabIndex={onPreviewClick ? 0 : undefined}
          onKeyDown={
            onPreviewClick
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPreviewClick();
                  }
                }
              : undefined
          }
          className={`flex items-center gap-3 min-w-0 flex-1 ${
            onPreviewClick ? 'cursor-pointer' : ''
          }`}
        >
          <div className="w-11 aspect-[5/7] shrink-0 overflow-hidden border border-signal-red/45 bg-black">
            <img
              src={chosen.imageUrl}
              alt={chosen.headline}
              className="w-full h-full object-cover brightness-[0.94] contrast-[1.04] saturate-[0.86]"
            />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
              显影预览 · 第 {roman} 帧
            </p>
            <p className="font-editorial text-[13px] font-medium text-foreground truncate">
              {chosen.headline}
            </p>
          </div>
        </div>

        {items.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectIdx(idx)}
                aria-label={`选择第 ${ROMAN_NUMERALS[idx] ?? idx + 1} 帧`}
                className={`w-7 aspect-[5/7] overflow-hidden border transition-all ${
                  idx === activeIdx
                    ? 'border-signal-red ring-1 ring-signal-red/60 scale-[1.04]'
                    : 'border-foreground/20 opacity-55 hover:opacity-90'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.headline}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleToggleReaction = (targetId: string, label: string, _baseCount: number) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    togglePlazaReaction(targetId, label);
  };

  const handleSubmitFanNote = (targetId: string) => {
    const text = draftNote.trim();
    if (!text) return;
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const nextNote: FanMomentNote = {
      id: `note-${Date.now()}`,
      author: state.myHandle || `${plazaMeta.audienceNoun}席位`,
      seat: plazaMeta.seatLabel,
      note: text,
      timeAgo: '刚刚',
    };
    postPlazaNote(targetId, nextNote);
    setDraftNote('');
    toast.success(plazaMeta.noteSuccessToast);
  };

  const renderArchiveDividerStrip = (keyPrefix: string) => {
    switch (activeUniverse) {
      case 'cinema':
        return (
          <div className="flex gap-1 justify-between opacity-30" aria-hidden>
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={`${keyPrefix}-${i}`} className="w-2.5 h-1 bg-foreground/55" />
            ))}
          </div>
        );
      case 'public':
        return (
          <div className="space-y-[2px]" aria-hidden>
            <div className="h-[1px] bg-foreground/25" />
            <div className="h-[0.5px] bg-foreground/12" />
          </div>
        );
      case 'fashion':
        return (
          <div className="flex items-center gap-3" aria-hidden>
            <div className="flex-1 h-[0.5px] bg-foreground/18" />
            <span className="font-editorial italic text-[9px] text-soft-3">N°</span>
            <div className="flex-1 h-[0.5px] bg-foreground/18" />
          </div>
        );
      case 'sport':
        return (
          <div className="flex items-center gap-2" aria-hidden>
            <div className="flex-1 h-[1px] bg-foreground/18" />
            <span className="w-3 h-[2px] bg-signal-red" />
            <div className="flex-1 h-[1px] bg-foreground/18" />
          </div>
        );
      case 'gaming':
        return (
          <div className="flex items-center gap-2.5" aria-hidden>
            <div className="flex-1 h-[1px] bg-signal-red/25" />
            <span className="w-1.5 h-1.5 rotate-45 bg-signal-red/65" />
            <div className="flex-1 h-[1px] bg-signal-red/25" />
          </div>
        );
      case 'anime':
        return (
          <div className="flex items-center justify-between text-[9px] font-mono text-foreground/35 leading-none select-none" aria-hidden>
            <span>+</span>
            <span className="flex-1 mx-2 h-[0.5px] bg-foreground/15" />
            <span>+</span>
            <span className="flex-1 mx-2 h-[0.5px] bg-foreground/15" />
            <span>+</span>
          </div>
        );
      case 'music':
      default:
        return (
          <div className="flex items-center gap-1 justify-between opacity-35" aria-hidden>
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={`${keyPrefix}-${i}`}
                className="w-[1.5px] rounded-full bg-signal-red/70"
                style={{ height: `${3 + ((i * 5) % 5)}px` }}
              />
            ))}
          </div>
        );
    }
  };

  const renderCinemaAtmosphere = ({
    targetId,
    posterStory,
    quoteLine,
    idolLink,
    secretReel,
    seedNotes,
    audienceCount,
    ticketStub,
    collabSync,
  }: {
    targetId: string;
    posterStory?: string;
    quoteLine?: string;
    idolLink?: IdolConnection;
    secretReel?: SecretReelMeta;
    seedNotes?: FanMomentNote[];
    audienceCount: number;
    ticketStub?: {
      eventName: string;
      venue: string;
      timeWindow: string;
      nextSeatNum: number;
      joinedSeatNum?: number;
      isJoined: boolean;
      onGoNow: () => void;
    };
    collabSync?: {
      pct: number;
      milestoneReward: string;
      isJoined: boolean;
      onGoNow: () => void;
    };
  }) => {
    const allNotes = [...(state.plazaNotes[targetId] ?? []), ...(seedNotes ?? [])];
    const quickReactions = [
      { label: plazaMeta.reactions[0] ?? '留灯', base: 342 },
      { label: plazaMeta.reactions[1] ?? '胶片控', base: 268 },
      { label: plazaMeta.reactions[2] ?? '现场见', base: 215 },
    ];

    return (
      <div className="space-y-6">
        {(quoteLine || posterStory) && (
          <div className="space-y-3 pt-1">
            {quoteLine && (
              <blockquote className="font-editorial text-[15px] font-medium leading-[1.6] text-foreground border-l border-signal-red/70 pl-3.5">
                {quoteLine}
              </blockquote>
            )}
            {posterStory && (
              <p className="text-[13px] leading-[1.7] text-soft-2">{posterStory}</p>
            )}
          </div>
        )}

        {idolLink && (
          <div className="relative -mx-4 min-h-[208px] overflow-hidden flex items-stretch bg-gradient-to-r from-secondary via-background to-background dark:from-[#080706] dark:via-[#100D0A] dark:to-[#080706]">
            {/* Edgeless left portrait sinking seamlessly into adaptive paper/darkroom background */}
            <div aria-hidden className="absolute inset-y-0 left-0 w-[48%] pointer-events-none">
              <img
                src={idolLink.avatarUrl}
                alt={idolLink.name}
                className="w-full h-full object-cover object-[50%_18%] select-none"
                draggable={false}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 28%, color-mix(in srgb, var(--background) 78%, transparent) 72%, var(--background) 100%)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, var(--background) 0%, transparent 22%, transparent 74%, var(--background) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 ml-[38%] w-[62%] py-6 pr-4 pl-2 flex flex-col justify-center space-y-2.5">
              <div className="space-y-1">
                <p className="font-editorial text-[15px] font-medium leading-[1.6] text-foreground truncate">
                  {idolLink.name}
                </p>
                <p className="font-mono text-[11px] tracking-[0.06em] text-signal-red truncate">
                  {idolLink.role}
                </p>
              </div>
              <p className="text-[13px] leading-[1.7] text-soft-1">
                {idolLink.handwrittenNote}
              </p>
              <p className="font-mono text-[11px] tracking-[0.06em] text-soft-3 truncate">
                {idolLink.sceneTag}
              </p>
            </div>
          </div>
        )}

        {ticketStub && (
          <div
            ref={ticketStubRef}
            className="relative bg-card dark:bg-[#13100C] border border-signal-red/30 overflow-hidden"
          >
            <div className="px-4 pt-3.5 pb-3 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-signal-red">
                <span>{plazaMeta.stubBadge}</span>
                <span>{ticketStub.timeWindow}</span>
              </div>
              <p className="font-editorial text-[15px] font-medium leading-[1.6] text-foreground">
                {ticketStub.eventName}
              </p>
              <p className="text-[13px] leading-[1.7] text-soft-2">{ticketStub.venue}</p>
            </div>

            <div className="relative flex items-center px-3 py-1">
              <span
                aria-hidden
                className="absolute -left-2 w-4 h-4 rounded-full bg-background border-r border-signal-red/30"
              />
              <div className="w-full border-t border-dashed border-signal-red/28" />
              <span
                aria-hidden
                className="absolute -right-2 w-4 h-4 rounded-full bg-background border-l border-signal-red/30"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] tracking-[0.06em] text-soft-3 uppercase">
                  SEAT ARCHIVE
                </p>
                <p
                  className={`font-mono text-[13px] font-semibold tabular-nums ${
                    ticketStub.isJoined ? 'text-signal-red' : 'text-soft-2'
                  }`}
                >
                  {ticketStub.isJoined
                    ? `已检票 · NO. ${ticketStub.joinedSeatNum ?? ticketStub.nextSeatNum}`
                    : `待检票 · NO. ${ticketStub.nextSeatNum}`}
                </p>
              </div>
              {ticketStub.isJoined ? (
                <button
                  onClick={ticketStub.onGoNow}
                  className="px-3 py-1.5 bg-signal-red text-white dark:text-[#080706] font-mono text-[11px] tracking-[0.06em] font-semibold"
                >
                  去 LIVE 查看 →
                </button>
              ) : (
                <span className="font-mono text-[11px] tracking-[0.06em] text-soft-3">
                  {plazaMeta.stubHallLabel}
                </span>
              )}
            </div>
          </div>
        )}

        {secretReel && (
          <div className="bg-card dark:bg-[#0B0A08] border border-foreground/15 p-3.5 space-y-2.5">
            {renderArchiveDividerStrip('top')}

            <div className="flex items-center gap-3">
              <div className="relative w-14 h-20 overflow-hidden bg-black shrink-0 border border-foreground/15">
                <img
                  src={secretReel.imageUrl}
                  alt=""
                  className="w-full h-full object-cover blur-[5px] brightness-75 scale-110"
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] tracking-[0.06em] text-signal-red">
                  {secretReel.timecode}
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                  {plazaMeta.secretReelTag} · {secretReel.timecode}
                </p>
                <p className="font-editorial text-[13px] font-medium leading-[1.7] text-foreground">
                  {secretReel.caption}
                </p>
                {collabSync ? (
                  <div className="space-y-1 pt-1">
                    <div className="h-[1.5px] bg-foreground/12 overflow-hidden">
                      <div
                        className="h-full bg-signal-red"
                        style={{ width: `${collabSync.pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.06em] text-soft-3">
                      <span className="truncate">{collabSync.milestoneReward}</span>
                      <span className="text-signal-red shrink-0">{collabSync.pct}%</span>
                    </div>
                  </div>
                ) : (
                  <p className="font-mono text-[11px] tracking-[0.06em] text-soft-3">
                    {audienceCount.toLocaleString()} 席静候显影
                  </p>
                )}
              </div>
            </div>

            {collabSync?.isJoined && (
              <div className="flex items-center justify-between pt-2 border-t border-foreground/10">
                <span className="text-[13px] text-signal-red inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>此帧已停驻 LIVE</span>
                </span>
                <button
                  onClick={collabSync.onGoNow}
                  className="font-mono text-[11px] tracking-[0.06em] text-foreground hover:text-signal-red"
                >
                  去 LIVE 查看 →
                </button>
              </div>
            )}

            {renderArchiveDividerStrip('bot')}
          </div>
        )}

        <div className="border-t border-foreground/10 pt-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] text-soft-2">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
              <span>
                {audienceCount.toLocaleString()} 位{plazaMeta.audienceNoun}正在候场
              </span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickReactions.map((r) => {
              const active = Boolean(state.plazaReactions[targetId]?.[r.label]);
              const count = r.base + (active ? 1 : 0);
              return (
                <button
                  key={r.label}
                  onClick={() => handleToggleReaction(targetId, r.label, r.base)}
                  className={`px-2.5 py-1 u-badge font-mono text-[11px] tracking-[0.06em] border transition-colors ${
                    active
                      ? 'bg-signal-red/18 border-signal-red/50 text-signal-red font-medium'
                      : 'bg-transparent border-foreground/15 text-soft-3 hover:text-foreground'
                  }`}
                >
                  {r.label} · {count}
                </button>
              );
            })}
          </div>

          {allNotes.length > 0 && (
            <div className="divide-y divide-foreground/8">
              {allNotes.map((item) => (
                <div key={item.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.06em] text-soft-3">
                    <span>
                      {item.seat} · {item.author}
                    </span>
                    <span>{item.timeAgo}</span>
                  </div>
                  <p className="text-[13px] leading-[1.7] text-foreground/85">{item.note}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmitFanNote(targetId);
              }}
              placeholder={plazaMeta.notePlaceholder}
              className="flex-1 min-w-0 px-0 py-2 bg-transparent border-b border-foreground/20 text-[13px] text-foreground placeholder:text-soft-3 focus:outline-none focus:border-signal-red"
            />
            <button
              onClick={() => handleSubmitFanNote(targetId)}
              className="shrink-0 px-3 py-1.5 u-btn-ghost text-[13px] font-medium text-signal-red"
            >
              寄出
            </button>
          </div>
        </div>
      </div>
    );
  };

  const useAsymmetricSpread = filteredCollabs.length >= 3;
  const asymmetricLeft = filteredCollabs[0];
  const asymmetricRight = filteredCollabs.slice(1, 3);
  const restCollabs = useAsymmetricSpread ? filteredCollabs.slice(3) : filteredCollabs;

  const isFullBleedHero =
    activeUniverse === 'cinema' ||
    activeUniverse === 'music' ||
    activeUniverse === 'sport' ||
    activeUniverse === 'gaming';
  const mastheadScrolled = scrollY > 18;
  const mastheadOverDarkHero = isFullBleedHero && scrollY < 380;

  return (
    <div ref={plazaRootRef} className="relative pb-28">
      <StarPlazaBackdrop
        universe={activeUniverse}
        activeStage={filteredStages[activeStageIdx] ?? filteredStages[0]}
      />

      <UniverseMasthead
        universe={activeUniverse}
        currentDisplay={currentDisplay}
        isLive={Boolean(state.activeScreening)}
        unseenCount={unseenCount}
        scrolled={mastheadScrolled}
        overDarkHero={mastheadOverDarkHero}
        fullBleedTop={isFullBleedHero}
        onOpenNowSheet={onOpenNowSheet}
        onOpenUniverseSwitcher={onOpenUniverseSwitcher}
      />

      <div className={`relative z-[1] ${isFullBleedHero ? '-mt-[58px]' : ''}`}>
        <UniverseBigStage
          universe={activeUniverse}
          stages={filteredStages}
          activeIdx={activeStageIdx}
          scrollerRef={stageScrollerRef}
          onScroll={handleStageScroll}
          onJump={handleJumpStage}
          onOpenStage={handleOpenStage}
          onPreviewDevelop={handlePreviewDevelop}
        />

        <div className="px-4 pt-8 space-y-10">
        {/* SECTION 01: OFFICIAL SPONSORED LOCK-SCREEN CAMPAIGNS (官方限时同屏企划) */}
        {officialCampaigns.length > 0 && (
          <section className="space-y-4">
            <UniverseSectionHeader
              universe={activeUniverse}
              indexLabel="01"
              kicker="OFFICIAL SYNC CAMPAIGNS"
              title={plazaMeta.sec01Title}
              rightMeta={`${officialCampaigns.filter((g) => g.screeningStatus === 'live').length} LIVE`}
            />

            {(() => {
              const openCampaign = (grp: (typeof officialCampaigns)[number]) => {
                setCampaignNoteDraft('');
                setConfirmLeaveCampaignId(null);
                setSelectedCampaign(grp);
              };

              const getCampaignMeta = (grp: (typeof officialCampaigns)[number]) => {
                const isLive = grp.screeningStatus === 'live';
                const isLockedThis = state.activeScreening?.id === grp.id;
                const isCompleted =
                  grp.screeningStatus === 'ended' ||
                  state.completedScreeningIds.includes(grp.id);
                const isRsvp = state.rsvpCampaignIds.includes(grp.id);
                const rewardPoints = grp.rewardPoints ?? (grp.durationHours ?? 2) * 40;
                const dur = grp.durationHours ?? 2;
                const statusTag = isLockedThis
                  ? '进行中'
                  : isCompleted
                    ? '已完成'
                    : isRsvp && !isLive
                      ? '已预约'
                      : null;
                return { isLive, isLockedThis, isCompleted, isRsvp, rewardPoints, dur, statusTag };
              };

              if (activeUniverse === 'public') {
                return (
                  <div className="divide-y divide-foreground/15 border-y border-foreground/25 bg-background/58 backdrop-blur-sm px-2.5 -mx-2.5">
                    {officialCampaigns.map((grp) => {
                      const { isLive, isLockedThis, isCompleted, rewardPoints, dur, statusTag } =
                        getCampaignMeta(grp);
                      const actionLabel = statusTag ?? (isLive ? '入席' : '预约');
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => openCampaign(grp)}
                          className="w-full py-3 flex items-center gap-3 text-left group active:opacity-80 transition-opacity"
                        >
                          <div className="w-[52px] h-[72px] shrink-0 overflow-hidden border border-foreground/18 bg-[#0D1219]">
                            <img
                              src={grp.coverUrl}
                              alt={grp.name}
                              className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.1em] uppercase">
                              {isLive ? (
                                <span className="inline-flex items-center gap-1 text-signal-red font-semibold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                                  ON AIR · 锁屏 {dur}h
                                </span>
                              ) : (
                                <span className="text-soft-3 truncate">
                                  {grp.screeningTimeLabel ?? grp.badgeText}
                                </span>
                              )}
                            </div>
                            <h3 className="font-editorial text-[14.5px] font-bold leading-snug text-foreground line-clamp-1">
                              {grp.name}
                            </h3>
                            <p className="font-mono text-[10px] text-soft-3 truncate">
                              {grp.venueLabel ?? grp.organizerName ?? plazaMeta.sec01OrganizerFallback} · +{rewardPoints} 星点
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-1 border font-mono text-[10px] tracking-[0.08em] ${
                              isLockedThis || isCompleted
                                ? `bg-signal-red border-signal-red ${accentSolidText} font-semibold`
                                : 'border-foreground/22 text-foreground'
                            }`}
                          >
                            {actionLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              }

              if (activeUniverse === 'sport') {
                return (
                  <div className="space-y-2.5">
                    {officialCampaigns.map((grp, idx) => {
                      const { isLive, isLockedThis, isCompleted, rewardPoints, dur, statusTag } =
                        getCampaignMeta(grp);
                      const actionLabel = statusTag ?? (isLive ? '入场 →' : '预约');
                      const numStr = String(idx + 1).padStart(2, '0');
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => openCampaign(grp)}
                          className={`relative overflow-hidden w-full flex items-stretch gap-3 p-2.5 bg-card/85 backdrop-blur-md border shadow-[0_10px_26px_-14px_rgba(255,36,50,0.35)] text-left group active:scale-[0.99] transition-transform ${
                            isLive ? 'border-signal-red/40' : 'border-foreground/12'
                          }`}
                        >
                          <span
                            aria-hidden
                            className="pointer-events-none absolute -top-1 right-2 font-editorial italic font-black text-[36px] leading-none text-foreground/[0.06] select-none"
                          >
                            {numStr}
                          </span>
                          <div className="w-[56px] h-[76px] shrink-0 overflow-hidden bg-[#070A10]">
                            <img
                              src={grp.coverUrl}
                              alt={grp.name}
                              className="w-full h-full object-cover object-[50%_18%] contrast-[1.06] saturate-[1.1] group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 relative z-10">
                            <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.08em]">
                              {isLive ? (
                                <>
                                  <span className="inline-flex items-center gap-1 -skew-x-12 bg-signal-red text-white px-1.5 py-[1px] font-black">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                    LIVE
                                  </span>
                                  <span className="text-signal-red font-bold truncate">
                                    {plazaMeta.sec01LiveVerb} · 锁屏 {dur}h
                                  </span>
                                </>
                              ) : (
                                <span className="text-soft-3 truncate">
                                  {grp.badgeText} · 锁屏 {dur}h
                                </span>
                              )}
                            </div>
                            <h3 className="font-editorial italic text-[15px] font-bold leading-snug tracking-tight text-foreground truncate">
                              {grp.name}
                            </h3>
                            <p className="font-mono text-[10px] text-soft-3 truncate">
                              {grp.venueLabel ?? grp.organizerName ?? plazaMeta.sec01OrganizerFallback} · +{rewardPoints} 星点
                            </p>
                          </div>
                          <div className="shrink-0 flex items-center relative z-10">
                            <span
                              className={`px-2.5 py-1.5 -skew-x-6 font-mono text-[10px] font-bold tracking-[0.1em] ${
                                isLockedThis || isCompleted || isLive
                                  ? 'bg-signal-red text-white shadow-[0_4px_14px_-4px_rgba(255,36,50,0.6)]'
                                  : 'border border-foreground/25 text-foreground'
                              }`}
                            >
                              {actionLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              }

              if (activeUniverse === 'fashion') {
                return (
                  <div className="divide-y divide-foreground/10 border-t border-foreground/12 bg-background/52 backdrop-blur-sm px-2 -mx-2">
                    {officialCampaigns.map((grp) => {
                      const { isLive, isLockedThis, isCompleted, isRsvp, rewardPoints, statusTag } =
                        getCampaignMeta(grp);
                      const actionLabel = statusTag ?? (isLive ? '入席' : 'RSVP');
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => openCampaign(grp)}
                          className="w-full py-3.5 flex items-center gap-3.5 text-left group active:opacity-80 transition-opacity"
                        >
                          <div className="w-[48px] h-[66px] shrink-0 overflow-hidden bg-card border border-foreground/10">
                            <img
                              src={grp.coverUrl}
                              alt={grp.name}
                              className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.03] transition-transform duration-700"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="font-editorial italic text-[11px] text-soft-3 truncate">
                              {grp.screeningTimeLabel ?? grp.badgeText}
                              {grp.venueLabel ? ` · ${grp.venueLabel}` : ''}
                            </p>
                            <h3 className="font-editorial text-[15px] font-medium leading-snug text-foreground truncate">
                              {grp.name}
                            </h3>
                            <p className="font-mono text-[9.5px] tracking-[0.08em] text-soft-3">
                              完场 +{rewardPoints} 星点
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-3 py-1 border font-mono text-[9.5px] tracking-[0.14em] uppercase ${
                              isLockedThis || isCompleted
                                ? `bg-signal-red border-signal-red ${accentSolidText}`
                                : isRsvp
                                  ? 'border-foreground text-foreground font-semibold'
                                  : 'border-foreground/20 text-foreground/80'
                            }`}
                          >
                            {actionLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              }

              if (activeUniverse === 'gaming') {
                return (
                  <div className="space-y-2.5">
                    {officialCampaigns.map((grp) => {
                      const { isLive, isLockedThis, isCompleted, rewardPoints, dur, statusTag } =
                        getCampaignMeta(grp);
                      const actionLabel = statusTag ?? (isLive ? '进入战局' : '预约');
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => openCampaign(grp)}
                          className="w-full flex items-center gap-3 p-2.5 bg-card/82 backdrop-blur-md border border-signal-red/22 rounded-[8px] text-left group active:scale-[0.99] transition-transform"
                        >
                          <div className="w-[62px] h-[84px] shrink-0 rounded-[4px] overflow-hidden bg-[#090B0E]">
                            <img
                              src={grp.coverUrl}
                              alt={grp.name}
                              className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.1em]">
                              {isLive ? (
                                <span className="inline-flex items-center gap-1.5 text-signal-red font-semibold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                                  LOBBY LIVE · {dur}h
                                </span>
                              ) : (
                                <span className="text-soft-3 truncate">{grp.badgeText}</span>
                              )}
                            </div>
                            <h3 className="font-editorial text-[14.5px] font-bold leading-snug text-foreground truncate">
                              {grp.name}
                            </h3>
                            <p className="font-mono text-[10px] text-soft-3 truncate">
                              <span className="text-signal-red font-semibold">+{rewardPoints} 星点</span> · {grp.memberCount} 玩家
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-1.5 rounded-[5px] font-mono text-[10px] font-semibold tracking-[0.06em] ${
                              isLockedThis || isCompleted || isLive
                                ? `bg-signal-red ${accentSolidText}`
                                : 'bg-foreground/10 border border-signal-red/25 text-foreground'
                            }`}
                          >
                            {actionLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              }

              if (activeUniverse === 'anime') {
                return (
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {officialCampaigns.map((grp) => {
                      const { isLive, isLockedThis, isCompleted, isRsvp, rewardPoints, dur, statusTag } =
                        getCampaignMeta(grp);
                      const rightPill = statusTag ?? (isLive ? '入场中' : '观影券');
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => openCampaign(grp)}
                          className="relative w-[278px] shrink-0 flex bg-card/82 backdrop-blur-md border border-foreground/18 rounded-[8px] overflow-hidden text-left group active:scale-[0.985] transition-transform"
                        >
                          <div className="w-[84px] h-[116px] shrink-0 bg-[#101118] overflow-hidden">
                            <img
                              src={grp.coverUrl}
                              alt={grp.name}
                              className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          </div>
                          <div className="relative w-0 border-r border-dashed border-foreground/25 shrink-0">
                            <span
                              aria-hidden
                              className="absolute -top-1.5 -left-[5px] w-2.5 h-2.5 rounded-full bg-background border border-foreground/18"
                            />
                            <span
                              aria-hidden
                              className="absolute -bottom-1.5 -left-[5px] w-2.5 h-2.5 rounded-full bg-background border border-foreground/18"
                            />
                          </div>
                          <div className="flex-1 min-w-0 p-2.5 flex flex-col justify-between">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.08em] text-signal-red font-semibold truncate">
                                {isLive && <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse shrink-0" />}
                                {isLive ? `${plazaMeta.sec01LiveVerb} · ${dur}h` : grp.badgeText}
                              </span>
                              <span
                                className={`shrink-0 px-1.5 py-0.5 rounded-full font-mono text-[8.5px] font-semibold ${
                                  isLockedThis || isCompleted
                                    ? `bg-signal-red ${accentSolidText}`
                                    : isRsvp
                                      ? 'bg-foreground text-background'
                                      : 'bg-signal-red/12 text-signal-red'
                                }`}
                              >
                                {rightPill}
                              </span>
                            </div>
                            <h3 className="font-editorial text-[13.5px] font-bold leading-snug text-foreground line-clamp-2">
                              {grp.name}
                            </h3>
                            <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] text-soft-3">
                              <span className="text-signal-red font-semibold">+{rewardPoints} 星点</span>
                              <span className="truncate">
                                {grp.screeningTimeLabel ?? plazaMeta.sec01UpcomingCta}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              }

              // cinema & music benchmark layout
              return (
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {officialCampaigns.map((grp) => {
                    const { isLive, isLockedThis, isCompleted, isRsvp, rewardPoints, dur } =
                      getCampaignMeta(grp);

                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => openCampaign(grp)}
                        className="w-[244px] shrink-0 u-surface bg-card/85 overflow-hidden text-left group active:scale-[0.985] transition-transform"
                      >
                        <div className="relative h-[142px] overflow-hidden bg-black">
                          <img
                            src={grp.coverUrl}
                            alt={grp.name}
                            className="w-full h-full object-cover object-[50%_22%] group-hover:scale-[1.03] transition-transform duration-500"
                          />
                          <div
                            aria-hidden
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(8,7,6,0.45) 0%, transparent 42%, rgba(8,7,6,0.92) 100%)',
                            }}
                          />
                          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
                            {isLive ? (
                              <span className="px-2 py-0.5 u-badge bg-black/70 backdrop-blur-sm font-mono text-[9.5px] text-[#F5F5F3] inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                                <span>
                                  {plazaMeta.sec01LiveVerb} · 锁屏 {dur}h
                                </span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 u-badge bg-black/65 backdrop-blur-sm font-mono text-[9.5px] text-white/90">
                                {grp.badgeText}
                              </span>
                            )}
                            {isLockedThis ? (
                              <span className={`px-2 py-0.5 u-badge bg-signal-red ${accentSolidText} font-mono text-[9.5px] font-semibold inline-flex items-center gap-1`}>
                                <Lock className="w-2.5 h-2.5" />
                                <span>进行中</span>
                              </span>
                            ) : isCompleted ? (
                              <span
                                className={`px-2 py-0.5 u-badge font-mono text-[9.5px] font-semibold bg-signal-red ${accentSolidText}`}
                              >
                                已完成
                              </span>
                            ) : isRsvp && !isLive ? (
                              <span className="px-2 py-0.5 u-badge bg-white/90 text-[#080706] font-mono text-[9.5px] font-semibold">
                                已预约
                              </span>
                            ) : null}
                          </div>
                          <div className="absolute inset-x-3 bottom-2.5 text-[#F5F5F3]">
                            <p className="font-mono text-[9.5px] truncate text-signal-red">
                              {grp.organizerName ?? plazaMeta.sec01OrganizerFallback}
                            </p>
                            <h3 className="font-editorial text-[14px] font-bold leading-snug truncate mt-0.5">
                              {grp.name}
                            </h3>
                          </div>
                        </div>

                        <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono text-signal-red font-semibold inline-flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>完场 +{rewardPoints} 星点</span>
                          </span>
                          <span className="text-soft-3 font-mono text-[10px] truncate">
                            {isLive ? '绑定背屏可领' : plazaMeta.sec01UpcomingCta}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })()}
          </section>
        )}

        {/* SECTION 2: BROKEN-GRID LOOKBOOK SPREADS (联名与企划) */}
        <section className="space-y-5">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="02"
            kicker={plazaMeta.sec02Kicker}
            title={plazaMeta.sec02Title}
            rightMeta={`${filteredCollabs.length} ${plazaMeta.sec02MetaUnit}`}
          />

          {(() => {
            const openCollab = (collab: (typeof filteredCollabs)[number]) => {
              setSelectedCollab(collab);
              setSelectedFrameIdx(0);
              setJustJoinedCollabId(null);
            };

            const getCollabStats = (collab: (typeof filteredCollabs)[number]) => {
              const lights = collab.currentLights + (state.collabBonusLights[collab.id] ?? 0);
              const pct = Math.min(100, Math.round((lights / collab.goalLights) * 100));
              const joined = state.joinedCollabIds.includes(collab.id);
              return { lights, pct, joined };
            };

            if (activeUniverse === 'public') {
              return (
                <div className="grid grid-cols-2 gap-3.5">
                  {filteredCollabs.map((collab, idx) => {
                    const { pct, joined } = getCollabStats(collab);
                    const issueNum = String(idx + 1).padStart(2, '0');
                    return (
                      <button
                        key={collab.id}
                        type="button"
                        onClick={() => openCollab(collab)}
                        className="text-left group space-y-2"
                      >
                        <div className="relative aspect-[5/7] w-full overflow-hidden border border-foreground/20 bg-[#0D1219]">
                          <EditorialCardView
                            spec={collab.frames[0]}
                            className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                          />
                          {joined && (
                            <span className={`absolute top-2 right-2 w-4 h-4 u-badge bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="border-t-2 border-foreground/75 pt-2 space-y-1">
                          <p className="font-mono text-[9px] tracking-[0.14em] text-signal-red uppercase truncate">
                            ISSUE {issueNum} · {collab.partnerLabel.split('·')[0]}
                          </p>
                          <h3 className="font-editorial text-[14px] font-bold leading-snug text-foreground truncate">
                            {collab.title}
                          </h3>
                          <p className="text-[11px] text-soft-3 line-clamp-2 leading-relaxed">
                            {collab.quoteLine ?? collab.story}
                          </p>
                          <div className="h-[1.5px] bg-border overflow-hidden pt-0.5">
                            <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'sport') {
              return (
                <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1">
                  {filteredCollabs.map((collab, idx) => {
                    const { lights, pct, joined } = getCollabStats(collab);
                    return (
                      <button
                        key={collab.id}
                        type="button"
                        onClick={() => openCollab(collab)}
                        className="w-[252px] shrink-0 bg-card/85 backdrop-blur-md border border-foreground/15 overflow-hidden text-left group active:scale-[0.985] transition-transform shadow-[0_12px_28px_-16px_rgba(255,36,50,0.28)]"
                      >
                        <div className="h-1.5 bg-gradient-to-r from-signal-red via-[#FF6B35] to-signal-red" />
                        <div className="relative aspect-[5/7] w-full overflow-hidden bg-[#070A10]">
                          <EditorialCardView
                            spec={collab.frames[0]}
                            className="w-full h-full contrast-[1.05] saturate-[1.1] group-hover:scale-[1.03] transition-transform duration-500"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 -skew-x-12 bg-[#070A10]/85 backdrop-blur-sm border border-signal-red/40 font-editorial italic font-black text-[11px] tracking-[0.12em] text-[#F8FAFC]">
                            #0{idx + 1}
                          </span>
                          {joined && (
                            <span className={`absolute top-2.5 right-2.5 w-5 h-5 bg-signal-red ${accentSolidText} flex items-center justify-center shadow-[0_0_10px_rgba(255,36,50,0.6)]`}>
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <div className="p-3 space-y-1.5">
                          <p className="font-mono text-[9.5px] tracking-[0.14em] text-signal-red uppercase truncate">
                            {collab.partnerLabel}
                          </p>
                          <h3 className="font-editorial italic text-[15.5px] font-bold leading-snug tracking-tight text-foreground truncate">
                            {collab.title}
                          </h3>
                          <div className="pt-1 space-y-1">
                            <div className="h-[3px] bg-foreground/10 overflow-hidden">
                              <div
                                className="h-full bg-signal-red shadow-[0_0_10px_rgba(255,36,50,0.55)]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between font-mono text-[9.5px] text-soft-3 tabular-nums">
                              <span>{lights.toLocaleString()} / {collab.goalLights.toLocaleString()}</span>
                              <span className="text-signal-red font-bold">{pct}%</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'fashion') {
              return (
                <div className="space-y-9">
                  {filteredCollabs.map((collab, idx) => {
                    const { joined } = getCollabStats(collab);
                    const plateNum = String(idx + 1).padStart(2, '0');
                    return (
                      <button
                        key={collab.id}
                        type="button"
                        onClick={() => openCollab(collab)}
                        className="w-full text-left group space-y-3"
                      >
                        <div className="relative aspect-[5/7] w-full overflow-hidden border border-foreground/10 bg-card shadow-[0_14px_34px_-18px_rgba(11,11,11,0.18)]">
                          <EditorialCardView
                            spec={collab.frames[0]}
                            className="w-full h-full group-hover:scale-[1.015] transition-transform duration-700"
                          />
                          {joined && (
                            <span className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 px-0.5">
                          <p className="font-editorial italic text-[11.5px] tracking-[0.06em] text-soft-3 truncate">
                            N° {plateNum} · {collab.partnerLabel}
                          </p>
                          <h3 className="font-editorial text-[17px] font-semibold leading-snug text-foreground truncate">
                            {collab.title}
                          </h3>
                          <p className="text-xs text-soft-3 line-clamp-2 leading-relaxed">
                            {collab.story}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'gaming') {
              const featured = filteredCollabs[0];
              const boxArts = filteredCollabs.slice(1);
              return (
                <div className="space-y-3.5">
                  {featured && (() => {
                    const { pct, joined } = getCollabStats(featured);
                    return (
                      <button
                        type="button"
                        onClick={() => openCollab(featured)}
                        className="relative aspect-[16/10] w-full rounded-[8px] overflow-hidden border border-signal-red/25 bg-[#090B0E] text-left group block"
                      >
                        <img
                          src={featured.frames[0]?.imageUrl}
                          alt={featured.title}
                          className="w-full h-full object-cover object-[50%_24%] group-hover:scale-[1.02] transition-transform duration-500"
                        />
                        <div
                          aria-hidden
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(9,11,14,0.22) 0%, rgba(9,11,14,0.45) 45%, rgba(9,11,14,0.92) 100%)',
                          }}
                        />
                        {joined && (
                          <span className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-[4px] bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        <div className="absolute inset-x-3.5 bottom-3 space-y-1.5 text-[#EEF2F6]">
                          <p className="font-mono text-[9.5px] tracking-[0.16em] text-signal-red uppercase truncate">
                            FEATURED CHAPTER · {featured.partnerLabel}
                          </p>
                          <h3 className="font-editorial text-[18px] font-bold leading-tight truncate">
                            {featured.title}
                          </h3>
                          <p className="text-[11px] text-[#EEF2F6]/75 line-clamp-1">
                            {featured.story}
                          </p>
                          <div className="h-[2px] bg-white/15 overflow-hidden pt-0.5">
                            <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </button>
                    );
                  })()}

                  {boxArts.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {boxArts.map((collab, idx) => {
                        const { pct, joined } = getCollabStats(collab);
                        const chapNum = String(idx + 2).padStart(2, '0');
                        return (
                          <button
                            key={collab.id}
                            type="button"
                            onClick={() => openCollab(collab)}
                            className="bg-card/82 backdrop-blur-md border border-signal-red/18 rounded-[6px] overflow-hidden text-left group"
                          >
                            <div className="relative aspect-[5/7] w-full overflow-hidden bg-[#090B0E]">
                              <EditorialCardView
                                spec={collab.frames[0]}
                                className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                              />
                              {joined && (
                                <span className={`absolute top-2 right-2 w-4 h-4 rounded-[4px] bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                              )}
                            </div>
                            <div className="p-2.5 space-y-1">
                              <p className="font-mono text-[9px] tracking-[0.12em] text-signal-red truncate">
                                CH.{chapNum} · {collab.partnerLabel.split('·')[0]}
                              </p>
                              <h3 className="font-editorial text-[13.5px] font-semibold leading-snug text-foreground truncate">
                                {collab.title}
                              </h3>
                              <div className="h-[2px] bg-foreground/10 overflow-hidden pt-0.5">
                                <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            if (activeUniverse === 'anime') {
              const first = filteredCollabs[0];
              const sidePair = filteredCollabs.slice(1, 3);
              const splashItems = filteredCollabs.slice(3);
              const actTags = ['第一幕', '第二幕', '第三幕', '第四幕', '第五幕'];
              return (
                <div className="border-[1.5px] border-foreground/80 dark:border-foreground/35 bg-card/84 backdrop-blur-md p-1.5 space-y-2">
                  {first && (
                    <div className="grid grid-cols-12 gap-2 items-stretch">
                      <button
                        type="button"
                        onClick={() => openCollab(first)}
                        className={`${
                          sidePair.length > 0 ? 'col-span-7' : 'col-span-12'
                        } text-left group flex flex-col border border-foreground/45 dark:border-foreground/25 overflow-hidden bg-background`}
                      >
                        <div className="relative aspect-[5/7] w-full overflow-hidden">
                          <EditorialCardView
                            spec={first.frames[0]}
                            className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                          />
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-foreground text-background font-mono text-[9px] font-bold tracking-widest">
                            {actTags[0]}
                          </span>
                          {state.joinedCollabIds.includes(first.id) && (
                            <span className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-2 border-t border-foreground/25 space-y-0.5">
                          <p className="font-mono text-[8.5px] tracking-[0.12em] text-signal-red truncate">
                            {first.partnerLabel.split('·')[0]}
                          </p>
                          <h3 className="font-editorial text-[13.5px] font-bold leading-snug text-foreground truncate">
                            {first.title}
                          </h3>
                        </div>
                      </button>

                      {sidePair.length > 0 && (
                        <div className="col-span-5 flex flex-col gap-2">
                          {sidePair.map((collab, sIdx) => (
                            <button
                              key={collab.id}
                              type="button"
                              onClick={() => openCollab(collab)}
                              className="flex-1 flex flex-col text-left group border border-foreground/45 dark:border-foreground/25 overflow-hidden bg-background"
                            >
                              <div className="relative flex-1 min-h-[118px] w-full overflow-hidden">
                                <EditorialCardView
                                  spec={collab.frames[0]}
                                  className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                                />
                                <span className="absolute top-1 left-1 px-1.5 py-[1px] bg-foreground text-background font-mono text-[8.5px] font-bold tracking-wider">
                                  {actTags[sIdx + 1]}
                                </span>
                              </div>
                              <div className="px-2 py-1.5 border-t border-foreground/25">
                                <h4 className="font-editorial text-[11.5px] font-semibold leading-tight text-foreground truncate">
                                  {collab.title}
                                </h4>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {splashItems.map((collab, spIdx) => {
                    const { pct } = getCollabStats(collab);
                    const tag = actTags[spIdx + 3] ?? `第${spIdx + 4}幕`;
                    return (
                      <button
                        key={collab.id}
                        type="button"
                        onClick={() => openCollab(collab)}
                        className="w-full text-left group border border-foreground/45 dark:border-foreground/25 overflow-hidden bg-background block"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#101118]">
                          <img
                            src={collab.frames[0]?.imageUrl}
                            alt={collab.title}
                            className="w-full h-full object-cover object-[50%_22%] group-hover:scale-[1.02] transition-transform duration-500"
                          />
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-foreground text-background font-mono text-[9px] font-bold tracking-widest">
                            {tag}
                          </span>
                        </div>
                        <div className="px-2.5 py-2 border-t border-foreground/25 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-editorial text-[13.5px] font-bold text-foreground truncate">
                              {collab.title}
                            </h3>
                            <span className="font-mono text-[9px] text-signal-red shrink-0">
                              {collab.partnerLabel.split('·')[0]}
                            </span>
                          </div>
                          <div className="h-[1.5px] bg-foreground/10 overflow-hidden">
                            <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            // cinema & music benchmark layout
            return (
              <>
                {useAsymmetricSpread && asymmetricLeft && (
                  <div className="grid grid-cols-12 gap-3 items-start">
                    <button
                      onClick={() => openCollab(asymmetricLeft)}
                      className="col-span-8 text-left group space-y-2.5"
                    >
                      <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                        <EditorialCardView
                          spec={asymmetricLeft.frames[0]}
                          className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                        />
                        {state.joinedCollabIds.includes(asymmetricLeft.id) && (
                          <span className={`absolute top-2 right-2 w-5 h-5 u-badge bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="editorial-kicker text-signal-red truncate">
                          {plazaMeta.itemPrefix} 01 · {asymmetricLeft.partnerLabel}
                        </p>
                        <h3 className="font-editorial text-[16px] font-bold leading-snug truncate">
                          {asymmetricLeft.title}
                        </h3>
                        <p className="text-xs text-soft-3 line-clamp-2">{asymmetricLeft.story}</p>
                      </div>
                    </button>

                    <div className="col-span-4 space-y-3">
                      {asymmetricRight.map((collab, idx) => (
                        <button
                          key={collab.id}
                          onClick={() => openCollab(collab)}
                          className="w-full text-left group space-y-1.5"
                        >
                          <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                            <EditorialCardView
                              spec={collab.frames[0]}
                              className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          </div>
                          <p className="editorial-kicker text-soft-3">
                            {plazaMeta.itemPrefix} 0{idx + 2}
                          </p>
                          <h4 className="font-editorial text-xs font-semibold leading-tight truncate">
                            {collab.title}
                          </h4>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {restCollabs.length > 0 && (
                  <div className="grid grid-cols-2 gap-3.5 pt-2">
                    {restCollabs.map((collab, idx) => {
                      const { pct, joined } = getCollabStats(collab);
                      const lookNum = (useAsymmetricSpread ? idx + 4 : idx + 1)
                        .toString()
                        .padStart(2, '0');

                      return (
                        <button
                          key={collab.id}
                          onClick={() => openCollab(collab)}
                          className="text-left group space-y-2"
                        >
                          <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                            <EditorialCardView
                              spec={collab.frames[0]}
                              className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                            />
                            {joined && (
                              <span className={`absolute top-2 right-2 w-4 h-4 u-badge bg-signal-red ${accentSolidText} flex items-center justify-center`}>
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="editorial-kicker text-soft-3 truncate">
                              {plazaMeta.itemPrefix} {lookNum} · {collab.partnerLabel.split('·')[0]}
                            </p>
                            <h3 className="font-editorial text-sm font-semibold leading-snug truncate">
                              {collab.title}
                            </h3>
                            <div className="h-[1px] bg-border overflow-hidden pt-0.5">
                              <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </section>

        {/* SECTION 3: 官方星馆 — Archival Fanned Print Decks */}
        <section className="space-y-4">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="03"
            kicker={plazaMeta.sec03Kicker}
            title={plazaMeta.sec03Title}
            rightMeta={plazaMeta.sec03RightMeta}
          />

          {(() => {
            const openChannel = (ch: (typeof filteredChannels)[number]) => {
              setSelectedChannel(ch);
              setChannelFilter('all');
              setChannelScrolled(false);
            };

            if (activeUniverse === 'fashion') {
              return (
                <div className="grid grid-cols-3 gap-3">
                  {filteredChannels.map((ch) => {
                    const subbed = state.subscribedChannelIds.includes(ch.id);
                    const frontSpec = ch.latestPosts[0];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannel(ch)}
                        className="text-left group space-y-2 active:scale-[0.98] transition-transform"
                      >
                        <div className="relative aspect-[5/7] w-full overflow-hidden border border-foreground/10 bg-card shadow-sm">
                          {frontSpec && (
                            <EditorialCardView
                              spec={frontSpec}
                              className="w-full h-full group-hover:scale-[1.02] transition-transform duration-700"
                            />
                          )}
                          {subbed && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-signal-red" />
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-editorial text-[11.5px] font-medium text-foreground truncate">
                            {ch.name}
                          </p>
                          <p className="font-mono text-[8.5px] text-soft-3 truncate">
                            {ch.handle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'public') {
              return (
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredChannels.map((ch) => {
                    const subbed = state.subscribedChannelIds.includes(ch.id);
                    const frontSpec = ch.latestPosts[0];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannel(ch)}
                        className="bg-card/80 backdrop-blur-sm border border-foreground/18 overflow-hidden text-left group active:scale-[0.98] transition-transform"
                      >
                        <div className="px-1.5 py-0.5 bg-foreground/5 border-b border-foreground/15 flex items-center justify-between">
                          <span className="font-mono text-[7.5px] tracking-[0.14em] text-signal-red font-semibold">
                            PRESS FILE
                          </span>
                          {subbed && <span className="w-1.5 h-1.5 rounded-full bg-signal-red" />}
                        </div>
                        <div className="relative aspect-[5/6] w-full overflow-hidden bg-[#0D1219]">
                          {frontSpec && (
                            <EditorialCardView
                              spec={frontSpec}
                              className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          )}
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          <p className="font-editorial text-[11px] font-bold text-foreground truncate">
                            {ch.name}
                          </p>
                          <p className="font-mono text-[8.5px] text-soft-3 truncate">
                            {ch.subscriberCount.toLocaleString()}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'sport') {
              return (
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredChannels.map((ch) => {
                    const subbed = state.subscribedChannelIds.includes(ch.id);
                    const frontSpec = ch.latestPosts[0];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannel(ch)}
                        className="bg-card/85 backdrop-blur-sm border border-foreground/15 overflow-hidden text-left group active:scale-[0.98] transition-transform"
                      >
                        <div className="h-[3px] bg-gradient-to-r from-signal-red to-[#FF6B35]" />
                        <div className="relative aspect-[5/7] w-full overflow-hidden bg-[#070A10]">
                          {frontSpec && (
                            <EditorialCardView
                              spec={frontSpec}
                              className="w-full h-full contrast-[1.06] saturate-[1.1] group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          )}
                          <div
                            aria-hidden
                            className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(180deg, transparent 0%, rgba(7,10,16,0.92) 100%)',
                            }}
                          />
                          {subbed && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-[1px] bg-signal-red text-white font-mono text-[7.5px] font-bold">
                              已关注
                            </span>
                          )}
                          <div className="absolute inset-x-1.5 bottom-1.5 text-[#F8FAFC]">
                            <p className="font-editorial italic text-[11.5px] font-bold leading-tight truncate">
                              {ch.name}
                            </p>
                            <p className="inline-flex items-center gap-1 font-mono text-[8px] text-white/75 truncate mt-0.5 max-w-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse shrink-0" />
                              <span className="truncate">{ch.subscriberCount.toLocaleString()} 主场</span>
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'gaming') {
              return (
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredChannels.map((ch) => {
                    const subbed = state.subscribedChannelIds.includes(ch.id);
                    const frontSpec = ch.latestPosts[0];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannel(ch)}
                        className="relative aspect-[5/7] w-full rounded-[5px] overflow-hidden border border-signal-red/25 border-l-[3px] border-l-signal-red/75 bg-[#090B0E] text-left group active:scale-[0.98] transition-transform"
                      >
                        {frontSpec && (
                          <EditorialCardView
                            spec={frontSpec}
                            className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        )}
                        <div
                          aria-hidden
                          className="absolute inset-x-0 bottom-0 h-3/5 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 0%, rgba(9,11,14,0.72) 50%, rgba(9,11,14,0.95) 100%)',
                          }}
                        />
                        {subbed && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-[3px] bg-signal-red text-[#090B0E] font-mono text-[8px] font-bold">
                            已关注
                          </span>
                        )}
                        <div className="absolute inset-x-2 bottom-2 text-[#EEF2F6]">
                          <p className="font-editorial text-[11.5px] font-bold truncate">
                            {ch.name}
                          </p>
                          <p className="font-mono text-[8px] text-signal-red/90 truncate mt-0.5">
                            {ch.handle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            if (activeUniverse === 'anime') {
              return (
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredChannels.map((ch) => {
                    const subbed = state.subscribedChannelIds.includes(ch.id);
                    const frontSpec = ch.latestPosts[0];
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openChannel(ch)}
                        className="bg-card/80 backdrop-blur-sm border border-foreground/15 rounded-[6px] overflow-hidden text-left group active:scale-[0.98] transition-transform"
                      >
                        <div className="h-1 bg-signal-red" />
                        <div className="relative aspect-[5/6] w-full overflow-hidden bg-[#101118]">
                          {frontSpec && (
                            <EditorialCardView
                              spec={frontSpec}
                              className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          )}
                          {subbed && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-signal-red text-white font-mono text-[7.5px]">
                              已关注
                            </span>
                          )}
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          <p className="font-editorial text-[11px] font-bold text-foreground truncate">
                            {ch.name}
                          </p>
                          <p className="font-mono text-[8px] text-soft-3 truncate">
                            {ch.handle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            }

            // cinema & music benchmark fanned print decks
            return (
              <div className={filteredChannels.length <= 2 ? 'grid grid-cols-2 gap-3.5' : 'grid grid-cols-3 gap-2'}>
                {filteredChannels.map((ch) => {
                  const subbed = state.subscribedChannelIds.includes(ch.id);
                  const frontSpec = ch.latestPosts[0];
                  const fan = isCinema
                    ? [
                        { rotate: -1.1, x: -2.5, y: 2 },
                        { rotate: 1.1, x: 2.5, y: 2 },
                      ]
                    : [
                        { rotate: -1.8, x: -3.5, y: 2.5 },
                        { rotate: 1.8, x: 3.5, y: 2.5 },
                      ];
                  return (
                    <button
                      key={ch.id}
                      onClick={() => openChannel(ch)}
                      className="relative aspect-[5/7] w-full overflow-hidden active:scale-[0.97] transition-transform"
                    >
                      <div className="absolute inset-[7px]">
                        {fan.map((f, i) => {
                          const sheetImg = ch.latestPosts[i + 1]?.imageUrl ?? frontSpec?.imageUrl;
                          return (
                          <div
                            key={i}
                            aria-hidden="true"
                            className="absolute inset-0 u-media-frame overflow-hidden"
                            style={{
                              transform: `translate(${f.x}px, ${f.y}px) rotate(${f.rotate}deg)`,
                              boxShadow: 'var(--deck-sheet-shadow)',
                            }}
                          >
                            {sheetImg && (
                              <img
                                src={sheetImg}
                                alt=""
                                className="w-full h-full object-cover scale-105"
                              />
                            )}
                            <div
                              className="absolute inset-0"
                              style={{ background: 'var(--deck-sheet-dim)' }}
                            />
                          </div>
                          );
                        })}

                        <div
                          className="relative w-full h-full u-media-frame overflow-hidden"
                          style={{
                            background: 'var(--deck-front-bg)',
                            boxShadow: 'var(--deck-front-shadow)',
                          }}
                        >
                          {frontSpec && <EditorialCardView spec={frontSpec} className="w-full h-full" />}
                          <div
                            className="absolute inset-x-0 bottom-0 h-3/5 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.68) 52%, rgba(8,8,8,0.95) 100%)',
                            }}
                          />
                          {subbed && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 u-badge bg-signal-red text-white font-mono text-[8px] tracking-wider">
                              已关注
                            </span>
                          )}
                          <div className="absolute inset-x-0 bottom-0 p-2.5 text-left text-[#F5F5F3]">
                            <p className="font-editorial text-xs font-semibold truncate">
                              {ch.name}
                            </p>
                            <p className="font-mono text-[8.5px] text-white/65 truncate mt-0.5">
                              {ch.handle}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </section>
      </div>
      </div>

      {/* Full-Screen Blurred-Backdrop Big-Stage Detail View (StarCollab) */}
      {selectedCollab &&
        renderOverlay(
          (() => {
            const frame = selectedCollab.frames[selectedFrameIdx] ?? selectedCollab.frames[0];
            const lights =
              selectedCollab.currentLights + (state.collabBonusLights[selectedCollab.id] ?? 0);
            const pct = Math.min(100, Math.round((lights / selectedCollab.goalLights) * 100));

            const openCollabPreview = (
              targetFrame: EditorialCardSpec,
              idx: number,
            ) =>
              onOpenPreview({
                card: targetFrame,
                actionLabel: '长按显影至 LIVE',
                alreadyPresented:
                  (justJoinedCollabId === selectedCollab.id ||
                    state.joinedCollabIds.includes(selectedCollab.id)) &&
                  targetFrame.id === currentDisplay.id,
                onCommit: () => handleJoinCollab(selectedCollab, idx),
              });

            return (
              <div className="fixed inset-0 z-[910] flex justify-center bg-background text-foreground overflow-hidden">
                <div className="relative w-full max-w-[448px] h-full overflow-y-auto overscroll-contain touch-pan-y no-scrollbar">
                  <div className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between bg-glass-2 backdrop-blur-md border-b border-foreground/10">
                    <button
                      onClick={() => setSelectedCollab(null)}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-soft-2 hover:text-foreground"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{plazaMeta.backLabel}</span>
                    </button>
                    <span className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                      {plazaMeta.collabHeaderKicker}
                    </span>
                    <div className="w-16" />
                  </div>

                  <CinemaReelCarousel
                    slides={selectedCollab.frames}
                    activeIdx={selectedFrameIdx}
                    onChangeIdx={setSelectedFrameIdx}
                    solidTextClass={accentSolidText}
                    cornerLabel={plazaMeta.carouselCornerLabel}
                    onTapSlide={(slide) =>
                      openCollabPreview(slide, selectedFrameIdx)
                    }
                  />

                  <div className="relative z-10 px-4 -mt-4 pb-12 space-y-5">
                    <div className="space-y-1.5">
                      <p className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                        {selectedCollab.partnerLabel}
                      </p>
                      <h2 className="font-editorial text-[24px] font-semibold leading-[1.25] text-foreground">
                        {selectedCollab.title}
                      </h2>
                      <p className="text-[13px] leading-[1.7] text-soft-2">
                        {selectedCollab.story}
                      </p>
                    </div>

                    {renderCinemaAtmosphere({
                      targetId: selectedCollab.id,
                      posterStory: selectedCollab.posterStory,
                      quoteLine: selectedCollab.quoteLine,
                      idolLink: selectedCollab.idolLink,
                      secretReel: selectedCollab.secretReel,
                      seedNotes: selectedCollab.fanNotes,
                      audienceCount: lights,
                      collabSync: {
                        pct,
                        milestoneReward: selectedCollab.milestoneReward,
                        isJoined:
                          justJoinedCollabId === selectedCollab.id ||
                          state.joinedCollabIds.includes(selectedCollab.id),
                        onGoNow: () => {
                          onOpenNowSheet();
                          setSelectedCollab(null);
                        },
                      },
                    })}

                    <div className="space-y-3 pt-1">
                      {renderCinemaFramePreviewBar({
                        items: selectedCollab.frames,
                        activeIdx: selectedFrameIdx,
                        onSelectIdx: setSelectedFrameIdx,
                        onPreviewClick: () => openCollabPreview(frame, selectedFrameIdx),
                      })}
                      {state.activeScreening ? (
                        <div className="w-full u-surface bg-signal-red/[0.08] border border-signal-red/35 p-3 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-signal-red">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              「{state.activeScreening.title}」同屏锁定中 · 暂不可切换其他画幅
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCollab(null);
                              onOpenNowSheet();
                            }}
                            className="w-full py-2 u-btn-ghost bg-background/80 text-xs font-medium text-foreground"
                          >
                            前往 LIVE 页查看或离场 →
                          </button>
                        </div>
                      ) : (
                        <HoldToLightButton
                          idleLabel={`长按显影第 ${ROMAN_NUMERALS[selectedFrameIdx] ?? selectedFrameIdx + 1} 帧至${state.boundDevice ? '背屏' : '虚拟背屏'}`}
                          holdingLabel="正在显影中…"
                          committedLabel="已停驻 LIVE"
                          onCommit={() => {
                            handleJoinCollab(selectedCollab, selectedFrameIdx);
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
        )}

      {/* Full-Screen Blurred-Backdrop Big-Stage Detail View (LiveResonance) */}
      {selectedResonance &&
        renderOverlay(
          (() => {
            const stills = selectedResonance.galleryStills?.length
              ? selectedResonance.galleryStills
              : [selectedResonance.card];
            const activeStill = stills[resonanceStillIdx] ?? stills[0];
            const participantCount =
              selectedResonance.participants + (state.resonanceBonusLights[selectedResonance.id] ?? 0);
            const openResonancePreview = (targetStill: EditorialCardSpec) =>
              onOpenPreview({
                card: targetStill,
                actionLabel: '长按打卡 · 显影至 LIVE',
                alreadyPresented:
                  (justJoinedResonance?.id === selectedResonance.id ||
                    state.joinedResonanceIds.includes(selectedResonance.id)) &&
                  targetStill.id === currentDisplay.id,
                onCommit: () =>
                  handleJoinResonance(selectedResonance, 'light', targetStill),
              });

            return (
              <div className="fixed inset-0 z-[910] flex justify-center bg-background text-foreground overflow-hidden">
                <div
                  ref={premiereScrollRef}
                  className="relative w-full max-w-[448px] h-full overflow-y-auto overscroll-contain touch-pan-y no-scrollbar"
                >
                  <div className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between bg-glass-2 backdrop-blur-md border-b border-foreground/10">
                    <button
                      onClick={() => setSelectedResonance(null)}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-soft-2 hover:text-foreground"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>{plazaMeta.backLabel}</span>
                    </button>
                    <span className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                      {plazaMeta.resonanceHeaderKicker}
                    </span>
                    <div className="w-16" />
                  </div>

                  <CinemaReelCarousel
                    slides={stills}
                    activeIdx={resonanceStillIdx}
                    onChangeIdx={setResonanceStillIdx}
                    solidTextClass={accentSolidText}
                    cornerLabel={plazaMeta.resonanceCornerLabel}
                    showCaption
                    onTapSlide={(slide) => openResonancePreview(slide)}
                  />

                  <div className="relative z-10 px-4 -mt-4 pb-12 space-y-5">
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-signal-red/40 text-signal-red font-mono text-[11px] tracking-[0.06em] uppercase">
                        <Radio className="w-3 h-3 animate-pulse" />
                        {selectedResonance.timeWindow} · {selectedResonance.stubVenue}
                      </span>
                      <h2 className="font-editorial text-[24px] font-semibold leading-[1.25]">
                        {selectedResonance.title}
                      </h2>
                      <p className="text-[13px] leading-[1.7] text-soft-2">
                        {selectedResonance.cityOrScene}
                      </p>
                    </div>

                    {renderCinemaAtmosphere({
                      targetId: selectedResonance.id,
                      posterStory: selectedResonance.posterStory,
                      quoteLine: selectedResonance.quoteLine,
                      idolLink: selectedResonance.idolLink,
                      secretReel: selectedResonance.secretReel,
                      seedNotes: selectedResonance.fanNotes,
                      audienceCount: participantCount,
                      ticketStub: {
                        eventName: selectedResonance.stubEventName,
                        venue: selectedResonance.stubVenue,
                        timeWindow: selectedResonance.timeWindow,
                        nextSeatNum: participantCount + 1,
                        joinedSeatNum:
                          justJoinedResonance?.seatNum ??
                          state.stubs.find(
                            (s) => s.eventName === selectedResonance.stubEventName,
                          )?.participantNumber,
                        isJoined:
                          justJoinedResonance?.id === selectedResonance.id ||
                          state.joinedResonanceIds.includes(selectedResonance.id),
                        onGoNow: () => {
                          onOpenNowSheet();
                          setSelectedResonance(null);
                        },
                      },
                    })}

                    <div className="space-y-3 pt-1">
                      {renderCinemaFramePreviewBar({
                        items: stills,
                        activeIdx: resonanceStillIdx,
                        onSelectIdx: setResonanceStillIdx,
                        onPreviewClick: () => openResonancePreview(activeStill),
                      })}
                      {state.activeScreening ? (
                        <div className="w-full u-surface bg-signal-red/[0.08] border border-signal-red/35 p-3 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-signal-red">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              「{state.activeScreening.title}」同屏锁定中 · 暂不可切换其他画幅
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedResonance(null);
                              onOpenNowSheet();
                            }}
                            className="w-full py-2 u-btn-ghost bg-background/80 text-xs font-medium text-foreground"
                          >
                            前往 LIVE 页查看或离场 →
                          </button>
                        </div>
                      ) : (
                        <HoldToLightButton
                          idleLabel={`长按打卡第 ${ROMAN_NUMERALS[resonanceStillIdx] ?? resonanceStillIdx + 1} 帧 · 显影至${state.boundDevice ? '背屏' : '虚拟背屏'}`}
                          holdingLabel="正在显影中…"
                          committedLabel="已停驻 LIVE"
                          onCommit={() => {
                            handleJoinResonance(selectedResonance, 'light', activeStill);
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
        )}

      {/* Official Channel Sheet */}
      {selectedChannel &&
        renderOverlay(
          (() => {
            const allPosts = selectedChannel.latestPosts;
            const isPoster = (p: EditorialCardSpec) =>
              p.archiveTag ? p.archiveTag === 'poster' : p.style !== 'pure';
            const isStill = (p: EditorialCardSpec) =>
              p.archiveTag ? p.archiveTag === 'still' : p.style === 'pure';
            const hasFilteredVariety = allPosts.some(isPoster) && allPosts.some(isStill);
            const visiblePosts =
              channelFilter === 'all'
                ? allPosts
                : channelFilter === 'poster'
                  ? allPosts.filter(isPoster)
                  : allPosts.filter(isStill);
            const totalVaultCount = selectedChannel.totalArchiveCount ?? allPosts.length * 8;
            const isSubbed = state.subscribedChannelIds.includes(selectedChannel.id);

            const closeChannel = () => {
              setSelectedChannel(null);
              setChannelScrolled(false);
            };

            return (
              <div className="fixed inset-0 z-[910] flex justify-center bg-black/60 backdrop-blur-sm">
                <div
                  onScroll={(e) => {
                    const top = e.currentTarget.scrollTop;
                    setChannelScrolled((prev) => (top > 56 ? true : top < 36 ? false : prev));
                  }}
                  className="relative w-full max-w-[448px] h-full overflow-y-auto overscroll-contain touch-pan-y no-scrollbar animate-in slide-in-from-bottom duration-200"
                >
                  <button
                    type="button"
                    aria-label="关闭星馆"
                    onClick={closeChannel}
                    className="block w-full h-[10%] min-h-[64px] shrink-0 bg-transparent"
                  />

                  <div className="relative min-h-full bg-background u-modal-sheet shadow-2xl">
                    <div
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-56 overflow-hidden pointer-events-none"
                    >
                      {selectedChannel.latestPosts[0]?.imageUrl && (
                        <img
                          src={selectedChannel.latestPosts[0].imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          style={{ filter: 'var(--hero-img-filter)' }}
                        />
                      )}
                      <div className="absolute inset-0" style={{ background: 'var(--hero-scrim)' }} />
                    </div>

                    {/* Sticky Title Bar — excludes the Subscribe button; steady height to avoid scroll jump */}
                    <div
                      className={`sticky top-0 z-30 flex items-center justify-between gap-3 px-5 py-3.5 transition-colors duration-200 ${
                        channelScrolled
                          ? 'bg-background/95 backdrop-blur-xl border-b border-foreground/10 shadow-md'
                          : 'bg-transparent border-b border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={selectedChannel.avatarUrl}
                          alt={selectedChannel.name}
                          className="w-10 h-10 u-media-frame object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="editorial-kicker text-signal-red block truncate text-[9px]">
                            {selectedChannel.verifiedLabel}
                          </span>
                          <h3 className="font-editorial text-lg font-bold truncate leading-tight">
                            {selectedChannel.name}
                          </h3>
                          <p className="font-mono text-[9.5px] text-soft-3 truncate">
                            {selectedChannel.handle}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={closeChannel}
                        aria-label="关闭星馆"
                        className="shrink-0 w-8 h-8 u-icon-btn bg-glass-1 text-soft-2 hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Scrollable Intro & Subscribe CTA — glides away underneath sticky title bar */}
                    <div className="relative z-10 px-5 pt-1 pb-5 space-y-3">
                      <p className="text-xs text-soft-2 leading-relaxed">
                        {selectedChannel.tagline}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-soft-2">
                        <span className="px-2 py-0.5 bg-glass-1 border border-foreground/12">
                          本期馆藏精选 {allPosts.length} 帧
                        </span>
                        <span className="px-2 py-0.5 bg-glass-1 border border-foreground/12">
                          总片库 {totalVaultCount}+ 帧持续归档
                        </span>
                        <span className="px-2 py-0.5 bg-glass-1 border border-foreground/12">
                          {selectedChannel.subscriberCount.toLocaleString()} 人订阅
                        </span>
                      </div>

                      <button
                        onClick={() => handleToggleFollowChannel(selectedChannel)}
                        className={`w-full py-2.5 text-xs font-medium tracking-wider transition-colors flex items-center justify-center gap-1.5 ${
                          isSubbed
                            ? 'u-btn-ghost bg-glass-1 text-pine-accent'
                            : 'u-btn-primary bg-foreground text-background'
                        }`}
                      >
                        {isSubbed && <Check className="w-3.5 h-3.5" />}
                        <span>
                          {isSubbed
                            ? `已关注片库 · 全部 ${allPosts.length} 帧免费显影`
                            : `免费关注片库 · 全馆 ${allPosts.length} 帧随时显影`}
                        </span>
                      </button>
                    </div>

                    <div className="relative z-10 px-5 pt-2 pb-12 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="editorial-kicker text-soft-3">
                          ARCHIVE REELS · 点击显影
                        </p>
                        {hasFilteredVariety && (
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: 'all', label: '全部精选' },
                                { id: 'poster', label: plazaMeta.channelPosterFilter },
                                { id: 'still', label: plazaMeta.channelStillFilter },
                              ] as const
                            ).map((tab) => (
                              <button
                                key={tab.id}
                                onClick={() => setChannelFilter(tab.id)}
                                className={`px-2 py-0.5 text-[10px] font-medium border transition-colors ${
                                  channelFilter === tab.id
                                    ? 'bg-foreground text-background border-foreground'
                                    : 'bg-glass-1 text-soft-3 border-foreground/12 hover:text-foreground'
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {visiblePosts.map((post) => (
                          <button
                            key={post.id}
                            onClick={() => handlePreviewDevelop(post)}
                            className="text-left group space-y-1.5"
                          >
                            <div className="relative aspect-[5/7] u-media-frame overflow-hidden">
                              <EditorialCardView
                                spec={post}
                                className="w-full h-full brightness-[0.95] contrast-[1.04] saturate-[0.88] transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                              <span className="absolute top-2 right-2 px-1.5 py-0.5 backdrop-blur-sm text-[9.5px] font-mono bg-black/65 text-white/90">
                                {isStill(post) ? plazaMeta.channelStillBadge : plazaMeta.channelPosterBadge}
                              </span>
                            </div>
                            <div className="space-y-0.5 px-0.5">
                              <p className="font-mono text-[9px] text-soft-3 truncate">
                                {post.subject}
                              </p>
                              <p className="font-editorial text-xs font-semibold text-foreground truncate">
                                {post.headline}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <p className="text-[11px] leading-relaxed text-soft-3 pt-2 border-t border-foreground/10">
                        已收录官方馆藏精选 {visiblePosts.length} 帧（完整片库共 {totalVaultCount}+ 帧）；所有官方馆藏均免费开放轻点显影。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
        )}

      {/* Official Sponsored Timed Screening Campaign Sheet */}
      {selectedCampaign &&
        renderOverlay(
          (() => {
            const campaignCard = resolveCampaignCard(selectedCampaign);
            const isLive = selectedCampaign.screeningStatus === 'live';
            const isLockedThis = state.activeScreening?.id === selectedCampaign.id;
            const isCompletedThis =
              selectedCampaign.screeningStatus === 'ended' ||
              state.completedScreeningIds.includes(selectedCampaign.id);
            const lockedByOther = Boolean(
              state.activeScreening && state.activeScreening.id !== selectedCampaign.id,
            );
            const isRsvped = state.rsvpCampaignIds.includes(selectedCampaign.id);
            const durationHours = selectedCampaign.durationHours ?? 2;
            const rewardPoints = selectedCampaign.rewardPoints ?? durationHours * 40;
            const organizerName = selectedCampaign.organizerName ?? '官方特映';
            const venueText = selectedCampaign.venueLabel ?? selectedCampaign.badgeText;
            const myNickname = state.myHandle.split('#')[0];
            const existingStub = state.stubs.find(
              (s) => s.id === `stub-screen-${selectedCampaign.id}`,
            );
            const stubNumber = existingStub?.participantNumber ?? selectedCampaign.memberCount + 1;
            const notes = [
              ...(state.clubNotes[selectedCampaign.id] ?? []),
              ...selectedCampaign.recentNotes.map((n, idx) => ({
                id: `camp-note-${selectedCampaign.id}-${idx}`,
                author: n.author,
                time: n.time,
                message: n.message,
                isMe: Boolean(myNickname && n.author === myNickname),
              })),
            ];

            return (
              <div
                onClick={() => setSelectedCampaign(null)}
                className="fixed inset-0 z-[910] flex items-end justify-center bg-black/60 backdrop-blur-sm"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex flex-col w-full max-w-[448px] max-h-[90%] bg-background u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
                >
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar">
                    <div className="relative px-5 pt-5 pb-5 overflow-hidden">
                      <img
                        src={selectedCampaign.coverUrl}
                        alt=""
                        aria-hidden
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        style={{ filter: 'var(--hero-img-filter)' }}
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 pointer-events-none"
                        style={{ background: 'var(--hero-scrim)' }}
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedCampaign(null)}
                        aria-label="关闭官方同屏企划"
                        className="relative z-10 ml-auto w-8 h-8 u-icon-btn bg-glass-1 text-soft-2 mb-1.5"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <p className="relative z-10 editorial-kicker text-signal-red inline-flex items-center gap-1.5">
                        {isLive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                        )}
                        <span>
                          {selectedCampaign.screeningTimeLabel ?? selectedCampaign.badgeText}
                          {' · '}
                          {venueText}
                        </span>
                      </p>
                      <h3 className="relative z-10 font-editorial text-2xl font-bold mt-0.5">
                        {selectedCampaign.name}
                      </h3>
                      <p className="relative z-10 text-xs text-soft-2 mt-1.5 leading-relaxed">
                        {selectedCampaign.tagline}
                      </p>
                      <div className="relative z-10 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-soft-3">
                        <span>主办 · {organizerName}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> 锁屏 {durationHours}h
                        </span>
                        <span className="text-signal-red font-semibold">
                          完场 +{rewardPoints} 星点 + 编号票根
                        </span>
                      </div>

                      <div className="relative z-10 mt-4 u-surface bg-glass-1 p-3 flex items-center gap-3">
                        <div className="w-[74px] aspect-[5/7] u-media-frame overflow-hidden border border-foreground/15 shrink-0">
                          <EditorialCardView spec={campaignCard} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="font-editorial text-base font-bold text-foreground truncate">
                            {campaignCard.headline}
                          </p>
                          <p className="text-[11px] text-soft-2 line-clamp-2 leading-relaxed">
                            {campaignCard.subline}
                          </p>
                          <button
                            type="button"
                            onClick={() => handlePreviewDevelop(campaignCard)}
                            className="px-2.5 py-1 u-btn-ghost bg-background/70 text-[11px] font-medium text-foreground inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3 text-signal-red" />
                            <span>虚拟试看海报</span>
                          </button>
                        </div>
                      </div>

                      <div className="relative z-10 mt-3.5">
                        {isLockedThis ? (
                          <div className="border border-dashed border-signal-red/45 bg-signal-red/[0.08] rounded-xl p-3 space-y-2.5">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-signal-red shrink-0" />
                              <div className="min-w-0">
                                <p className="font-mono text-xs font-semibold text-foreground truncate">
                                  官方锁屏进行中 · 票根 NO.{String(stubNumber).padStart(4, '0')}
                                </p>
                                <p className="text-[10.5px] text-soft-2 mt-0.5">
                                  守完 {durationHours} 小时即可领取 +{rewardPoints} 星点（提前离场不计星点）
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCampaign(null);
                                  onOpenNowSheet();
                                }}
                                className="flex-1 py-2 u-btn-primary bg-foreground text-background text-xs font-medium"
                              >
                                前往 LIVE 查看倒计时
                              </button>
                              {confirmLeaveCampaignId === selectedCampaign.id ? (
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setConfirmLeaveCampaignId(null)}
                                    className="px-2 py-2 u-btn-ghost text-[11px] text-soft-3"
                                  >
                                    继续
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      leaveScreening(selectedCampaign.id);
                                      setConfirmLeaveCampaignId(null);
                                      toast.info('已提前离场解锁，不发放完场星点，票根保留在票夹');
                                    }}
                                    className="px-2.5 py-2 rounded-md bg-signal-red text-white text-[11px] font-medium"
                                  >
                                    确认离场
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmLeaveCampaignId(selectedCampaign.id)}
                                  className="px-3 py-2 u-btn-ghost bg-background/60 text-xs font-medium text-signal-red"
                                >
                                  提前离场
                                </button>
                              )}
                            </div>
                          </div>
                        ) : isCompletedThis ? (
                          <div className="w-full py-2.5 px-3 u-surface bg-signal-red/12 border border-signal-red/40 text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-signal-red shrink-0" />
                            <span>
                              本场已完成 · +{rewardPoints} 星点与票根 NO.{String(stubNumber).padStart(4, '0')} 已入账
                            </span>
                          </div>
                        ) : lockedByOther ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCampaign(null);
                              onOpenNowSheet();
                            }}
                            className="w-full py-2.5 px-3 u-surface bg-signal-red/[0.08] border border-signal-red/35 text-xs font-medium text-signal-red inline-flex items-center justify-center gap-1.5"
                          >
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              已有进行中的「{state.activeScreening?.title}」· 前往 LIVE 查看
                            </span>
                          </button>
                        ) : !isLive ? (
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (!authenticated) {
                                  onRequireLogin();
                                  return;
                                }
                                const next = toggleCampaignRsvp(selectedCampaign.id);
                                toast.success(
                                  next
                                    ? `已预约「${selectedCampaign.name}」${plazaMeta.rsvpNoun}提醒`
                                    : `已取消${plazaMeta.rsvpNoun}提醒`,
                                );
                              }}
                              className={`w-full py-3 text-xs font-medium inline-flex items-center justify-center gap-1.5 ${
                                isRsvped
                                  ? 'u-btn-ghost bg-signal-red/16 border border-signal-red/45 text-foreground'
                                  : 'u-btn-primary bg-foreground text-background'
                              }`}
                            >
                              {isRsvped ? <Check className="w-3.5 h-3.5 text-signal-red" /> : <Bell className="w-3.5 h-3.5" />}
                              <span>
                                {isRsvped
                                  ? `已预约${plazaMeta.rsvpNoun}提醒（开场不提前锁屏）`
                                  : `预约${plazaMeta.rsvpNoun}提醒 · ${selectedCampaign.badgeText}`}
                              </span>
                            </button>
                            <p className="text-[10.5px] text-center text-soft-3">
                              预约仅发送开场提醒，不会提前锁定你当前的背屏画面。
                            </p>
                          </div>
                        ) : !authenticated ? (
                          <button
                            type="button"
                            onClick={onRequireLogin}
                            className="w-full py-3 u-btn-primary bg-foreground text-background text-xs font-medium"
                          >
                            登录后参与官方限时同屏（完场 +{rewardPoints} 星点）
                          </button>
                        ) : !state.boundDevice ? (
                          <div className="u-surface bg-card/90 border border-signal-red/35 p-3.5 space-y-2.5">
                            <p className="text-xs font-medium text-foreground leading-relaxed">
                              当前处于虚拟预览模式；绑定随身星坞背屏后即可参与官方限时锁屏，完场赢 +{rewardPoints} 星点兑换实体印品。
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCampaign(null);
                                onOpenDeviceBinding?.();
                              }}
                              className="w-full py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium"
                            >
                              配对我的星坞背屏 →
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <HoldToLightButton
                              idleLabel={`长按显影并锁屏 ${durationHours}h · 完场 +${rewardPoints} 星点`}
                              holdingLabel="正在同步硬件锁屏…"
                              committedLabel="已锁定背屏同频中"
                              onCommit={() => {
                                const res = joinScreening({
                                  groupId: selectedCampaign.id,
                                  category: activeUniverse,
                                  eventName: selectedCampaign.name,
                                  organizerName,
                                  venueLabel: venueText,
                                  story: selectedCampaign.tagline,
                                  durationHours,
                                  rewardPoints,
                                  baseCount: selectedCampaign.memberCount,
                                  card: campaignCard,
                                });
                                if (!res.ok) {
                                  toast.error(res.reason ?? '当前无法加入同屏');
                                  return;
                                }
                                const stubNo = String(
                                  res.stub?.participantNumber ?? stubNumber,
                                ).padStart(4, '0');
                                toast.success(
                                  `已锁定背屏 ${durationHours}h · 领票 NO.${stubNo}`,
                                  {
                                    description: `完场不提前离场即可获得 +${rewardPoints} 星点回礼。`,
                                  },
                                );
                              }}
                            />
                            <p className="text-[10.5px] text-center text-soft-3">
                              锁屏期间将专一展示本场画幅，提前离场不发放完场星点。
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pt-4 pb-6 space-y-3">
                      <p className="editorial-kicker text-soft-3">
                        {plazaMeta.campaignNoteHeader}
                      </p>
                      <div className="divide-y divide-foreground/10">
                        {notes.map((n) => (
                          <div key={n.id} className="py-2.5 space-y-1 text-xs">
                            <div className="flex items-center justify-between text-soft-3 font-mono text-[10px]">
                              <span className="text-foreground font-medium">{n.author}</span>
                              <span>{n.time}</span>
                            </div>
                            <p className="text-soft-2 leading-relaxed">{n.message}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={campaignNoteDraft}
                          onChange={(e) => setCampaignNoteDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && campaignNoteDraft.trim()) {
                              if (!authenticated) {
                                onRequireLogin();
                                return;
                              }
                              postClubNote(selectedCampaign.id, campaignNoteDraft);
                              setCampaignNoteDraft('');
                              toast.success('已贴出留声纸条');
                            }
                          }}
                          placeholder={plazaMeta.campaignNotePlaceholder}
                          className="flex-1 min-w-0 px-0 py-2 bg-transparent border-b border-foreground/20 text-xs text-foreground placeholder:text-soft-3 focus:outline-none focus:border-signal-red"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!campaignNoteDraft.trim()) return;
                            if (!authenticated) {
                              onRequireLogin();
                              return;
                            }
                            postClubNote(selectedCampaign.id, campaignNoteDraft);
                            setCampaignNoteDraft('');
                            toast.success('已贴出留声纸条');
                          }}
                          className="shrink-0 px-3 py-1.5 u-btn-ghost text-xs font-medium text-signal-red"
                        >
                          留声
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
        )}
    </div>
  );
}
