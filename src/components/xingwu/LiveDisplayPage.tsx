import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  Clock,
  Download,
  ImagePlus,
  Lock,
  Share2,
  Smartphone,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  completeScreeningCampaign,
  leaveScreening,
  resolveDisplaySource,
  type DisplaySource,
  type XingwuState,
} from '../../data/xingwuStore';
import { getUniverseProfile, type UniverseId } from '../../data/seedUniverse';
import {
  renderEditorialCard,
  renderSharePoster,
} from '../../lib/editorialCanvas';
import { usePosterPalette } from '../../lib/posterPalette';
import { PhoneBackMockup } from './PhoneBackMockup';

interface LiveDisplayPageProps {
  open: boolean;
  state: XingwuState;
  authenticated?: boolean;
  activeUniverse: UniverseId;
  onClose: () => void;
  onOpenDiy: () => void;
  onOpenDeviceBinding?: () => void;
}

const SOURCE_KIND_LABELS: Record<DisplaySource['kind'], string> = {
  campaign: '官方限时同屏',
  agent: '今日备片显影',
  plaza: '星场馆藏',
  vault: '个人画册',
  friend: '好友同频',
  diy: '相册自制',
  universe: '星域特辑',
};

function formatCountdown(ms: number): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatLitTime(ts: number): string {
  if (!ts) return '';
  if (Date.now() - ts < 60_000) return '刚刚';
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function LiveDisplayPage({
  open,
  state,
  activeUniverse,
  onClose,
  onOpenDiy,
  onOpenDeviceBinding,
}: LiveDisplayPageProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [fastForwardMs, setFastForwardMs] = useState(0);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [sharePosterUrl, setSharePosterUrl] = useState<string | null>(null);
  const [virtualHeight, setVirtualHeight] = useState(() => {
    if (typeof window === 'undefined') return 920;
    const vw = Math.min(window.innerWidth, 448) || 448;
    return window.innerHeight * (448 / vw);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateHeight = () => {
      const vw = Math.min(window.innerWidth, 448) || 448;
      setVirtualHeight(window.innerHeight * (448 / vw));
    };
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const activeCampaign = state.activeScreening;
  const displayCard = state.currentDisplay;
  const source = resolveDisplaySource(state);
  const isLiveActive = Boolean(activeCampaign);
  const palette = usePosterPalette(displayCard.imageUrl, displayCard.accent);
  const crystalLight =
    palette.dominant.luminance > 0.56 ||
    (palette.dominant.luminance > 0.44 && palette.avgLuminance > 0.56);
  const mockupWidthPx = activeCampaign
    ? virtualHeight < 840
      ? 430
      : 520
    : virtualHeight < 840
      ? 540
      : virtualHeight < 900
        ? 600
        : 650;

  useEffect(() => {
    setFastForwardMs(0);
    setConfirmLeave(false);
  }, [activeCampaign?.id, open]);

  useEffect(() => {
    if (!open || !activeCampaign) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open, activeCampaign?.id]);

  useEffect(() => {
    if (!open) setSharePosterUrl(null);
  }, [open]);

  if (!open) return null;

  const totalDurationMs = activeCampaign
    ? activeCampaign.durationHours * 3600 * 1000
    : 0;
  const elapsedMs = activeCampaign
    ? Math.max(0, nowMs - activeCampaign.startedAt + fastForwardMs)
    : 0;
  const remainingMs = Math.max(0, totalDurationMs - elapsedMs);
  const progress =
    totalDurationMs > 0
      ? Math.min(100, Math.round((elapsedMs / totalDurationMs) * 100))
      : 0;
  const campaignCompleted = Boolean(activeCampaign && remainingMs === 0);

  const handleGenerateShare = async () => {
    const cardUrl = await renderEditorialCard(displayCard);
    const poster = await renderSharePoster(displayCard, cardUrl);
    setSharePosterUrl(poster);
  };

  const handleCompleteCampaign = () => {
    const res = completeScreeningCampaign();
    if (!res.ok) return;
    setFastForwardMs(0);
    setConfirmLeave(false);
    toast.success(`已完成「${res.title}」同屏放映`, {
      description: `获得 +${res.rewardPoints} 星点心意回礼，画幅锁已解除。`,
    });
  };

  const handleLeaveCampaign = () => {
    if (!activeCampaign) return;
    leaveScreening(activeCampaign.id);
    setConfirmLeave(false);
    setFastForwardMs(0);
    toast.info('已提前离场并解除画面锁定', {
      description: '已领取的编号票根仍保留在「我的」票夹中。',
    });
  };

  const portalHost =
    typeof document !== 'undefined'
      ? document.getElementById('xingwu-overlay-root')
      : null;

  const content = (
    <div className="fixed inset-0 z-[915] flex justify-center bg-background">
      <div className="relative w-full max-w-[448px] h-full bg-background flex flex-col overflow-hidden">
        {/* Full-bleed Wind-Flowing Glassy Color Currents faithful to poster ratios & brightness */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-700"
          style={{
            backgroundColor: palette.isLight
              ? palette.dominant.hex
              : palette.deep.hex,
            opacity: palette.isLight
              ? isLiveActive
                ? 0.58
                : 0.44
              : isLiveActive
                ? 0.9
                : 0.76,
          }}
        >
          {palette.clusters.map((cluster, idx) => {
            const width = 270 + Math.round(cluster.ratio * 300);
            const height = 190 + Math.round(cluster.ratio * 210);
            const windCls =
              idx === 0
                ? 'wind-drift-1'
                : idx === 1
                  ? 'wind-drift-2'
                  : idx === 2
                    ? 'wind-drift-3'
                    : 'wind-drift-4';
            const posCls =
              idx === 0
                ? '-top-20 -left-20'
                : idx === 1
                  ? 'top-[14%] -right-24'
                  : idx === 2
                    ? 'bottom-[18%] -left-14'
                    : '-bottom-14 right-[6%]';
            return (
              <div
                key={`${cluster.hex}-${idx}`}
                className={`absolute rounded-full blur-[52px] ${windCls} ${posCls}`}
                style={{
                  width: `${width}px`,
                  height: `${height}px`,
                  opacity: Math.min(0.96, 0.48 + cluster.ratio * 0.85),
                  background: `radial-gradient(ellipse 68% 54% at 45% 48%, ${cluster.hex} 0%, transparent 74%)`,
                }}
              />
            );
          })}
          <div
            className="absolute inset-0"
            style={{
              background: palette.isLight
                ? 'radial-gradient(ellipse 90% 55% at 50% 18%, rgba(255,255,255,0.28) 0%, transparent 70%), linear-gradient(126deg, rgba(255,255,255,0.16) 0%, transparent 28%, transparent 64%, rgba(255,255,255,0.12) 72%, transparent 86%)'
                : 'radial-gradient(ellipse 90% 52% at 50% 16%, rgba(255,255,255,0.16) 0%, transparent 66%), linear-gradient(126deg, rgba(255,255,255,0.12) 0%, transparent 28%, transparent 64%, rgba(255,255,255,0.09) 72%, transparent 86%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--background) 28%, transparent) 52%, color-mix(in srgb, var(--background) 56%, transparent) 100%)',
            }}
          />
        </div>

        {/* Sticky Top Header */}
        <header className="relative z-10 shrink-0 px-4 pt-3 pb-2.5 flex items-center justify-between gap-2 bg-glass-2 backdrop-blur-md hairline-fade-b">
          <button
            type="button"
            onClick={() => {
              if (sharePosterUrl) {
                setSharePosterUrl(null);
              } else {
                onClose();
              }
            }}
            className="h-8 px-2 -ml-1 rounded-md inline-flex items-center gap-1 text-xs font-medium text-foreground hover:bg-foreground/[0.06] transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{sharePosterUrl ? '返回实况' : '返回'}</span>
          </button>

          <div className="relative inline-flex items-center shrink-0">
            <span
              aria-hidden="true"
              className={`absolute -inset-[4px] rounded-[9px] blur-[8px] pointer-events-none ${
                isLiveActive ? 'crystal-aura opacity-90' : 'opacity-65'
              }`}
              style={{
                backgroundImage: palette.radialMesh,
                backgroundColor: palette.dominant.hex,
              }}
            />
            <span
              aria-hidden="true"
              className={`absolute -inset-[1.5px] rounded-[8px] blur-[2.5px] pointer-events-none ${
                isLiveActive ? 'opacity-85' : 'opacity-50'
              }`}
              style={{
                backgroundImage: palette.radialMesh,
                backgroundColor: palette.accent.hex,
              }}
            />
            <div
              className={`relative h-[25px] px-2.5 rounded-[7px] overflow-hidden inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.18em] uppercase backdrop-blur-md border ${
                crystalLight ? 'border-[#141413]/18' : 'border-white/55'
              }`}
              style={{
                backgroundColor: palette.dominant.hex,
                boxShadow: isLiveActive
                  ? `0 3px 12px -2px ${palette.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(255,255,255,0.34), inset 1px 0 0 rgba(255,255,255,0.52), inset -1px 0 0 rgba(255,255,255,0.42)`
                  : 'inset 0 1px 0 rgba(255,255,255,0.82), inset 0 -1px 0 rgba(255,255,255,0.28), inset 1px 0 0 rgba(255,255,255,0.44), inset -1px 0 0 rgba(255,255,255,0.34)',
              }}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-2 -top-1 w-11 h-7 rounded-full blur-[3.5px] pointer-events-none wind-flow-1 ${
                  isLiveActive ? '' : 'wind-slow'
                }`}
                style={{
                  opacity: Math.min(0.95, 0.65 + palette.secondary.ratio * 0.6),
                  background: `radial-gradient(ellipse at 50% 50%, ${
                    palette.secondary.hex !== palette.dominant.hex
                      ? palette.secondary.hex
                      : palette.deep.hex
                  } 0%, transparent 72%)`,
                }}
              />
              <span
                aria-hidden="true"
                className={`absolute right-0 -bottom-1 w-10 h-6 rounded-full blur-[3px] pointer-events-none wind-flow-2 ${
                  isLiveActive ? '' : 'wind-slow'
                }`}
                style={{
                  opacity: Math.min(0.95, 0.65 + palette.accent.ratio * 0.6),
                  background: `radial-gradient(ellipse at 50% 50%, ${palette.accent.hex} 0%, transparent 72%)`,
                }}
              />
              <span
                aria-hidden="true"
                className={`absolute left-2 -top-1 w-9 h-6 rounded-full blur-[3.5px] pointer-events-none wind-flow-3 ${
                  isLiveActive ? '' : 'wind-slow'
                }`}
                style={{
                  opacity: 0.85,
                  background: `radial-gradient(ellipse at 50% 50%, ${
                    palette.clusters[2]?.hex ?? palette.deep.hex
                  } 0%, transparent 72%)`,
                }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: [
                    'linear-gradient(124deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.12) 34%, rgba(255,255,255,0.02) 35%, rgba(0,0,0,0.08) 68%, rgba(255,255,255,0.22) 100%)',
                    'linear-gradient(-32deg, rgba(255,255,255,0.24) 0%, transparent 44%, rgba(255,255,255,0.16) 100%)',
                  ].join(', '),
                }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-7 pointer-events-none crystal-shimmer"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.68) 50%, transparent 100%)',
                }}
              />
              <span
                aria-label={activeCampaign ? '同屏放映进行中' : 'LIVE 在屏'}
                className={`relative z-10 w-1.5 h-1.5 rounded-full shrink-0 ${
                  activeCampaign
                    ? crystalLight
                      ? 'bg-[#C82828] animate-pulse shadow-[0_0_6px_rgba(200,40,40,0.6)]'
                      : 'bg-white animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.95)]'
                    : crystalLight
                      ? 'border border-[#141413]/55 bg-transparent'
                      : 'border border-white/70 bg-transparent'
                }`}
              />
              <span
                className={`relative z-10 font-bold leading-none ${
                  crystalLight
                    ? 'text-[#141413] drop-shadow-[0_1px_1px_rgba(255,255,255,0.55)]'
                    : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]'
                }`}
              >
                LIVE
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerateShare}
            aria-label="分享海报"
            className="h-8 px-2.5 u-btn-ghost bg-card/75 text-[11px] font-medium text-foreground inline-flex items-center gap-1 shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 text-signal-red" />
            <span>分享海报</span>
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 pt-2 pb-4 no-scrollbar">
          {sharePosterUrl ? (
            <div className="min-h-full flex flex-col justify-between gap-4 py-2">
              <div className="text-center space-y-1">
                <p className="font-mono text-[10px] tracking-[0.18em] text-signal-red uppercase">
                  LIVE EDITION POSTER
                </p>
                <h2 className="font-editorial text-lg font-semibold">
                  LIVE 画面纪念海报
                </h2>
              </div>
              <div className="u-media-frame overflow-hidden shadow-xl max-w-[290px] mx-auto">
                <img
                  src={sharePosterUrl}
                  alt="分享海报"
                  className="w-full h-auto block"
                />
              </div>
              <a
                href={sharePosterUrl}
                download={`xingwu-live-${displayCard.id}.png`}
                onClick={() => toast.success('已保存 LIVE 纪念画报')}
                className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>保存实物画报</span>
              </a>
            </div>
          ) : (
            <div className="min-h-full flex flex-col gap-3.5 pb-2">
              {/* Hero Stage */}
              <div className="flex flex-col items-center">
                <div className="-mx-4 -mt-1 w-[calc(100%+2rem)]">
                  <PhoneBackMockup
                    card={displayCard}
                    variant="sheet-hero"
                    widthPx={mockupWidthPx}
                    shellStatusLabel={
                      activeCampaign
                        ? campaignCompleted
                          ? '本场同屏已完成 · 可领取回礼'
                          : `同屏锁定中 · ${formatCountdown(remainingMs)}`
                        : state.lastLitTimestamp > 0
                          ? `LIVE 在屏 · ${formatLitTime(state.lastLitTimestamp)}`
                          : 'LIVE 在屏'
                    }
                    shellStatusTone={activeCampaign ? 'developing' : 'settled'}
                    shellStatusActive={Boolean(activeCampaign)}
                    caseTone="auto"
                    accentHex={getUniverseProfile(activeUniverse).accentHex}
                  />
                </div>
              </div>

              {/* Active Campaign Commitment Panel */}
              {activeCampaign && (
                <section className="u-surface bg-glass-1 border border-signal-red/35 p-4 space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-signal-red">
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>官方限时同屏 · 锁屏进行中</span>
                      </div>
                      <h3 className="font-editorial text-base font-bold text-foreground truncate">
                        {activeCampaign.title}
                      </h3>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-signal-red/12 text-signal-red font-mono text-[9.5px] font-medium">
                      已暂停其他切图
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-2 hairline-fade-t hairline-fade-b">
                    <div>
                      <p className="font-mono text-[9.5px] text-soft-3">
                        {campaignCompleted ? '放映状态' : '剩余锁屏时间'}
                      </p>
                      <p className="font-mono text-lg font-bold text-foreground tabular-nums mt-0.5 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-signal-red" />
                        <span>
                          {campaignCompleted
                            ? '00:00:00'
                            : formatCountdown(remainingMs)}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9.5px] text-soft-3">
                        完场回礼
                      </p>
                      <p className="font-mono text-lg font-bold text-signal-red tabular-nums mt-0.5 inline-flex items-center justify-end gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>+{activeCampaign.rewardPoints} 星点</span>
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-soft-3">
                      <span>同屏进度 {progress}%</span>
                      <span>
                        发起 · {activeCampaign.organizerName} ·{' '}
                        {activeCampaign.participantCount} 人同频
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-foreground/[0.08] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-signal-red/75 to-signal-red transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {campaignCompleted ? (
                    <button
                      type="button"
                      onClick={handleCompleteCampaign}
                      className="w-full py-2.5 u-btn-primary bg-signal-red/18 hover:bg-signal-red/28 border border-signal-red/45 text-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Ticket className="w-3.5 h-3.5 text-signal-red" />
                      <span>
                        完成同屏 · 领取 +{activeCampaign.rewardPoints} 星点
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setFastForwardMs(
                            totalDurationMs - (nowMs - activeCampaign.startedAt),
                          )
                        }
                        className="px-2 py-1 u-btn-ghost bg-background/50 text-[10px] font-medium text-soft-3/80 hover:text-foreground"
                      >
                        演示 · 快进至结束
                      </button>

                      {confirmLeave ? (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] text-signal-red">
                            提前离场将解锁，不发放 +{activeCampaign.rewardPoints} 星点
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmLeave(false)}
                              className="px-2.5 py-1.5 u-btn-ghost text-[11px] text-soft-3"
                            >
                              继续同屏
                            </button>
                            <button
                              type="button"
                              onClick={handleLeaveCampaign}
                              className="px-2.5 py-1.5 rounded-md bg-signal-red text-white text-[11px] font-medium"
                            >
                              确认离场
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmLeave(true)}
                          className="px-2.5 py-1.5 u-btn-ghost text-[11px] font-medium text-signal-red hover:bg-signal-red/10"
                        >
                          提前离场解锁
                        </button>
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* Story & Source Card */}
              <section className="u-surface bg-glass-1 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-signal-red uppercase">
                    SOURCE ·{' '}
                    {source.kind === 'agent'
                      ? `${getUniverseProfile(activeUniverse).darkroomTabLabel}显影`
                      : SOURCE_KIND_LABELS[source.kind]}
                  </span>
                  {source.venueOrMeta && (
                    <span className="font-mono text-[10px] text-soft-3 truncate max-w-[160px]">
                      {source.venueOrMeta}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-editorial text-base font-bold text-foreground">
                    {source.title}
                  </h3>
                  {source.curator && (
                    <p className="text-[11px] text-soft-3 mt-0.5">
                      策展 / 来源：{source.curator}
                    </p>
                  )}
                </div>

                <p className="text-xs text-soft-2 leading-relaxed">
                  {source.story}
                </p>

                {displayCard.editorialNote &&
                  displayCard.editorialNote !== source.story && (
                    <p className="pt-2 hairline-fade-t text-[11px] text-soft-3 leading-relaxed">
                      版式注记：{displayCard.editorialNote}
                    </p>
                  )}
                {state.boundDevice ? (
                  <p className="pt-2 hairline-fade-t font-mono text-[10px] text-soft-3 truncate flex items-center gap-1.5">
                    <Smartphone className="w-3 h-3 text-signal-red shrink-0" />
                    <span className="truncate">
                      星坞随身背屏已同步 · {state.boundDevice.deviceId}
                      {state.boundDevice.lastSyncAt
                        ? ` · 上次同步 ${formatLitTime(state.boundDevice.lastSyncAt)}`
                        : ''}
                    </span>
                  </p>
                ) : (
                  <div className="pt-2 hairline-fade-t flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono text-[10px] text-soft-3 inline-flex items-center gap-1.5">
                      <Smartphone className="w-3 h-3 shrink-0" />
                      <span>虚拟背屏预览中（未绑定硬件）</span>
                    </span>
                    {onOpenDeviceBinding && (
                      <button
                        type="button"
                        onClick={onOpenDeviceBinding}
                        className="font-medium text-signal-red hover:underline shrink-0"
                      >
                        配对背屏 →
                      </button>
                    )}
                  </div>
                )}
              </section>

              {/* Quiet Utility Row */}
              <section className="mt-auto pt-1">
                <button
                  type="button"
                  disabled={Boolean(activeCampaign)}
                  onClick={onOpenDiy}
                  className={`w-full py-2.5 px-3 u-surface bg-glass-1 transition-colors flex items-center justify-center gap-1.5 text-xs font-medium ${
                    activeCampaign
                      ? 'opacity-45 cursor-not-allowed text-soft-3'
                      : 'hover:bg-foreground/[0.04] text-foreground'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5 text-signal-red" />
                  <span>
                    {activeCampaign ? '锁屏中暂停自制' : '相册自制'}
                  </span>
                </button>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return portalHost ? createPortal(content, portalHost) : content;
}
