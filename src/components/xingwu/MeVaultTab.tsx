import { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Gift,
  LogOut,
  Moon,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
  Ticket,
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
  buyGoodie,
  setCurrentDisplay,
  setShellPaired,
  toggleCardSwapFlag,
  type XingwuState,
} from '../../data/xingwuStore';
import { renderEditorialCard, renderSharePoster, type EditorialCardSpec } from '../../lib/editorialCanvas';
import { CardFinishOverlay } from './CardFinishOverlay';
import { EditorialCardView } from './EditorialCardView';
import { NowMiniTrigger, UniverseSectionHeader } from './UniverseChrome';

interface MeVaultTabProps {
  state: XingwuState;
  authenticated: boolean;
  userDisplayName: string | null;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRequireLogin: () => void;
  onLogout: () => void;
  onOpenUnseal: (card: VaultCard) => void;
  onOpenNowSheet: () => void;
  onReplayOnboarding: () => void;
}

export function MeVaultTab({
  state,
  authenticated,
  userDisplayName,
  activeUniverse,
  currentDisplay,
  unseenCount,
  theme,
  onToggleTheme,
  onRequireLogin,
  onLogout,
  onOpenUnseal,
  onOpenNowSheet,
  onReplayOnboarding,
}: MeVaultTabProps) {
  const [goodieShelf, setGoodieShelf] = useState<'agent' | 'digital' | 'physical'>('digital');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedVaultCard, setSelectedVaultCard] = useState<VaultCard | null>(null);
  const [printGoodie, setPrintGoodie] = useState<GoodieItem | null>(null);
  const [sharePosterUrl, setSharePosterUrl] = useState<string | null>(null);

  const isCinema = activeUniverse === 'cinema';
  const sealedBoxes = state.vault.filter((v) => v.sealed);
  const unsealedCards = state.vault.filter((v) => !v.sealed);
  const filteredGoodies = GOODIES_CATALOG.filter((g) => g.shelf === goodieShelf);

  const printableCandidates = [
    state.currentDisplay,
    ...unsealedCards.map((u) => u.card),
    ...state.agents.map((a) => a.latestCard),
  ];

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

  return (
    <div className="px-4 pt-5 pb-24 space-y-8">
      {/* Unboxed Stark Editorial Profile Header */}
      {authenticated ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={`${import.meta.env.BASE_URL}editorial/fan_portrait_1.jpg`}
                alt="个人头像"
                className="w-13 h-13 u-media-frame object-cover shrink-0"
              />
              <div className="min-w-0">
                <h1 className="font-editorial text-xl font-bold text-foreground truncate">
                  {userDisplayName || '星野漫游'}
                </h1>
                <p className="font-mono text-[10px] text-soft-3 mt-0.5 tracking-wider truncate">
                  ID · {state.myHandle}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <NowMiniTrigger
                currentDisplay={currentDisplay}
                unseenCount={unseenCount}
                onOpen={onOpenNowSheet}
              />
              <button
                onClick={() => setHistoryOpen(true)}
                className="h-8 px-2.5 u-btn-ghost flex items-center gap-1 text-right hover:bg-soft-2 transition-colors"
              >
                <span className="editorial-kicker text-soft-3">PT</span>
                <span className="font-mono text-xs font-bold text-signal-red tabular-nums">
                  {state.balance}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 py-3 hairline-fade-t hairline-fade-b text-center">
            <div>
              <p className="font-editorial text-lg font-bold">{unsealedCards.length}</p>
              <p className="editorial-kicker text-soft-3 mt-0.5">{isCinema ? 'REELS' : 'COLLECTION'}</p>
            </div>
            <div>
              <p className="font-editorial text-lg font-bold">{state.stubs.length}</p>
              <p className="editorial-kicker text-soft-3 mt-0.5">{isCinema ? 'TICKETS' : 'STUBS'}</p>
            </div>
            <div>
              <p className="font-editorial text-lg font-bold">{state.friends.length}</p>
              <p className="editorial-kicker text-soft-3 mt-0.5">FRIENDS</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="py-5 text-center space-y-3 hairline-fade-b">
          <div className="flex items-center justify-between">
            <p className="editorial-kicker text-signal-red">PRIVATE VAULT</p>
            <NowMiniTrigger
              currentDisplay={currentDisplay}
              unseenCount={unseenCount}
              onOpen={onOpenNowSheet}
            />
          </div>
          <h1 className="font-editorial text-xl font-bold">{isCinema ? '你的私人片库与观影档案' : '你的私人画册与暗房档案'}</h1>
          <p className="text-xs text-soft-2 leading-relaxed max-w-[260px] mx-auto">
            登录后珍藏限定编号小卡、演出电子票根，并在好物馆印制美术馆级实体纪念品。
          </p>
          <button
            onClick={onRequireLogin}
            className="px-6 py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
          >
            登录 / 注册星坞
          </button>
        </section>
      )}

      {/* 珍藏卡册与盲盒 */}
      {authenticated && (
        <section className="space-y-3">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="01"
            kicker={isCinema ? 'FILM ARCHIVE' : 'COLLECTORS ARCHIVE'}
            title={isCinema ? '私人片库' : '珍藏卡册'}
            rightMeta={
              sealedBoxes.length > 0 ? `${sealedBoxes.length} UNSEALED` : undefined
            }
          />

          {sealedBoxes.map((box) => (
            <button
              key={box.id}
              onClick={() => onOpenUnseal(box)}
              className="w-full u-surface bg-[#0B0B0B] text-[#F5F5F3] p-3.5 flex items-center justify-between gap-3 shadow-md text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 aspect-[5/7] u-media-frame bg-[#181818] border border-white/20 flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4 text-signal-red" />
                </div>
                <div>
                  <span className="font-mono text-[9.5px] tracking-[0.18em] text-signal-red uppercase">
                    DARKROOM EDITION
                  </span>
                  <h3 className="font-editorial text-sm font-semibold mt-0.5">
                    {box.seriesTitle}
                  </h3>
                  <p className="text-[11px] text-[#F5F5F3]/55 mt-0.5">
                    {box.creatorLabel} · 长按唤醒显影
                  </p>
                </div>
              </div>
              <span className="shrink-0 px-3 py-1.5 u-btn-primary bg-[#F5F5F3] text-[#080808] text-xs font-medium">
                轻触显影
              </span>
            </button>
          ))}

          <div className="grid grid-cols-3 gap-2.5">
            {unsealedCards.map((vc) => (
              <button
                key={vc.id}
                onClick={() => {
                  setSharePosterUrl(null);
                  setSelectedVaultCard(vc);
                }}
                className="relative aspect-[5/7] u-media-frame overflow-hidden text-left active:scale-[0.97] transition-transform"
              >
                <EditorialCardView spec={vc.card} className="w-full h-full" />
                <CardFinishOverlay rarity={vc.rarity} animated={false} />
                <div
                  className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.62) 52%, rgba(8,8,8,0.94) 100%)',
                  }}
                />
                {vc.swappable && (
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-signal-red text-white font-mono text-[8px] uppercase">
                    SWAP
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-2 text-[#F5F5F3]">
                  <p className="font-editorial text-[11px] font-semibold truncate">
                    {vc.card.headline}
                  </p>
                  <p className="font-mono text-[8.5px] text-white/70 truncate mt-0.5">
                    {vc.serial ?? 'ARCHIVE'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* A24-style Archival Ticket Stubs */}
      {authenticated && state.stubs.length > 0 && (
        <section className="space-y-3">
          <UniverseSectionHeader
            universe={activeUniverse}
            indexLabel="02"
            kicker={isCinema ? 'SCREENING STUBS' : 'ARCHIVAL STUBS'}
            title={isCinema ? '观影票根' : '电子票根'}
            rightMeta={`${state.stubs.length} STUBS`}
          />

          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
            {state.stubs.map((stub) => (
              <button
                key={stub.id}
                onClick={() => {
                  setCurrentDisplay(stub.card);
                  onOpenNowSheet();
                  toast.success(`已重温纪念票根「${stub.eventName}」`);
                }}
                className="shrink-0 w-64 u-surface overflow-hidden text-left"
              >
                <div className={`px-3.5 py-2 bg-secondary border-b border-dashed ${isCinema ? 'border-signal-red/40' : 'border-foreground/25'} flex items-center justify-between`}>
                  <span className="font-mono text-[10px] font-bold tracking-wider text-signal-red">
                    NO. {String(stub.participantNumber).padStart(4, '0')}
                  </span>
                  <span className="font-mono text-[10px] text-soft-3">{stub.dateLabel}</span>
                </div>
                <div className="p-3 flex gap-3 items-center">
                  <div className="w-11 aspect-[5/7] rounded-[1px] overflow-hidden border border-border shrink-0">
                    <EditorialCardView spec={stub.card} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-editorial text-sm font-semibold line-clamp-2">
                      {stub.eventName}
                    </h3>
                    <p className="text-[11px] text-soft-3 mt-1 truncate">{stub.venueOrScene}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 星坞好物馆 */}
      <section className="space-y-3">
        <UniverseSectionHeader
          universe={activeUniverse}
          indexLabel="03"
          kicker={isCinema ? 'ARCHIVE EDITIONS' : 'ATELIER OBJECTS'}
          title={isCinema ? '影迷典藏馆' : '星坞好物馆'}
        />

        <div className="u-segmented">
          {[
            { id: 'digital', label: '限定盲盒' },
            { id: 'agent', label: '星灵进阶' },
            { id: 'physical', label: '实体定制' },
          ].map((s) => (
            <button
              key={s.id}
              data-active={goodieShelf === s.id ? 'true' : 'false'}
              onClick={() => setGoodieShelf(s.id as 'agent' | 'digital' | 'physical')}
              className="u-seg-tab"
            >
              {s.label}
            </button>
          ))}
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
                  <span className="editorial-kicker text-signal-red">{item.badge}</span>
                  <span className="font-mono text-[10px] text-soft-2 tabular-nums">
                    {item.pricePoints} 星点
                  </span>
                </div>
                <h3 className="font-editorial text-sm font-semibold text-foreground truncate">
                  {item.title}
                </h3>
                <p className="text-[11px] text-soft-3 line-clamp-1">{item.subtitle}</p>
              </div>
              <button
                onClick={() => handleBuyGoodie(item)}
                className="shrink-0 px-3 py-1.5 u-btn-primary bg-foreground text-background text-xs font-medium"
              >
                {item.actionType === 'physical_print' ? '选图印制' : '请回'}
              </button>
            </div>
          ))}
        </div>

        {authenticated && state.physicalOrders.length > 0 && (
          <div className="py-2.5 text-xs space-y-1 text-pine-accent">
            {state.physicalOrders.map((ord) => (
              <div key={ord.id} className="flex justify-between">
                <span className="truncate">
                  {ord.productTitle}（{ord.cardHeadline}）
                </span>
                <span className="shrink-0 ml-2 text-soft-3">{ord.status}</span>
              </div>
            ))}
          </div>
        )}

        <div className="py-3 border border-dashed border-foreground/20 u-card px-4 flex items-center justify-between gap-3">
          <div>
            <p className="editorial-kicker text-signal-red">UPCOMING PHASE 02</p>
            <p className="font-editorial text-sm font-semibold mt-0.5">
              演出门票礼遇 · 现场纪念联名画布
            </p>
          </div>
          <span className="font-mono text-[10px] text-soft-3 shrink-0">SOON</span>
        </div>
      </section>

      {/* 随身画布与偏好 */}
      <section className="space-y-1">
        <p className="editorial-kicker text-soft-3 pb-1">PREFERENCES</p>

        <div className="py-3.5 hairline-fade-b flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">随身纸墨画布</p>
            <p className="text-xs text-soft-3 mt-0.5">
              {state.shellPaired
                ? '已关联 · 无需打扰，像真纸一样长久停驻'
                : '尚未关联硬件 · 当前为纯净虚拟体验'}
            </p>
          </div>
          <button
            onClick={() => {
              setShellPaired(!state.shellPaired);
              toast.success(!state.shellPaired ? '已关联随身纸墨画布' : '已切换为纯虚拟浏览');
            }}
            className={`px-3 py-1 text-xs font-medium ${
              state.shellPaired
                ? 'u-btn-primary bg-foreground text-background'
                : 'u-btn-ghost text-foreground'
            }`}
          >
            {state.shellPaired ? '已关联' : '关联体验'}
          </button>
        </div>

        <button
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
                {theme === 'light' ? '当前：纯白画册日间' : '当前：秀场暗房夜场'}
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-signal-red uppercase">SWITCH</span>
        </button>

        <button
          onClick={onReplayOnboarding}
          className="w-full py-3.5 hairline-fade-b flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3">
            <RotateCcw className="w-4 h-4 text-soft-2" />
            <div>
              <p className="text-sm font-medium">重温星坞主场选择与首次显影</p>
              <p className="text-xs text-soft-3">切换初始主场星域并再次体验随身纸墨首次显影</p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-soft-3">REPLAY</span>
        </button>

        {authenticated && (
          <button
            onClick={onLogout}
            className="w-full py-3.5 flex items-center gap-3 text-left text-signal-red"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">退出当前账号</span>
          </button>
        )}
      </section>

      {/* Vault Card Detail Sheet */}
      {selectedVaultCard && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-[448px] max-h-[90%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">
                  {selectedVaultCard.seriesTitle} · {selectedVaultCard.serial}
                </p>
                <h3 className="font-editorial text-xl font-semibold">
                  {selectedVaultCard.card.headline}
                </h3>
              </div>
              <button
                onClick={() => setSelectedVaultCard(null)}
                aria-label="关闭小卡"
                className="w-8 h-8 u-icon-btn text-soft-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sharePosterUrl ? (
              <div className="space-y-3">
                <div className="u-media-frame overflow-hidden max-w-[270px] mx-auto">
                  <img src={sharePosterUrl} alt="分享画报" className="w-full h-auto block" />
                </div>
                <a
                  href={sharePosterUrl}
                  download={`xingwu-card-${selectedVaultCard.id}.png`}
                  className="block w-full py-3 u-btn-primary bg-foreground text-background text-center text-xs uppercase font-medium"
                >
                  保存珍藏画报
                </a>
              </div>
            ) : (
              <>
                <div className="relative w-52 mx-auto aspect-[5/7] u-media-frame overflow-hidden shadow-lg">
                  <EditorialCardView spec={selectedVaultCard.card} className="w-full h-full" />
                  <CardFinishOverlay rarity={selectedVaultCard.rarity} animated />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setCurrentDisplay(selectedVaultCard.card);
                      setSelectedVaultCard(null);
                      onOpenNowSheet();
                      toast.success(`已点亮「${selectedVaultCard.card.headline}」`);
                    }}
                    className="py-3 u-btn-primary bg-foreground text-background text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-signal-red" />
                    <span>点亮此刻</span>
                  </button>
                  <button
                    onClick={() => handleShareVaultCard(selectedVaultCard)}
                    className="py-3 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>生成画报</span>
                  </button>
                  <button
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
                    className="py-3 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>{selectedVaultCard.swappable ? '取消可互换' : '标记可互换'}</span>
                  </button>
                  <button
                    onClick={() => {
                      const phys = GOODIES_CATALOG.find((g) => g.actionType === 'physical_print');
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
                    className="py-3 u-btn-ghost text-foreground text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>印成实体</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Physical Print Selector Modal */}
      {printGoodie && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">
                  FINE PRINT · {printGoodie.pricePoints} 星点
                </p>
                <h3 className="font-editorial text-xl font-semibold">
                  选择一页印成「{printGoodie.title}」
                </h3>
              </div>
              <button
                onClick={() => setPrintGoodie(null)}
                aria-label="关闭实体定制"
                className="w-8 h-8 u-icon-btn text-soft-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {printableCandidates.map((card, idx) => (
                <button
                  key={`${card.id}-${idx}`}
                  onClick={() => {
                    const res = buyGoodie(printGoodie, card);
                    if (res.ok) {
                      setPrintGoodie(null);
                      toast.success(`已安排印制「${card.headline}」`, {
                        description: '可在「好物馆」下方查看排期进度。',
                      });
                    } else {
                      toast.error(res.reason ?? '星点不足');
                    }
                  }}
                  className="relative aspect-[5/7] u-media-frame overflow-hidden text-left active:scale-[0.97]"
                >
                  <EditorialCardView spec={card} className="w-full h-full" />
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.92) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-2 text-[#F5F5F3]">
                    <p className="font-editorial text-[11px] font-semibold truncate">
                      {card.headline}
                    </p>
                    <span className="font-mono text-[8.5px] text-signal-red inline-flex items-center gap-0.5">
                      <Check className="w-2.5 h-2.5" /> SELECT
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 心意明细 History Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[448px] max-h-[85%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">POINTS LEDGER</p>
                <h3 className="font-editorial text-xl font-semibold">
                  当前可用 · {state.balance} 星点
                </h3>
              </div>
              <button
                onClick={() => setHistoryOpen(false)}
                aria-label="关闭明细"
                className="w-8 h-8 u-icon-btn text-soft-2"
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
                    <p className="text-sm font-medium text-foreground truncate">{act.title}</p>
                    <p className="text-xs text-soft-3 mt-0.5">
                      {act.detail} · {act.timestamp}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 tabular-nums ${
                      act.kind === 'gift_in' ? 'text-pine-accent' : 'text-signal-red'
                    }`}
                  >
                    {act.kind === 'gift_in' ? `+${act.amount}` : `-${act.amount}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
