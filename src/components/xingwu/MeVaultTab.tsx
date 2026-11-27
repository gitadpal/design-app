import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Gift,
  KeyRound,
  LogOut,
  Moon,
  Printer,
  RefreshCw,
  RotateCcw,
  Settings,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Sun,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  GOODIES_CATALOG,
  type GoodieItem,
  type UniverseId,
  type VaultCard,
} from '../../data/seedUniverse';
import {
  bindHardwareDevice,
  buyGoodie,
  rotateDeviceKey,
  setCurrentDisplay,
  toggleCardSwapFlag,
  unbindHardwareDevice,
  type XingwuState,
} from '../../data/xingwuStore';
import {
  renderEditorialCard,
  renderSharePoster,
  type EditorialCardSpec,
} from '../../lib/editorialCanvas';
import { CardFinishOverlay } from './CardFinishOverlay';
import { EditorialCardView } from './EditorialCardView';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';

interface MeVaultTabProps {
  state: XingwuState;
  authenticated: boolean;
  accountLabel: string | null;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRequireLogin: () => void;
  onLogout: () => void;
  onOpenUnseal: (card: VaultCard) => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
  onGoToResonate: () => void;
  onReplayOnboarding: () => void;
}

type MeSection = 'archive' | 'stubs' | 'redeem';
type GoodieShelf = 'digital' | 'physical' | 'agent';
type SettingsSheetView = 'main' | 'tos' | 'privacy' | 'delete';
type PairPhase = 'idle' | 'scanning' | 'handshaking';

function formatBindDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

function maskPublicKey(key: string): string {
  if (key.length <= 16) return key;
  return `${key.slice(0, 10)} ···· ${key.slice(-5)}`;
}

const SHELF_TABS: { id: GoodieShelf; label: string }[] = [
  { id: 'digital', label: '限定盲盒' },
  { id: 'physical', label: '实体印制' },
  { id: 'agent', label: '星灵进阶' },
];

export function MeVaultTab({
  state,
  authenticated,
  accountLabel,
  activeUniverse,
  currentDisplay,
  theme,
  onToggleTheme,
  onRequireLogin,
  onLogout,
  onOpenUnseal,
  onOpenPreview,
  onGoToResonate,
  onReplayOnboarding,
}: MeVaultTabProps) {
  const [activeSection, setActiveSection] = useState<MeSection>(() =>
    authenticated ? 'archive' : 'redeem',
  );
  const [goodieShelf, setGoodieShelf] = useState<GoodieShelf>('digital');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<SettingsSheetView>('main');
  const [deviceOpen, setDeviceOpen] = useState(false);
  const [pairPhase, setPairPhase] = useState<PairPhase>('idle');
  const [showFullKey, setShowFullKey] = useState(false);
  const [confirmUnbind, setConfirmUnbind] = useState(false);
  const pairTimersRef = useRef<number[]>([]);
  const [selectedVaultCard, setSelectedVaultCard] = useState<VaultCard | null>(
    null,
  );
  const [printGoodie, setPrintGoodie] = useState<GoodieItem | null>(null);
  const [sharePosterUrl, setSharePosterUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      pairTimersRef.current.forEach((id) => window.clearTimeout(id));
      pairTimersRef.current = [];
    };
  }, []);

  const clearPairTimers = () => {
    pairTimersRef.current.forEach((id) => window.clearTimeout(id));
    pairTimersRef.current = [];
  };

  const openSettingsSheet = () => {
    setSettingsView('main');
    setSettingsOpen(true);
  };

  const closeSettingsSheet = () => {
    setSettingsOpen(false);
    setSettingsView('main');
  };

  const openDeviceSheet = () => {
    clearPairTimers();
    setPairPhase('idle');
    setConfirmUnbind(false);
    setShowFullKey(false);
    setDeviceOpen(true);
  };

  const closeDeviceSheet = () => {
    clearPairTimers();
    setPairPhase('idle');
    setConfirmUnbind(false);
    setDeviceOpen(false);
  };

  const startDevicePairing = () => {
    clearPairTimers();
    setConfirmUnbind(false);
    setPairPhase('scanning');
    const t1 = window.setTimeout(() => {
      setPairPhase('handshaking');
    }, 750);
    const t2 = window.setTimeout(() => {
      bindHardwareDevice();
      setPairPhase('idle');
      setShowFullKey(false);
      toast.success('已完成随身背屏配对', {
        description: '设备识别号与硬件验证密钥已保存至本机。',
      });
    }, 1500);
    pairTimersRef.current = [t1, t2];
  };

  const copyTextWithToast = (text: string, label: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    toast.success(`已复制${label}`);
  };

  const isCinema = activeUniverse === 'cinema';
  const sealedBoxes = state.vault.filter((v) => v.sealed);
  const unsealedCards = state.vault.filter((v) => !v.sealed);
  const filteredGoodies = GOODIES_CATALOG.filter((g) => g.shelf === goodieShelf);

  const printableCandidates = [
    state.currentDisplay,
    ...unsealedCards.map((u) => u.card),
    ...state.agents.map((a) => a.latestCard),
  ];

  const renderOverlay = (node: ReactNode) => {
    const host =
      typeof document !== 'undefined'
        ? document.getElementById('xingwu-overlay-root')
        : null;
    return host ? createPortal(node, host) : node;
  };

  const handleCopyHandle = () => {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      state.myHandle
    ) {
      navigator.clipboard.writeText(state.myHandle).catch(() => {});
    }
    toast.success('已复制星坞 ID');
  };

  const presentFrame = (
    card: EditorialCardSpec,
    sourceMeta: {
      title: string;
      curator: string;
      story: string;
      venueOrMeta: string;
    },
    successTitle: string,
  ) => {
    onOpenPreview({
      card,
      actionLabel: '长按显影至背屏',
      alreadyPresented: card.id === currentDisplay.id,
      onCommit: (committed) => {
        const ok = setCurrentDisplay(committed, {
          kind: 'vault',
          title: sourceMeta.title,
          curator: sourceMeta.curator,
          story: sourceMeta.story,
          venueOrMeta: sourceMeta.venueOrMeta,
        });
        if (!ok && state.activeScreening) {
          toast.error(`「${state.activeScreening.title}」同屏锁定中`, {
            description: '请先在 LIVE 页完成或提前离场后再切换画面。',
          });
          return false;
        }
        toast.success(successTitle, {
          description: '画面已停驻在背屏。',
        });
        return true;
      },
    });
  };

  const handleBuyGoodie = (item: GoodieItem) => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    if (item.actionType === 'physical_print') {
      setPrintGoodie(item);
      return;
    }
    const res = buyGoodie(item);
    if (!res.ok) {
      toast.error(res.reason ?? '兑换未能完成');
      return;
    }
    if (res.newVaultCard) {
      toast.success(`已请回「${item.title}」`, {
        description: '轻触即可在暗房中显影揭晓专属编号。',
      });
      onOpenUnseal(res.newVaultCard);
    } else {
      toast.success(`已开启「${item.title}」`);
    }
  };

  const handleShareVaultCard = async (vc: VaultCard) => {
    const cardUrl = await renderEditorialCard(vc.card);
    const posterUrl = await renderSharePoster(vc.card, cardUrl);
    setSharePosterUrl(posterUrl);
  };

  const renderLoginPrompt = (title: string, desc: string) => (
    <div className="py-10 px-4 text-center space-y-3 u-surface bg-card/55">
      <p className="font-editorial text-base font-semibold text-foreground">
        {title}
      </p>
      <p className="text-xs text-soft-2 leading-relaxed max-w-[240px] mx-auto">
        {desc}
      </p>
      <button
        type="button"
        onClick={onRequireLogin}
        className="px-5 py-2 u-btn-primary bg-foreground text-background text-xs font-medium"
      >
        登录 / 注册星坞
      </button>
    </div>
  );

  return (
    <div className="px-4 pt-4 pb-24 space-y-6">
      {/* Masthead & Profile Summary */}
      {authenticated ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={`${import.meta.env.BASE_URL}editorial/fan_portrait_1.jpg`}
                alt="个人头像"
                className="w-12 h-12 u-media-frame object-cover shrink-0"
              />
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={handleCopyHandle}
                  className="inline-flex items-center gap-1.5 max-w-full text-left group"
                >
                  <h1 className="font-editorial text-xl font-bold text-foreground truncate">
                    {state.myHandle || '星河小筑'}
                  </h1>
                  <Copy className="w-3 h-3 shrink-0 text-soft-3 group-hover:text-foreground transition-colors" />
                </button>
                {accountLabel && (
                  <p className="mt-0.5 font-mono text-[10.5px] text-soft-3 truncate">
                    {accountLabel}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openDeviceSheet}
                aria-label="设备管理"
                className="relative w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
              >
                <Smartphone className="w-4 h-4" />
                {state.boundDevice && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-signal-red"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={openSettingsSheet}
                aria-label="打开偏好设置"
                className="w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 py-3 hairline-fade-t hairline-fade-b text-center">
            <button
              type="button"
              onClick={() => setActiveSection('archive')}
              className="py-0.5 rounded-md hover:bg-foreground/[0.03] transition-colors"
            >
              <p className="font-editorial text-lg font-bold tabular-nums text-foreground">
                {unsealedCards.length}
              </p>
              <p className="text-[11px] text-soft-3 mt-0.5">典藏</p>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('stubs')}
              className="py-0.5 rounded-md hover:bg-foreground/[0.03] transition-colors"
            >
              <p className="font-editorial text-lg font-bold tabular-nums text-foreground">
                {state.stubs.length}
              </p>
              <p className="text-[11px] text-soft-3 mt-0.5">票根</p>
            </button>
            <button
              type="button"
              onClick={onGoToResonate}
              className="py-0.5 rounded-md hover:bg-foreground/[0.03] transition-colors"
            >
              <p className="font-editorial text-lg font-bold tabular-nums text-foreground">
                {state.friends.length}
              </p>
              <p className="text-[11px] text-soft-3 mt-0.5">同好</p>
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="py-0.5 rounded-md hover:bg-foreground/[0.03] transition-colors"
            >
              <p className="font-editorial text-lg font-bold tabular-nums text-signal-red">
                {state.balance}
              </p>
              <p className="text-[11px] text-soft-3 mt-0.5 inline-flex items-center justify-center gap-0.5">
                <span>星点</span>
                <ChevronRight className="w-2.5 h-2.5" />
              </p>
            </button>
          </div>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-editorial text-xl font-bold text-foreground">
              私人馆藏
            </h1>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openDeviceSheet}
                aria-label="设备管理"
                className="relative w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
              >
                <Smartphone className="w-4 h-4" />
                {state.boundDevice && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-signal-red"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={openSettingsSheet}
                aria-label="打开偏好设置"
                className="w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="py-5 px-4 text-center space-y-3 hairline-fade-t hairline-fade-b">
            <p className="font-editorial text-base font-semibold text-foreground">
              {isCinema ? '建立你的私人片库与观影档案' : '建立你的私人画册与暗房档案'}
            </p>
            <p className="text-xs text-soft-2 leading-relaxed max-w-[260px] mx-auto">
              登录后珍藏限定编号小卡、纪念票根，并用星点兑换盲盒与美术棉纸实体印制。
            </p>
            <button
              type="button"
              onClick={onRequireLogin}
              className="px-6 py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium"
            >
              登录 / 注册星坞
            </button>
          </div>
        </section>
      )}

      {/* 3-View Archive / Stubs / Redeem Switcher */}
      <div className="u-segmented">
        {[
          {
            id: 'archive' as const,
            label: isCinema ? '私人片库' : '典藏画册',
            hasDot: authenticated && sealedBoxes.length > 0,
          },
          {
            id: 'stubs' as const,
            label:
              authenticated && state.stubs.length > 0
                ? `票夹 (${state.stubs.length})`
                : '票夹',
            hasDot: false,
          },
          {
            id: 'redeem' as const,
            label: '星点礼遇',
            hasDot: false,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-active={activeSection === tab.id ? 'true' : 'false'}
            onClick={() => setActiveSection(tab.id)}
            className="u-seg-tab inline-flex items-center justify-center gap-1.5"
          >
            <span>{tab.label}</span>
            {tab.hasDot && (
              <span
                aria-label="有待显影盲盒"
                className="w-1.5 h-1.5 rounded-full bg-signal-red"
              />
            )}
          </button>
        ))}
      </div>

      {/* Section 1: 典藏画册 / 私人片库 */}
      {activeSection === 'archive' && (
        <section className="space-y-5">
          {!authenticated ? (
            renderLoginPrompt(
              isCinema ? '登录后查看私人片库' : '登录后查看典藏画册',
              '开启限定盲盒或印制的珍藏编号画幅都会留驻在这里。',
            )
          ) : (
            <>
              {sealedBoxes.length > 0 && (
                <div className="space-y-2.5">
                  {sealedBoxes.map((box) => (
                    <button
                      key={box.id}
                      type="button"
                      onClick={() => onOpenUnseal(box)}
                      className="w-full u-surface bg-[#0B0B0B] text-[#F5F5F3] p-3.5 flex items-center justify-between gap-3 shadow-md text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 aspect-[5/7] u-media-frame bg-[#181818] border border-white/20 flex items-center justify-center shrink-0">
                          <Gift className="w-4 h-4 text-signal-red" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-[9.5px] tracking-[0.18em] text-signal-red uppercase">
                            待显影暗房封缄
                          </span>
                          <h3 className="font-editorial text-sm font-semibold mt-0.5 truncate">
                            {box.seriesTitle}
                          </h3>
                          <p className="text-[11px] text-[#F5F5F3]/60 mt-0.5 truncate">
                            {box.creatorLabel} · 长按揭晓编号
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 px-3 py-1.5 u-btn-primary bg-[#F5F5F3] text-[#080808] text-xs font-medium">
                        轻触显影
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {unsealedCards.length === 0 ? (
                <div className="py-10 text-center space-y-3 u-surface bg-card/55">
                  <p className="text-sm text-soft-2">还没有已揭晓的典藏画幅</p>
                  <button
                    type="button"
                    onClick={() => setActiveSection('redeem')}
                    className="px-4 py-2 u-btn-ghost text-xs font-medium text-foreground"
                  >
                    去星点礼遇挑一枚盲盒
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-5">
                  {unsealedCards.map((vc) => (
                    <button
                      key={vc.id}
                      type="button"
                      onClick={() => {
                        setSharePosterUrl(null);
                        setSelectedVaultCard(vc);
                      }}
                      className="group text-left space-y-2 active:scale-[0.98] transition-transform"
                    >
                      <div className="relative aspect-[5/7] u-media-frame overflow-hidden bg-card">
                        <EditorialCardView
                          spec={vc.card}
                          className="w-full h-full"
                        />
                        <CardFinishOverlay rarity={vc.rarity} animated={false} />
                        {vc.swappable && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-[2px] bg-signal-red text-white text-[9.5px] font-medium shadow-sm">
                            可互换
                          </span>
                        )}
                      </div>
                      <div className="px-0.5 space-y-0.5">
                        <p className="font-editorial text-[13px] font-semibold text-foreground leading-snug line-clamp-1">
                          {vc.card.headline}
                        </p>
                        <p className="font-mono text-[10px] text-soft-3 truncate">
                          {vc.serial ?? '典藏版'}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Section 2: 票夹 */}
      {activeSection === 'stubs' && (
        <section className="space-y-4">
          {!authenticated ? (
            renderLoginPrompt(
              isCinema ? '登录后查看观影票夹' : '登录后查看电子票夹',
              '参与限时同屏放映后，专属编号纪念票根会自动收藏于此。',
            )
          ) : state.stubs.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3 u-surface bg-card/55">
              <Ticket className="w-7 h-7 text-soft-3 mx-auto" />
              <p className="font-editorial text-base font-semibold text-foreground">
                票夹里还没有纪念票根
              </p>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[240px] mx-auto">
                去「同频」加入或发起一场限时同屏放映，即可领取唯一编号票根。
              </p>
              <button
                type="button"
                onClick={onGoToResonate}
                className="px-5 py-2 u-btn-primary bg-foreground text-background text-xs font-medium"
              >
                去同频看看放映
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {state.stubs.map((stub) => (
                <button
                  key={stub.id}
                  type="button"
                  onClick={() =>
                    presentFrame(
                      stub.card,
                      {
                        title: stub.eventName,
                        curator: stub.venueOrScene,
                        story:
                          stub.card.editorialNote ||
                          stub.card.subline ||
                          `纪念票根 · NO.${String(stub.participantNumber).padStart(4, '0')}`,
                        venueOrMeta: stub.dateLabel,
                      },
                      `已显影「${stub.eventName}」`,
                    )
                  }
                  className="w-full u-surface overflow-hidden text-left active:scale-[0.99] transition-transform"
                >
                  <div
                    className={`px-3.5 py-2 bg-secondary border-b border-dashed ${
                      isCinema ? 'border-signal-red/40' : 'border-foreground/20'
                    } flex items-center justify-between`}
                  >
                    <span className="font-mono text-[10px] font-bold tracking-wider text-signal-red">
                      NO. {String(stub.participantNumber).padStart(4, '0')}
                    </span>
                    <span className="font-mono text-[10px] text-soft-3">
                      {stub.dateLabel}
                    </span>
                  </div>
                  <div className="p-3.5 flex items-center gap-3.5">
                    <div className="w-14 aspect-[5/7] u-media-frame overflow-hidden shrink-0">
                      <EditorialCardView
                        spec={stub.card}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-editorial text-sm font-semibold text-foreground line-clamp-2">
                        {stub.eventName}
                      </h3>
                      <p className="text-[11px] text-soft-3 truncate">
                        {stub.venueOrScene}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1.5 u-btn-ghost text-[11px] font-medium text-foreground">
                      显影预览
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Section 3: 星点礼遇 */}
      {activeSection === 'redeem' && (
        <section className="space-y-4">
          {authenticated && (
            <div className="px-3.5 py-2.5 u-surface bg-card/75 flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-soft-3">可用星点</span>
                <span className="font-mono text-base font-bold text-signal-red tabular-nums">
                  {state.balance}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="text-xs text-soft-2 hover:text-foreground inline-flex items-center gap-0.5 transition-colors"
              >
                <span>收支明细</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {SHELF_TABS.map((shelf) => {
              const selected = goodieShelf === shelf.id;
              return (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => setGoodieShelf(shelf.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-foreground text-background'
                      : 'bg-secondary/75 text-soft-2 hover:text-foreground'
                  }`}
                >
                  {shelf.label}
                </button>
              );
            })}
          </div>

          <div>
            {filteredGoodies.map((item) => (
              <div
                key={item.id}
                className="py-3.5 hairline-fade-b flex items-center gap-3.5"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-14 aspect-[5/7] u-media-frame object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] tracking-wider text-signal-red">
                      {item.badge}
                    </span>
                    <span className="font-mono text-[10px] text-soft-2 tabular-nums">
                      {item.pricePoints} 星点
                    </span>
                  </div>
                  <h3 className="font-editorial text-sm font-semibold text-foreground truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-soft-3 line-clamp-2 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBuyGoodie(item)}
                  className="shrink-0 px-3 py-1.5 u-btn-primary bg-foreground text-background text-xs font-medium"
                >
                  {item.actionType === 'physical_print' ? '选图印制' : '请回'}
                </button>
              </div>
            ))}
          </div>

          {goodieShelf === 'physical' &&
            authenticated &&
            state.physicalOrders.length > 0 && (
              <div className="p-3.5 u-surface bg-card/65 space-y-2">
                <p className="text-xs font-medium text-foreground">
                  实体印制排期
                </p>
                <div className="space-y-1.5">
                  {state.physicalOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between text-xs gap-2"
                    >
                      <span className="text-soft-2 truncate">
                        {ord.productTitle}（{ord.cardHeadline}）
                      </span>
                      <span className="shrink-0 text-pine-accent font-medium">
                        {ord.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </section>
      )}

      {/* Vault Card Detail Sheet */}
      {selectedVaultCard &&
        renderOverlay(
          <div
            onClick={() => setSelectedVaultCard(null)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[90%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-signal-red truncate">
                    {selectedVaultCard.seriesTitle} · {selectedVaultCard.serial}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">
                    {selectedVaultCard.card.headline}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVaultCard(null)}
                  aria-label="关闭小卡"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {sharePosterUrl ? (
                <div className="space-y-3">
                  <div className="u-media-frame overflow-hidden max-w-[270px] mx-auto">
                    <img
                      src={sharePosterUrl}
                      alt="分享画报"
                      className="w-full h-auto block"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSharePosterUrl(null)}
                      className="py-3 u-btn-ghost text-foreground text-xs font-medium"
                    >
                      返回典藏卡面
                    </button>
                    <a
                      href={sharePosterUrl}
                      download={`xingwu-card-${selectedVaultCard.id}.png`}
                      className="py-3 u-btn-primary bg-foreground text-background text-center text-xs font-medium"
                    >
                      保存珍藏画报
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative w-56 mx-auto aspect-[5/7] u-media-frame overflow-hidden shadow-lg">
                    <EditorialCardView
                      spec={selectedVaultCard.card}
                      className="w-full h-full"
                    />
                    <CardFinishOverlay
                      rarity={selectedVaultCard.rarity}
                      animated
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const vc = selectedVaultCard;
                      setSelectedVaultCard(null);
                      presentFrame(
                        vc.card,
                        {
                          title: `${vc.seriesTitle} · ${vc.serial}`,
                          curator: vc.creatorLabel,
                          story:
                            vc.card.editorialNote ||
                            vc.card.subline ||
                            '来自私人馆藏的珍藏编号画幅。',
                          venueOrMeta: '私人典藏',
                        },
                        `已显影「${vc.card.headline}」`,
                      );
                    }}
                    className="w-full py-3.5 u-btn-primary bg-foreground text-background text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-signal-red" />
                    <span>显影预览</span>
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleShareVaultCard(selectedVaultCard)}
                      className="py-2.5 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>生成画报</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleCardSwapFlag(selectedVaultCard.id);
                        setSelectedVaultCard({
                          ...selectedVaultCard,
                          swappable: !selectedVaultCard.swappable,
                        });
                        toast.success(
                          selectedVaultCard.swappable
                            ? '已取消互换标记'
                            : '已放入「同频 → 好物流转」等待互换',
                        );
                      }}
                      className="py-2.5 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>
                        {selectedVaultCard.swappable ? '取消互换' : '标记互换'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const phys = GOODIES_CATALOG.find(
                          (g) => g.actionType === 'physical_print',
                        );
                        if (phys) {
                          const res = buyGoodie(phys, selectedVaultCard.card);
                          if (res.ok) {
                            setSelectedVaultCard(null);
                            toast.success(`已提交「${phys.title}」印制`, {
                              description: '将在 3 日内使用进口美术棉纸寄出。',
                            });
                          } else {
                            toast.error(res.reason ?? '星点不足');
                          }
                        }
                      }}
                      className="py-2.5 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>印成实体</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>,
        )}

      {/* Physical Print Selector Modal */}
      {printGoodie &&
        renderOverlay(
          <div
            onClick={() => setPrintGoodie(null)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.14em] text-signal-red">
                    实体印制 · {printGoodie.pricePoints} 星点
                  </p>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">
                    选择一页印成「{printGoodie.title}」
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPrintGoodie(null)}
                  aria-label="关闭实体定制"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                {printableCandidates.map((card, idx) => (
                  <button
                    key={`${card.id}-${idx}`}
                    type="button"
                    onClick={() => {
                      const res = buyGoodie(printGoodie, card);
                      if (res.ok) {
                        setPrintGoodie(null);
                        toast.success(`已安排印制「${card.headline}」`, {
                          description: '可在「星点礼遇 → 实体印制」查看排期。',
                        });
                      } else {
                        toast.error(res.reason ?? '星点不足');
                      }
                    }}
                    className="text-left space-y-1.5 active:scale-[0.97] transition-transform"
                  >
                    <div className="aspect-[5/7] u-media-frame overflow-hidden bg-card">
                      <EditorialCardView spec={card} className="w-full h-full" />
                    </div>
                    <p className="font-editorial text-[11px] font-medium text-foreground truncate px-0.5">
                      {card.headline}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>,
        )}

      {/* 星点收支明细 Ledger Modal */}
      {historyOpen &&
        renderOverlay(
          <div
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[85%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-signal-red">
                    星点收支明细
                  </p>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">
                    当前可用 · {state.balance} 星点
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  aria-label="关闭明细"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                {state.activities.map((act) => (
                  <div
                    key={act.id}
                    className="py-3 hairline-fade-b flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {act.title}
                      </p>
                      <p className="text-xs text-soft-3 mt-0.5">
                        {act.detail} · {act.timestamp}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold shrink-0 tabular-nums ${
                        act.kind === 'gift_in'
                          ? 'text-pine-accent'
                          : 'text-signal-red'
                      }`}
                    >
                      {act.kind === 'gift_in' ? `+${act.amount}` : `-${act.amount}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>,
        )}

      {/* 设备管理 Sheet */}
      {deviceOpen &&
        renderOverlay(
          <div
            onClick={closeDeviceSheet}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-signal-red">
                    随身背屏硬件
                  </p>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">
                    设备与密钥管理
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeDeviceSheet}
                  aria-label="关闭设备管理"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {pairPhase !== 'idle' || !state.boundDevice ? (
                <div className="u-surface bg-card/75 p-5 space-y-4">
                  {pairPhase === 'idle' ? (
                    <>
                      <div className="text-center space-y-1.5">
                        <div className="w-12 h-12 rounded-2xl mx-auto bg-secondary flex items-center justify-center">
                          <Smartphone className="w-5 h-5 text-signal-red" />
                        </div>
                        <p className="font-editorial text-base font-semibold text-foreground pt-1">
                          配对星坞随身背屏
                        </p>
                        <p className="text-xs text-soft-2 leading-relaxed">
                          绑定硬件识别号与本地验证公钥，用于画幅写入校验与同屏签名。
                        </p>
                      </div>

                      <div className="space-y-2.5 p-3.5 rounded-lg bg-secondary/70">
                        {[
                          '将随身纸墨背屏平整贴合至手机背面',
                          '轻触下方按钮开始近场贴近识别',
                          '校验设备识别号并生成本地验证公钥',
                        ].map((step, i) => (
                          <div key={step} className="flex items-start gap-2.5">
                            <span className="w-4.5 h-4.5 rounded-full bg-foreground text-background font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span className="text-xs text-soft-2 leading-relaxed">
                              {step}
                            </span>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={startDevicePairing}
                        className="w-full py-3 u-btn-primary bg-foreground text-background text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-signal-red" />
                        <span>开始贴近配对</span>
                      </button>
                    </>
                  ) : (
                    <div className="py-8 flex flex-col items-center text-center space-y-4">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border border-signal-red/40 animate-ping"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-2 rounded-full border border-signal-red/60 animate-pulse"
                        />
                        <div className="relative w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                          <KeyRound className="w-4 h-4 text-signal-red" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="font-editorial text-base font-semibold text-foreground">
                          {pairPhase === 'scanning'
                            ? '正在贴近感应硬件…'
                            : '正在校验识别号与硬件密钥…'}
                        </p>
                        <p className="text-xs text-soft-3">
                          保持背屏贴合手机背面片刻
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Hardware Identity */}
                  <div className="u-surface bg-card/75 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                        <Smartphone className="w-4.5 h-4.5 text-signal-red" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {state.boundDevice.modelLabel}
                        </p>
                        <p className="font-mono text-[10.5px] text-soft-3 mt-0.5 truncate">
                          固件 {state.boundDevice.firmware} · 绑定于{' '}
                          {formatBindDate(state.boundDevice.boundAt)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-signal-red/12 text-signal-red text-[10.5px] font-medium">
                      已绑定
                    </span>
                  </div>

                  {/* Device ID Card */}
                  <div className="u-surface bg-card/75 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-foreground">
                        设备识别号
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyTextWithToast(
                            state.boundDevice!.deviceId,
                            '设备识别号',
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-soft-2 hover:text-foreground transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>复制</span>
                      </button>
                    </div>
                    <div className="px-3 py-2.5 rounded-md bg-secondary/80 font-mono text-xs text-foreground tracking-wider break-all">
                      {state.boundDevice.deviceId}
                    </div>
                  </div>

                  {/* Hardware Verification Key Card */}
                  <div className="u-surface bg-card/75 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                        <KeyRound className="w-3.5 h-3.5 text-signal-red" />
                        <span>设备验证密钥</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowFullKey((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] text-soft-2 hover:text-foreground transition-colors"
                      >
                        {showFullKey ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>收起</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>显示完整</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="px-3 py-2.5 rounded-md bg-secondary/80 font-mono text-[11.5px] text-foreground break-all leading-relaxed">
                      {showFullKey
                        ? state.boundDevice.publicKey
                        : maskPublicKey(state.boundDevice.publicKey)}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyTextWithToast(
                            state.boundDevice!.publicKey,
                            '设备验证公钥',
                          )
                        }
                        className="py-2 u-btn-ghost text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制公钥</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = rotateDeviceKey();
                          if (next) {
                            toast.success('已更新设备验证密钥');
                          }
                        }}
                        className="py-2 u-btn-ghost text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>轮换密钥</span>
                      </button>
                    </div>
                  </div>

                  {/* Re-pair & Unbind Actions */}
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={startDevicePairing}
                      className="px-3.5 py-2 u-btn-ghost text-xs font-medium text-foreground"
                    >
                      重新配对
                    </button>

                    {confirmUnbind ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmUnbind(false)}
                          className="px-3 py-2 u-btn-ghost text-xs text-soft-2"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            unbindHardwareDevice();
                            setConfirmUnbind(false);
                            toast.info('已解除设备绑定');
                          }}
                          className="px-3 py-2 rounded-md bg-signal-red text-white text-xs font-medium"
                        >
                          确认解绑
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmUnbind(true)}
                        className="px-3.5 py-2 u-btn-ghost text-xs font-medium text-signal-red hover:bg-signal-red/10"
                      >
                        解除绑定
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>,
        )}

      {/* 偏好设置 Sheet (主页 / 用户协议 / 隐私政策 / 注销确认) */}
      {settingsOpen &&
        renderOverlay(
          <div
            onClick={closeSettingsSheet}
            className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[448px] max-h-[86%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-2 animate-in slide-in-from-bottom duration-200"
            >
              {settingsView === 'main' && (
                <>
                  <div className="flex items-center justify-between pb-2">
                    <h3 className="font-editorial text-lg font-semibold text-foreground">
                      偏好与账号
                    </h3>
                    <button
                      type="button"
                      onClick={closeSettingsSheet}
                      aria-label="关闭设置"
                      className="w-8 h-8 u-icon-btn text-soft-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      {theme === 'light' ? (
                        <Sun className="w-4 h-4 text-foreground" />
                      ) : (
                        <Moon className="w-4 h-4 text-foreground" />
                      )}
                      <div>
                        <p className="text-sm font-medium">外观画风</p>
                        <p className="text-xs text-soft-3">
                          {theme === 'light'
                            ? '当前：纯白画册日间'
                            : '当前：秀场暗房夜场'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-signal-red">
                      切换
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      closeSettingsSheet();
                      onReplayOnboarding();
                    }}
                    className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <RotateCcw className="w-4 h-4 text-soft-2" />
                      <div>
                        <p className="text-sm font-medium">重温开场与主场选择</p>
                        <p className="text-xs text-soft-3">
                          重新挑选你的主场星域并重温首次显影
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-soft-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsView('tos')}
                    className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-soft-2" />
                      <span className="text-sm font-medium">用户服务协议</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-soft-3" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettingsView('privacy')}
                    className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-soft-2" />
                      <span className="text-sm font-medium">隐私政策</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-soft-3" />
                  </button>

                  <div className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left">
                    <span className="text-sm font-medium">版本信息</span>
                    <span className="font-mono text-xs text-soft-3">
                      星坞 v2.0
                    </span>
                  </div>

                  {authenticated && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          closeSettingsSheet();
                          onLogout();
                        }}
                        className="w-full py-3.5 hairline-fade-b flex items-center gap-3 text-left text-foreground"
                      >
                        <LogOut className="w-4 h-4 text-soft-2" />
                        <span className="text-sm font-medium">退出当前账号</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSettingsView('delete')}
                        className="w-full py-3.5 flex items-center gap-3 text-left text-signal-red"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-sm font-medium">注销账号</span>
                      </button>
                    </>
                  )}
                </>
              )}

              {settingsView === 'tos' && (
                <div className="space-y-4 pb-2">
                  <div className="flex items-center justify-between pb-2 hairline-fade-b">
                    <button
                      type="button"
                      onClick={() => setSettingsView('main')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-soft-2 hover:text-foreground"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>返回</span>
                    </button>
                    <h3 className="font-editorial text-base font-semibold text-foreground">
                      用户服务协议
                    </h3>
                    <button
                      type="button"
                      onClick={closeSettingsSheet}
                      aria-label="关闭设置"
                      className="w-8 h-8 u-icon-btn text-soft-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs text-soft-2 leading-relaxed">
                    <div>
                      <p className="font-editorial text-sm font-semibold text-foreground">
                        星坞用户服务协议
                      </p>
                      <p className="font-mono text-[10px] text-soft-3 mt-0.5">
                        更新日期：2026 年 11 月
                      </p>
                    </div>
                    <p>
                      欢迎使用星坞纸墨画幅空间与同屏放映服务。在使用本应用及相关随身纸墨背屏硬件服务前，请您仔细阅读并理解以下条款。
                    </p>
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">1. 服务内容</h4>
                      <p>
                        星坞为用户提供纸墨画幅显影、自发同屏放映组织与参与、同好私信交流及限定典藏馆藏展示服务。
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">
                        2. 星点心意规则
                      </h4>
                      <p>
                        用户通过完整参与同屏放映或日常互动获得的「星点」为平台内互动权益积分，仅可用于兑换应用内盲盒、扩展席位与实体美术棉纸印制服务，不具备现金价值，亦不支持兑换法币或私下转让交易。
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">
                        3. 内容与社区规范
                      </h4>
                      <p>
                        用户在自制画幅、自建放映厅及纸条留言中上传、发布的图文内容应遵守国家法律法规及社会公序良俗，严禁发布侵权、违法或恶意内容。
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {settingsView === 'privacy' && (
                <div className="space-y-4 pb-2">
                  <div className="flex items-center justify-between pb-2 hairline-fade-b">
                    <button
                      type="button"
                      onClick={() => setSettingsView('main')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-soft-2 hover:text-foreground"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>返回</span>
                    </button>
                    <h3 className="font-editorial text-base font-semibold text-foreground">
                      隐私政策
                    </h3>
                    <button
                      type="button"
                      onClick={closeSettingsSheet}
                      aria-label="关闭设置"
                      className="w-8 h-8 u-icon-btn text-soft-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs text-soft-2 leading-relaxed">
                    <div>
                      <p className="font-editorial text-sm font-semibold text-foreground">
                        星坞隐私保护政策
                      </p>
                      <p className="font-mono text-[10px] text-soft-3 mt-0.5">
                        生效日期：2026 年 11 月
                      </p>
                    </div>
                    <p>
                      星坞高度重视您的个人信息与隐私安全。本政策旨在说明我们在您使用随身纸墨画幅及社区互动服务时如何收集、使用及保护您的信息。
                    </p>
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">
                        1. 我们收集的信息
                      </h4>
                      <p>
                        • 账号标识：您通过手机号、微信或 Apple ID 登录时提供的脱敏标识与中继邮箱。
                        <br />
                        • 设备信息：您主动绑定随身纸墨背屏时的设备识别号与本地验证公钥，仅用于近场写入校验。
                        <br />
                        • 本地创作内容：您在相册自制中裁剪的图片、版式文字及个人星域偏好。
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-medium text-foreground">
                        2. 本地处理与数据控制
                      </h4>
                      <p>
                        纸墨抖动转换与画幅排版默认在您的设备本地完成。您可随时在「设备与密钥管理」中解除硬件绑定，或在「偏好与账号」中退出或注销账号以清除本机缓存的星点、密钥及个人数据。
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {settingsView === 'delete' && (
                <div className="space-y-4 py-1">
                  <div className="flex items-center gap-2.5 text-signal-red">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <h3 className="font-editorial text-base font-semibold">
                      确认注销账号？
                    </h3>
                  </div>
                  <p className="text-xs text-soft-2 leading-relaxed">
                    注销后将退出当前账号，并清除本机缓存的星点、已绑定设备密钥与个人偏好设置，此操作不可恢复。
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSettingsView('main')}
                      className="py-2.5 u-btn-ghost text-xs font-medium text-foreground"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeSettingsSheet();
                        onLogout();
                        toast.success('账号已注销');
                      }}
                      className="py-2.5 rounded-md bg-signal-red text-white text-xs font-semibold"
                    >
                      确认注销
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
        )}
    </div>
  );
}
