import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronLeft,
  Heart,
  Lock,
  Radio,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  BIG_STAGE_EVENTS,
  LIVE_RESONANCES,
  OFFICIAL_CHANNELS,
  STAR_COLLABS,
  type BigStageEvent,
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
  subscribeChannel,
  type XingwuState,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { EditorialCardView } from './EditorialCardView';
import { HoldToLightButton } from './HoldToLightButton';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';
import { PhoneBackMockup } from './PhoneBackMockup';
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
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

function CinemaReelCarousel({
  slides,
  activeIdx,
  onChangeIdx,
  cornerLabel,
  showCaption = false,
  onTapSlide,
}: {
  slides: EditorialCardSpec[];
  activeIdx: number;
  onChangeIdx: (idx: number) => void;
  cornerLabel: string;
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
            'linear-gradient(180deg, rgba(8,7,6,0.22) 0%, transparent 32%, rgba(8,7,6,0.80) 78%, var(--background) 100%)',
        }}
      />
      <span className="absolute top-3.5 left-4 font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]/85 pointer-events-none">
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
                    ? 'bg-[#E0A44A] text-[#080706] border-[#E0A44A] font-semibold'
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
  onOpenTouchPair,
  onOpenNowSheet,
  onOpenPreview,
}: StarPlazaTabProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const stageScrollerRef = useRef<HTMLDivElement>(null);

  const [selectedCollab, setSelectedCollab] = useState<StarCollab | null>(null);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(0);
  const [selectedResonance, setSelectedResonance] = useState<LiveResonance | null>(null);
  const [resonanceStillIdx, setResonanceStillIdx] = useState(0);
  const [selectedChannel, setSelectedChannel] = useState<OfficialChannel | null>(null);
  const [channelFilter, setChannelFilter] = useState<'all' | 'poster' | 'still'>('all');
  const [channelScrolled, setChannelScrolled] = useState(false);
  const [unlockPromptPost, setUnlockPromptPost] = useState<EditorialCardSpec | null>(null);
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
  const [customNotesByTarget, setCustomNotesByTarget] = useState<Record<string, FanMomentNote[]>>({});
  const [draftNote, setDraftNote] = useState('');
  const [reactionsByTarget, setReactionsByTarget] = useState<Record<string, Record<string, number>>>({});
  const [reactedKeys, setReactedKeys] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveStageIdx(0);
    stageScrollerRef.current?.scrollTo({ left: 0 });
  }, [activeUniverse]);

  const allResonances = [...state.customResonances, ...LIVE_RESONANCES];
  const filteredStages = BIG_STAGE_EVENTS.filter((s) => s.category === activeUniverse);
  const filteredCollabs = STAR_COLLABS.filter((c) => c.category === activeUniverse);
  const filteredChannels = OFFICIAL_CHANNELS.filter((c) => c.category === activeUniverse);
  const isCinema = activeUniverse === 'cinema';

  const handlePreviewDevelop = (card: EditorialCardSpec) => {
    onOpenPreview({
      card,
      actionLabel: '长按显影并停驻此刻',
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
    if (!authenticated) {
      onRequireLogin();
      return false;
    }
    const result = joinCollab(collab.id, frameIdx);
    if (result.locked) {
      toast.error(`「${result.lockedTitle}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return false;
    }
    const { pointsAdded } = result;
    if (isCinema) {
      setJustJoinedCollabId(collab.id);
    } else {
      setSelectedCollab(null);
    }
    toast.success(`已共同点亮「${collab.title}」`, {
      description:
        pointsAdded > 0
          ? `收到 ${pointsAdded} 星点心意回礼，画面已温柔留驻「此刻」。`
          : '已切换此刻画面，感谢你的陪伴。',
    });
    return true;
  };

  const handleJoinResonance = (
    res: LiveResonance,
    mode: 'light' | 'chip',
    selectedCard?: EditorialCardSpec,
  ): boolean => {
    if (!authenticated) {
      onRequireLogin();
      return false;
    }
    const result = joinResonance(res.id, mode, 50, selectedCard);
    if (!result.ok) {
      toast.error(result.reason ?? '参与未能完成');
      return false;
    }
    if (isCinema) {
      setJustJoinedResonance({
        id: res.id,
        mode,
        seatNum: result.stub?.participantNumber,
      });
      if (mode === 'light') {
        window.setTimeout(() => {
          ticketStubRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 120);
      }
    } else {
      setSelectedResonance(null);
    }
    toast.success(
      mode === 'light'
        ? `已入座「${res.title}」并显影此刻`
        : `已为「${res.title}」注入 50 星点心意`,
      {
        description: result.stub
          ? `留存第 ${result.stub.participantNumber} 号电子票根，可在「我的」查看。`
          : '你的同频心意已记录。',
      },
    );
    return true;
  };

  const handleUnlockChannel = (channel: OfficialChannel, targetPost?: EditorialCardSpec | null) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const cost = channel.subCostPoints ?? 80;
    const res = subscribeChannel(channel.id, channel.name, cost);
    if (!res.ok) {
      toast.error(res.reason ?? '订阅未能完成');
      return;
    }
    setUnlockPromptPost(null);
    if (!res.alreadySubbed) {
      toast.success(`已解锁「${channel.name}」全部馆藏`, {
        description: `消耗 ${cost} 星点，当前余额 ${res.balance} 星点。`,
      });
    }
    if (targetPost) {
      handlePreviewDevelop(targetPost);
    }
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
      <div className="bg-[#120F0C] border border-[#E0A44A]/22 p-3 flex items-center justify-between gap-3">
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
          <div className="w-11 aspect-[5/7] shrink-0 overflow-hidden border border-[#E0A44A]/45 bg-black">
            <img
              src={chosen.imageUrl}
              alt={chosen.headline}
              className="w-full h-full object-cover brightness-[0.94] contrast-[1.04] saturate-[0.86]"
            />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]">
              显影预览 · 第 {roman} 帧
            </p>
            <p className="font-editorial text-[13px] font-medium text-[#F4EFE6] truncate">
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
                    ? 'border-[#E0A44A] ring-1 ring-[#E0A44A]/60 scale-[1.04]'
                    : 'border-white/20 opacity-55 hover:opacity-90'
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

  const handleToggleReaction = (targetId: string, label: string, baseCount: number) => {
    const key = `${targetId}:${label}`;
    const already = Boolean(reactedKeys[key]);
    setReactedKeys((prev) => ({ ...prev, [key]: !already }));
    setReactionsByTarget((prev) => ({
      ...prev,
      [targetId]: {
        ...(prev[targetId] ?? {}),
        [label]: (prev[targetId]?.[label] ?? baseCount) + (already ? -1 : 1),
      },
    }));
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
      author: state.myHandle || '影迷席位',
      seat: '午夜同步厅 · 本场新座',
      note: text,
      timeAgo: '刚刚',
    };
    setCustomNotesByTarget((prev) => ({
      ...prev,
      [targetId]: [nextNote, ...(prev[targetId] ?? [])],
    }));
    setDraftNote('');
    toast.success('观影手记已贴上放映墙');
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
    const allNotes = [...(customNotesByTarget[targetId] ?? []), ...(seedNotes ?? [])];
    const quickReactions = [
      { label: '留灯', base: 318 },
      { label: '胶片控', base: 246 },
      { label: '重映见', base: 194 },
    ];

    return (
      <div className="space-y-6">
        {(quoteLine || posterStory) && (
          <div className="space-y-3 pt-1">
            {quoteLine && (
              <blockquote className="font-editorial text-[15px] font-medium leading-[1.6] text-foreground border-l border-[#E0A44A]/70 pl-3.5">
                {quoteLine}
              </blockquote>
            )}
            {posterStory && (
              <p className="text-[13px] leading-[1.7] text-soft-2">{posterStory}</p>
            )}
          </div>
        )}

        {idolLink && (
          <div className="relative -mx-4 min-h-[208px] overflow-hidden flex items-stretch bg-gradient-to-r from-[#080706] via-[#100D0A] to-[#080706]">
            {/* Edgeless left portrait sinking seamlessly into darkroom background */}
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
                    'linear-gradient(90deg, transparent 30%, rgba(8,7,6,0.72) 74%, #080706 100%)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, #080706 0%, transparent 22%, transparent 74%, #080706 100%)',
                }}
              />
            </div>

            <div className="relative z-10 ml-[38%] w-[62%] py-6 pr-4 pl-2 flex flex-col justify-center space-y-2.5">
              <div className="space-y-1">
                <p className="font-editorial text-[15px] font-medium leading-[1.6] text-[#F4EFE6] truncate">
                  {idolLink.name}
                </p>
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]/85 truncate">
                  {idolLink.role}
                </p>
              </div>
              <p className="text-[13px] leading-[1.7] text-[#F4EFE6]/90">
                {idolLink.handwrittenNote}
              </p>
              <p className="font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/45 truncate">
                {idolLink.sceneTag}
              </p>
            </div>
          </div>
        )}

        {ticketStub && (
          <div
            ref={ticketStubRef}
            className="relative bg-[#13100C] border border-[#E0A44A]/28 overflow-hidden"
          >
            <div className="px-4 pt-3.5 pb-3 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]/85">
                <span>ADMIT ONE · 35MM</span>
                <span>{ticketStub.timeWindow}</span>
              </div>
              <p className="font-editorial text-[15px] font-medium leading-[1.6] text-[#F4EFE6]">
                {ticketStub.eventName}
              </p>
              <p className="text-[13px] leading-[1.7] text-[#F4EFE6]/65">{ticketStub.venue}</p>
            </div>

            <div className="relative flex items-center px-3 py-1">
              <span
                aria-hidden
                className="absolute -left-2 w-4 h-4 rounded-full bg-background border-r border-[#E0A44A]/28"
              />
              <div className="w-full border-t border-dashed border-[#E0A44A]/25" />
              <span
                aria-hidden
                className="absolute -right-2 w-4 h-4 rounded-full bg-background border-l border-[#E0A44A]/28"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/45 uppercase">
                  SEAT ARCHIVE
                </p>
                <p
                  className={`font-mono text-[13px] font-semibold tabular-nums ${
                    ticketStub.isJoined ? 'text-[#E0A44A]' : 'text-[#E0A44A]/55'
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
                  className="px-3 py-1.5 bg-[#E0A44A] text-[#080706] font-mono text-[11px] tracking-[0.06em] font-semibold"
                >
                  去「此刻」查看 →
                </button>
              ) : (
                <span className="font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/50">
                  MIDNIGHT HALL
                </span>
              )}
            </div>
          </div>
        )}

        {secretReel && (
          <div className="bg-[#0B0A08] border border-foreground/15 p-3.5 space-y-2.5">
            <div className="flex gap-1 justify-between opacity-30" aria-hidden>
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="w-2.5 h-1 bg-[#F4EFE6]/55" />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-14 h-20 overflow-hidden bg-black shrink-0 border border-white/10">
                <img
                  src={secretReel.imageUrl}
                  alt=""
                  className="w-full h-full object-cover blur-[5px] brightness-75 scale-110"
                />
                <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]">
                  {secretReel.timecode}
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]/80">
                  35MM NEGATIVE · {secretReel.timecode}
                </p>
                <p className="font-editorial text-[13px] font-medium leading-[1.7] text-[#F4EFE6]/90">
                  {secretReel.caption}
                </p>
                {collabSync ? (
                  <div className="space-y-1 pt-1">
                    <div className="h-[1.5px] bg-white/12 overflow-hidden">
                      <div
                        className="h-full bg-[#E0A44A]"
                        style={{ width: `${collabSync.pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/50">
                      <span className="truncate">{collabSync.milestoneReward}</span>
                      <span className="text-[#E0A44A] shrink-0">{collabSync.pct}%</span>
                    </div>
                  </div>
                ) : (
                  <p className="font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/50">
                    {audienceCount.toLocaleString()} 席静候显影
                  </p>
                )}
              </div>
            </div>

            {collabSync?.isJoined && (
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[13px] text-[#E0A44A] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>此帧已停驻「此刻」</span>
                </span>
                <button
                  onClick={collabSync.onGoNow}
                  className="font-mono text-[11px] tracking-[0.06em] text-[#F4EFE6]/85 hover:text-[#E0A44A]"
                >
                  去「此刻」查看 →
                </button>
              </div>
            )}

            <div className="flex gap-1 justify-between opacity-30" aria-hidden>
              {Array.from({ length: 14 }).map((_, i) => (
                <span key={i} className="w-2.5 h-1 bg-[#F4EFE6]/55" />
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-foreground/10 pt-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] text-soft-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E0A44A] animate-pulse" />
              <span>{audienceCount.toLocaleString()} 位影迷正在黑暗中候场</span>
            </span>
            <button
              onClick={onOpenTouchPair}
              className="font-mono text-[11px] tracking-[0.06em] text-[#E0A44A] hover:underline shrink-0"
            >
              与邻座碰一碰 →
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickReactions.map((r) => {
              const key = `${targetId}:${r.label}`;
              const active = Boolean(reactedKeys[key]);
              const count = reactionsByTarget[targetId]?.[r.label] ?? r.base;
              return (
                <button
                  key={r.label}
                  onClick={() => handleToggleReaction(targetId, r.label, r.base)}
                  className={`px-2.5 py-1 u-badge font-mono text-[11px] tracking-[0.06em] border transition-colors ${
                    active
                      ? 'bg-[#E0A44A]/18 border-[#E0A44A]/50 text-[#E0A44A] font-medium'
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
              placeholder="在熄灯前留一句给同场的人…"
              className="flex-1 min-w-0 px-0 py-2 bg-transparent border-b border-foreground/20 text-[13px] text-foreground placeholder:text-soft-3 focus:outline-none focus:border-[#E0A44A]"
            />
            <button
              onClick={() => handleSubmitFanNote(targetId)}
              className="shrink-0 px-3 py-1.5 u-btn-ghost text-[13px] font-medium text-[#E0A44A]"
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

  return (
    <div className="relative pb-24">
      <UniverseMasthead
        universe={activeUniverse}
        currentDisplay={currentDisplay}
        isLive={Boolean(state.activeScreening)}
        unseenCount={unseenCount}
        onOpenNowSheet={onOpenNowSheet}
        onOpenUniverseSwitcher={onOpenUniverseSwitcher}
      />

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
        {/* SECTION 2: BROKEN-GRID LOOKBOOK SPREADS (联名与企划) */}
        <section className="space-y-5">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="01"
            kicker={isCinema ? 'SPECIAL SCREENINGS' : 'CURATED LOOKBOOK'}
            title={isCinema ? '特映双联企划' : '企划双联画册'}
            rightMeta={
              isCinema
                ? `${filteredCollabs.length} PROGRAMS`
                : `${filteredCollabs.length} EDITIONS`
            }
          />

          {/* Asymmetrical 2/3 + 1/3 Feature Spread */}
          {useAsymmetricSpread && asymmetricLeft && (
            <div className="grid grid-cols-12 gap-3 items-start">
              <button
                onClick={() => {
                  setSelectedCollab(asymmetricLeft);
                  setSelectedFrameIdx(0);
                  setJustJoinedCollabId(null);
                }}
                className="col-span-8 text-left group space-y-2.5"
              >
                <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                  <EditorialCardView
                    spec={asymmetricLeft.frames[0]}
                    className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                  />
                  {state.joinedCollabIds.includes(asymmetricLeft.id) && (
                    <span className="absolute top-2 right-2 w-5 h-5 u-badge bg-signal-red text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="editorial-kicker text-signal-red truncate">
                    {isCinema ? 'PROGRAM' : 'LOOK'} 01 · {asymmetricLeft.partnerLabel}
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
                    onClick={() => {
                      setSelectedCollab(collab);
                      setSelectedFrameIdx(0);
                      setJustJoinedCollabId(null);
                    }}
                    className="w-full text-left group space-y-1.5"
                  >
                    <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                      <EditorialCardView
                        spec={collab.frames[0]}
                        className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <p className="editorial-kicker text-soft-3">{isCinema ? 'PROGRAM' : 'LOOK'} 0{idx + 2}</p>
                    <h4 className="font-editorial text-xs font-semibold leading-tight truncate">
                      {collab.title}
                    </h4>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2-Column Editorial Pairs */}
          {restCollabs.length > 0 && (
            <div className="grid grid-cols-2 gap-3.5 pt-2">
              {restCollabs.map((collab, idx) => {
                const lights = collab.currentLights + (state.collabBonusLights[collab.id] ?? 0);
                const pct = Math.min(100, Math.round((lights / collab.goalLights) * 100));
                const joined = state.joinedCollabIds.includes(collab.id);
                const lookNum = (useAsymmetricSpread ? idx + 4 : idx + 1)
                  .toString()
                  .padStart(2, '0');

                return (
                  <button
                    key={collab.id}
                    onClick={() => {
                      setSelectedCollab(collab);
                      setSelectedFrameIdx(0);
                      setJustJoinedCollabId(null);
                    }}
                    className="text-left group space-y-2"
                  >
                    <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                      <EditorialCardView
                        spec={collab.frames[0]}
                        className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      {joined && (
                        <span className="absolute top-2 right-2 w-4 h-4 u-badge bg-signal-red text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="editorial-kicker text-soft-3 truncate">
                        {isCinema ? 'PROGRAM' : 'LOOK'} {lookNum} · {collab.partnerLabel.split('·')[0]}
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
        </section>

        {/* SECTION 3: 官方星馆 — Archival Fanned Print Decks */}
        <section className="space-y-4">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="02"
            kicker={isCinema ? 'CINEMA ARCHIVES' : 'OFFICIAL ARCHIVES'}
            title={isCinema ? '导演与影展片库' : '官方星馆档案'}
            rightMeta={isCinema ? 'CURATED VAULT' : 'ATELIER & STUDIO'}
          />

          <div className={filteredChannels.length <= 2 ? 'grid grid-cols-2 gap-3.5' : 'grid grid-cols-3 gap-2'}>
            {filteredChannels.map((ch) => {
              const subbed = state.subscribedChannelIds.includes(ch.id);
              const frontSpec = ch.latestPosts[0];
              const fan = isCinema
                ? [
                    { rotate: -1.2, x: -3, y: 3 },
                    { rotate: 1.2, x: 3, y: 2 },
                  ]
                : [
                    { rotate: -2.5, x: -4, y: 4 },
                    { rotate: 2.5, x: 4, y: 2 },
                  ];
              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    setSelectedChannel(ch);
                    setChannelFilter('all');
                    setChannelScrolled(false);
                    setUnlockPromptPost(null);
                  }}
                  className="relative aspect-[5/7] w-full overflow-hidden active:scale-[0.97] transition-transform"
                >
                  <div className="absolute inset-[7px]">
                    {fan.map((f, i) => (
                      <div
                        key={i}
                        aria-hidden="true"
                        className="absolute inset-0 u-media-frame overflow-hidden"
                        style={{
                          transform: `translate(${f.x}px, ${f.y}px) rotate(${f.rotate}deg)`,
                          boxShadow: 'var(--deck-sheet-shadow)',
                        }}
                      >
                        {frontSpec?.imageUrl && (
                          <img
                            src={frontSpec.imageUrl}
                            alt=""
                            className="w-full h-full object-cover scale-105"
                          />
                        )}
                        <div
                          className="absolute inset-0"
                          style={{ background: 'var(--deck-sheet-dim)' }}
                        />
                      </div>
                    ))}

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
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 u-badge bg-signal-red text-white font-mono text-[8px] tracking-wider uppercase">
                          FOLLOWING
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
        </section>
      </div>

      {/* Full-Screen Blurred-Backdrop Big-Stage Detail View (StarCollab) */}
      {selectedCollab &&
        renderOverlay(
          (() => {
            const frame = selectedCollab.frames[selectedFrameIdx] ?? selectedCollab.frames[0];
            const lights =
              selectedCollab.currentLights + (state.collabBonusLights[selectedCollab.id] ?? 0);
            const pct = Math.min(100, Math.round((lights / selectedCollab.goalLights) * 100));

            if (isCinema) {
              const openCollabPreview = (
                targetFrame: EditorialCardSpec,
                idx: number,
              ) =>
                onOpenPreview({
                  card: targetFrame,
                  actionLabel: '长按点亮 · 显影此刻',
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
                        <span>返回放映厅</span>
                      </button>
                      <span className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                        DIRECTOR&apos;S CUT
                      </span>
                      <div className="w-16" />
                    </div>

                    <CinemaReelCarousel
                      slides={selectedCollab.frames}
                      activeIdx={selectedFrameIdx}
                      onChangeIdx={setSelectedFrameIdx}
                      cornerLabel="35MM · ARCHIVE"
                      onTapSlide={(slide) =>
                        openCollabPreview(slide, selectedFrameIdx)
                      }
                    />

                <div className="relative z-10 px-4 -mt-4 pb-12 space-y-5">
                  <div className="space-y-1.5">
                    <p className="font-mono text-[11px] tracking-[0.06em] text-[#E0A44A]">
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
                      isJoined: justJoinedCollabId === selectedCollab.id,
                      onGoNow: () => {
                        onOpenNowSheet();
                        setSelectedCollab(null);
                      },
                    },
                  })}

                  <div className="space-y-2.5 pt-1">
                    {renderCinemaFramePreviewBar({
                      items: selectedCollab.frames,
                      activeIdx: selectedFrameIdx,
                      onSelectIdx: setSelectedFrameIdx,
                      onPreviewClick: () =>
                        openCollabPreview(frame, selectedFrameIdx),
                    })}
                    <button
                      onClick={() => openCollabPreview(frame, selectedFrameIdx)}
                      className="w-full py-3.5 u-btn-primary bg-foreground text-background text-[13px] font-medium"
                    >
                      显影预览 · 第 {ROMAN_NUMERALS[selectedFrameIdx] ?? selectedFrameIdx + 1} 帧
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="fixed inset-0 z-[910] flex justify-center bg-background text-foreground overflow-hidden">
            <div className="relative w-full max-w-[448px] h-full overflow-y-auto overscroll-contain touch-pan-y no-scrollbar">
              <div aria-hidden className="fixed inset-0 pointer-events-none overflow-hidden">
                {frame.imageUrl && (
                  <img
                    src={frame.imageUrl}
                    alt=""
                    className="w-full h-full object-cover scale-125"
                    style={{ filter: 'var(--hero-img-filter)', opacity: 0.72 }}
                  />
                )}
                <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
              </div>

              <div className="sticky top-0 z-20 px-4 py-3.5 flex items-center justify-between backdrop-blur-md hairline-fade-b">
                <button
                  onClick={() => setSelectedCollab(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-soft-2 hover:text-foreground"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>返回星场</span>
                </button>
                <span className="editorial-kicker text-soft-3">EDITORIAL EDITION</span>
                <div className="w-14" />
              </div>

              <div className="relative min-h-[455px] overflow-hidden px-4 pt-4 pb-6">
                <div className="absolute right-[-86px] top-[4px] pointer-events-none z-[2]">
                  <PhoneBackMockup
                    card={frame}
                    variant="full"
                    widthPx={348}
                    developKey={selectedFrameIdx + 1}
                  />
                </div>

                {selectedCollab.frames.length > 1 && (
                  <div
                    className="absolute z-[5] flex justify-center"
                    style={{ right: -86, top: 474, width: 348 }}
                  >
                    <div style={{ marginLeft: 44, width: 168 }} className="flex justify-center gap-1.5">
                      {selectedCollab.frames.map((fr, idx) => (
                        <button
                          key={fr.id}
                          onClick={() => setSelectedFrameIdx(idx)}
                          className={`px-2.5 py-1 u-badge font-mono text-[9.5px] tracking-wider border backdrop-blur-md transition-all ${
                            selectedFrameIdx === idx
                              ? 'bg-foreground text-background border-foreground'
                              : 'bg-glass-1 text-soft-2 border-glass'
                          }`}
                        >
                          FRAME 0{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="relative z-[4] max-w-[58%] space-y-3 pt-2">
                  <p className="editorial-kicker text-signal-red">
                    {selectedCollab.partnerLabel}
                  </p>
                  <h2 className="font-editorial text-2xl font-bold leading-snug text-foreground">
                    {selectedCollab.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-soft-2">{selectedCollab.story}</p>

                  <div className="u-surface bg-glass-1 backdrop-blur-md p-3.5 space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="editorial-kicker text-soft-3">IN SYNC</span>
                      <span className="font-editorial text-xl font-bold text-foreground tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-[2px] bg-foreground/12 overflow-hidden">
                      <div className="h-full bg-signal-red" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-[11px] text-soft-2 leading-relaxed">
                      {selectedCollab.milestoneReward}
                    </p>
                  </div>

                  <p className="font-mono text-[10px] text-soft-3">
                    首次参与附赠 +{selectedCollab.giftPoints} 星点心意回礼
                  </p>
                </div>
              </div>

              <div className="relative z-10 px-5 pt-4 pb-10 space-y-2.5">
                <HoldToLightButton
                  idleLabel="长按一起点亮此画幅"
                  onCommit={() => handleJoinCollab(selectedCollab, selectedFrameIdx)}
                />
                <button
                  onClick={() => handlePreviewDevelop(frame)}
                  className="w-full py-3 rounded-[2px] editorial-ghost-btn bg-glass-1 text-xs font-medium text-foreground"
                >
                  仅放入「此刻」预览显影
                </button>
              </div>
            </div>
          </div>
        );
      })(),
        )}

      {/* Full-Screen Blurred-Backdrop Big-Stage Detail View (LiveResonance) */}
      {selectedResonance &&
        renderOverlay(
          isCinema ? (() => {
            const stills = selectedResonance.galleryStills?.length
              ? selectedResonance.galleryStills
              : [selectedResonance.card];
            const activeStill = stills[resonanceStillIdx] ?? stills[0];
            const participantCount =
              selectedResonance.participants + (state.resonanceBonusLights[selectedResonance.id] ?? 0);
            const openResonancePreview = (targetStill: EditorialCardSpec) =>
              onOpenPreview({
                card: targetStill,
                actionLabel: '长按检票 · 显影此刻',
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
                      <span>返回放映厅</span>
                    </button>
                    <span className="font-mono text-[11px] tracking-[0.06em] text-signal-red">
                      MIDNIGHT SCREENING
                    </span>
                    <div className="w-16" />
                  </div>

                  <CinemaReelCarousel
                    slides={stills}
                    activeIdx={resonanceStillIdx}
                    onChangeIdx={setResonanceStillIdx}
                    cornerLabel="35MM · MIDNIGHT HALL"
                    showCaption
                    onTapSlide={(slide) => openResonancePreview(slide)}
                  />

                <div className="relative z-10 px-4 -mt-4 pb-12 space-y-5">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#E0A44A]/40 text-[#E0A44A] font-mono text-[11px] tracking-[0.06em] uppercase">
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
                      joinedSeatNum: justJoinedResonance?.seatNum,
                      isJoined: justJoinedResonance?.id === selectedResonance.id,
                      onGoNow: () => {
                        onOpenNowSheet();
                        setSelectedResonance(null);
                      },
                    },
                  })}

                  <div className="space-y-2.5 pt-1">
                    {renderCinemaFramePreviewBar({
                      items: stills,
                      activeIdx: resonanceStillIdx,
                      onSelectIdx: setResonanceStillIdx,
                      onPreviewClick: () => openResonancePreview(activeStill),
                    })}
                    <button
                      onClick={() => openResonancePreview(activeStill)}
                      className="w-full py-3.5 u-btn-primary bg-foreground text-background text-[13px] font-medium"
                    >
                      显影预览 · 第 {ROMAN_NUMERALS[resonanceStillIdx] ?? resonanceStillIdx + 1} 帧
                    </button>
                    <button
                      onClick={() => handleJoinResonance(selectedResonance, 'chip')}
                      className="w-full py-3 u-btn-ghost bg-glass-1 text-[13px] font-medium text-foreground flex items-center justify-center gap-1.5"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#E0A44A]" />
                      <span>+50 星点致敬本场</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (
          <div className="fixed inset-0 z-[910] flex justify-center bg-background text-foreground overflow-hidden">
            <div className="relative w-full max-w-[448px] h-full overflow-y-auto overscroll-contain touch-pan-y no-scrollbar">
              <div aria-hidden className="fixed inset-0 pointer-events-none overflow-hidden">
                {selectedResonance.card.imageUrl && (
                  <img
                    src={selectedResonance.card.imageUrl}
                    alt=""
                    className="w-full h-full object-cover scale-125"
                    style={{ filter: 'var(--hero-img-filter)', opacity: 0.72 }}
                  />
                )}
                <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
              </div>

              <div className="sticky top-0 z-20 px-4 py-3.5 flex items-center justify-between backdrop-blur-md hairline-fade-b">
                <button
                  onClick={() => setSelectedResonance(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-soft-2 hover:text-foreground"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>返回星场</span>
                </button>
                <span className="editorial-kicker text-signal-red">LIVE RESONANCE</span>
                <div className="w-14" />
              </div>

              <div className="relative min-h-[445px] overflow-hidden px-4 pt-4 pb-6">
                <div className="absolute right-[-86px] top-[4px] pointer-events-none z-[2]">
                  <PhoneBackMockup card={selectedResonance.card} variant="full" widthPx={348} />
                </div>

                <div className="relative z-[4] max-w-[58%] space-y-3 pt-2">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-signal-red/40 text-signal-red font-mono text-[9.5px] tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-red animate-pulse" />
                    {selectedResonance.timeWindow}
                  </span>
                  <h2 className="font-editorial text-2xl font-bold leading-snug">
                    {selectedResonance.title}
                  </h2>
                  <p className="text-xs text-soft-2">{selectedResonance.cityOrScene}</p>

                  <div className="u-surface bg-glass-1 backdrop-blur-md p-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-soft-3">已集结</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {(
                          selectedResonance.participants +
                          (state.resonanceBonusLights[selectedResonance.id] ?? 0)
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-soft-3">心意响应池</span>
                      <span className="font-mono font-semibold text-signal-red tabular-nums">
                        {(
                          selectedResonance.poolPoints +
                          (state.resonanceBonusPool[selectedResonance.id] ?? 0)
                        ).toLocaleString()}{' '}
                        星点
                      </span>
                    </div>
                    <p className="pt-2 border-t border-border text-[11px] text-soft-2 leading-relaxed">
                      {selectedResonance.milestoneNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative z-10 px-5 pt-4 pb-10 space-y-2.5">
                <HoldToLightButton
                  idleLabel="长按预约同频并留存电子票根"
                  onCommit={() => handleJoinResonance(selectedResonance, 'light')}
                />
                <button
                  onClick={() => handleJoinResonance(selectedResonance, 'chip')}
                  className="w-full py-3 u-btn-ghost bg-glass-1 text-xs font-medium text-foreground flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5 text-signal-red" />
                  <span>注入 50 星点心意助力</span>
                </button>
              </div>
            </div>
          </div>
        ),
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
            const subCost = selectedChannel.subCostPoints ?? 80;
            const freePostId = allPosts[0]?.id;

            const closeChannel = () => {
              setSelectedChannel(null);
              setChannelScrolled(false);
              setUnlockPromptPost(null);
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

                      {!isSubbed ? (
                        <div className="space-y-1.5">
                          <button
                            onClick={() => handleUnlockChannel(selectedChannel)}
                            className="w-full py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium tracking-wider transition-colors"
                          >
                            解锁全部馆藏 · {subCost} 星点
                          </button>
                          <p className="font-mono text-[10px] text-soft-3 text-center">
                            最新 1 帧免费显影 · 当前余额 {state.balance} 星点
                          </p>
                        </div>
                      ) : (
                        <div className="w-full py-2.5 px-3 u-btn-ghost bg-glass-1 text-xs font-medium text-pine-accent flex items-center justify-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          <span>已解锁全库馆藏 · 全部 {allPosts.length} 帧可自由显影</span>
                        </div>
                      )}
                    </div>

                    <div className="relative z-10 px-5 pt-2 pb-12 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="editorial-kicker text-soft-3">
                          {isCinema ? 'ARCHIVE REELS · 点击试看' : 'RECENT ISSUES · 点击试看'}
                        </p>
                        {hasFilteredVariety && (
                          <div className="flex items-center gap-1">
                            {(
                              [
                                { id: 'all', label: '全部精选' },
                                { id: 'poster', label: '银幕海报' },
                                { id: 'still', label: '剧照原片' },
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
                        {visiblePosts.map((post) => {
                          const isFreeSample = post.id === freePostId;
                          const isLocked = !isSubbed && !isFreeSample;

                          return (
                            <button
                              key={post.id}
                              onClick={() => {
                                if (isLocked) {
                                  setUnlockPromptPost(post);
                                  return;
                                }
                                handlePreviewDevelop(post);
                              }}
                              className="text-left group space-y-1.5"
                            >
                              <div className="relative aspect-[5/7] u-media-frame overflow-hidden">
                                <EditorialCardView
                                  spec={post}
                                  className={`w-full h-full brightness-[0.95] contrast-[1.04] saturate-[0.88] transition-transform duration-300 ${
                                    isLocked ? 'opacity-55' : 'group-hover:scale-[1.02]'
                                  }`}
                                />
                                {isLocked ? (
                                  <>
                                    <span className="absolute top-2 right-2 w-6 h-6 bg-black/75 backdrop-blur-sm flex items-center justify-center text-[#E0A44A]">
                                      <Lock className="w-3 h-3" />
                                    </span>
                                    <div className="absolute inset-x-0 bottom-2 flex justify-center">
                                      <span className="px-2 py-0.5 bg-black/80 border border-[#E0A44A]/35 font-mono text-[9.5px] text-[#E0A44A]">
                                        订阅解锁
                                      </span>
                                    </div>
                                  </>
                                ) : (
                                  <span
                                    className={`absolute top-2 right-2 px-1.5 py-0.5 backdrop-blur-sm text-[9.5px] font-mono ${
                                      !isSubbed && isFreeSample
                                        ? 'bg-[#E0A44A] text-[#080706] font-semibold'
                                        : 'bg-black/65 text-white/90'
                                    }`}
                                  >
                                    {!isSubbed && isFreeSample
                                      ? '最新免费'
                                      : isStill(post)
                                        ? '剧照'
                                        : '海报'}
                                  </span>
                                )}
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
                          );
                        })}
                      </div>

                      <p className="text-[11px] leading-relaxed text-soft-3 pt-2 border-t border-foreground/10">
                        {isSubbed
                          ? `已展示馆藏精选 ${visiblePosts.length} 帧（完整片库共 ${totalVaultCount}+ 帧）；订阅期间新修复胶片将同步直达「此刻」。`
                          : `未订阅时免费开放最新 1 帧显影；解锁全部 ${allPosts.length} 帧本期代表馆藏及完整片库更新需 ${subCost} 星点。`}
                      </p>
                    </div>

                    {/* In-sheet unlock confirmation overlay when user taps a locked poster */}
                    {unlockPromptPost && !isSubbed && (
                      <div className="sticky bottom-0 z-40 px-4 pb-4 pt-2 bg-gradient-to-t from-background via-background/95 to-transparent">
                        <div className="bg-[#120F0C] border border-[#E0A44A]/40 p-4 space-y-3 shadow-2xl">
                          <div className="flex items-center gap-3">
                            <img
                              src={unlockPromptPost.imageUrl}
                              alt={unlockPromptPost.headline}
                              className="w-11 aspect-[5/7] object-cover border border-[#E0A44A]/35 shrink-0"
                            />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="font-mono text-[10px] text-[#E0A44A]">
                                馆藏会员专属 · 消耗 {subCost} 星点
                              </p>
                              <p className="font-editorial text-sm font-semibold text-[#F4EFE6] truncate">
                                {unlockPromptPost.headline}
                              </p>
                              <p className="font-mono text-[10px] text-[#F4EFE6]/55">
                                当前星点余额 {state.balance} · 一次解锁全馆 {allPosts.length} 帧
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => handleUnlockChannel(selectedChannel, unlockPromptPost)}
                              className="py-2.5 bg-[#E0A44A] text-[#080706] text-xs font-semibold tracking-wider"
                            >
                              支付 {subCost} 星点解锁
                            </button>
                            <button
                              onClick={() => setUnlockPromptPost(null)}
                              className="py-2.5 border border-white/20 text-[#F4EFE6]/75 text-xs"
                            >
                              暂不解锁
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })(),
        )}
    </div>
  );
}
