import { useState } from 'react';
import {
  ArrowLeftRight,
  Heart,
  Plus,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  FAN_GROUPS,
  LIVE_RESONANCES,
  SWAP_MARKET_CARDS,
  type FanGroup,
  type FriendSeed,
  type SwapMarketItem,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  createCustomResonance,
  executeCardSwap,
  joinResonance,
  sendCardToFriend,
  toggleCardSwapFlag,
  toggleGroupJoin,
  type XingwuState,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { CardFinishOverlay } from './CardFinishOverlay';
import { EditorialCardView } from './EditorialCardView';
import { NowMiniTrigger, UniverseSectionHeader } from './UniverseChrome';

interface ResonateTabProps {
  state: XingwuState;
  authenticated: boolean;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  onRequireLogin: () => void;
  onOpenTouchPair: () => void;
  onOpenNowSheet: () => void;
}

const DEFAULT_GROUP_BG = `${import.meta.env.BASE_URL}editorial/star_concert_stage.jpg`;

export function ResonateTab({
  state,
  authenticated,
  activeUniverse,
  currentDisplay,
  unseenCount,
  onRequireLogin,
  onOpenTouchPair,
  onOpenNowSheet,
}: ResonateTabProps) {
  const [subTab, setSubTab] = useState<'groups' | 'friends' | 'swap'>('groups');
  const [selectedGroup, setSelectedGroup] = useState<FanGroup | null>(null);
  const [giftTarget, setGiftTarget] = useState<FriendSeed | null>(null);
  const [giftNote, setGiftNote] = useState('');
  const [selectedGiftIdx, setSelectedGiftIdx] = useState(0);
  const [swapTarget, setSwapTarget] = useState<SwapMarketItem | null>(null);

  const [organizeOpen, setOrganizeOpen] = useState(false);
  const [orgTitle, setOrgTitle] = useState('');
  const [orgScene, setOrgScene] = useState('上海线下散场 / 周末夜');
  const [orgWindow, setOrgWindow] = useState('今晚 21:00 – 23:00');
  const [orgPool, setOrgPool] = useState(120);
  const [orgSubline, setOrgSubline] = useState('把同一个夜晚留成大家的共同纪念。');

  const filteredGroups = FAN_GROUPS.filter((g) => g.category === activeUniverse);
  const isCinema = activeUniverse === 'cinema';
  const allResonances = [...state.customResonances, ...LIVE_RESONANCES];

  const giftableCards: { label: string; card: EditorialCardSpec }[] = [
    { label: `此刻 · ${state.currentDisplay.headline}`, card: state.currentDisplay },
    ...state.agents.map((a) => ({ label: a.latestCard.headline, card: a.latestCard })),
    ...state.vault
      .filter((v) => !v.sealed)
      .map((v) => ({ label: v.card.headline, card: v.card })),
  ];

  const unsealedVault = state.vault.filter((v) => !v.sealed);
  const visibleMarket = SWAP_MARKET_CARDS.filter((m) => !state.swappedMarketIds.includes(m.id));

  const handleSendGift = () => {
    if (!giftTarget) return;
    const chosen = giftableCards[selectedGiftIdx]?.card ?? state.currentDisplay;
    sendCardToFriend(giftTarget.id, chosen, giftNote);
    toast.success(`已悄悄送给「${giftTarget.nickname}」`, {
      description: '对方打开「此刻 → 新收到」就能立刻点亮这张画面。',
    });
    setGiftTarget(null);
    setGiftNote('');
  };

  const handleConfirmSwap = (myCardId: string) => {
    if (!swapTarget) return;
    const ok = executeCardSwap(myCardId, swapTarget.id);
    if (ok) {
      toast.success(`互换成功！收获「${swapTarget.card.headline}」`, {
        description: `已放入「我的 → 珍藏卡册」并保留 ${swapTarget.serial} 编号。`,
      });
      setSwapTarget(null);
    }
  };

  const handleCreateResonance = () => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    if (!orgTitle.trim()) {
      toast.error('请为这次同频时刻起个名字');
      return;
    }
    const res = createCustomResonance({
      title: orgTitle.trim(),
      groupId: filteredGroups[0]?.id ?? FAN_GROUPS[0].id,
      category: activeUniverse,
      cityOrScene: orgScene,
      timeWindow: orgWindow,
      seedPool: orgPool,
      imageUrl: filteredGroups[0]?.coverUrl ?? DEFAULT_GROUP_BG,
      subline: orgSubline,
    });
    if (!res.ok) {
      toast.error(res.reason ?? '发起未能完成');
      return;
    }
    setOrganizeOpen(false);
    setOrgTitle('');
    toast.success('同频时刻已发起！', {
      description: '同好可以在「星场」和「同好星群」里预约加入。',
    });
  };

  return (
    <div className="px-4 pt-5 pb-24 space-y-6">
      <UniverseSectionHeader
        universe={activeUniverse}
        indexLabel="01"
        kicker={isCinema ? 'SCREENING CLUBS' : 'COMMUNITY & COLLECTORS'}
        title={isCinema ? '同频 · 影迷放映厅' : '同频 · 相遇与流转'}
        actionSlot={
          <div className="flex items-center gap-1.5 shrink-0">
            <NowMiniTrigger
              currentDisplay={currentDisplay}
              unseenCount={unseenCount}
              onOpen={onOpenNowSheet}
            />
            <button
              onClick={() => {
                if (!authenticated) {
                  onRequireLogin();
                  return;
                }
                setOrganizeOpen(true);
              }}
              className="inline-flex items-center gap-1 h-8 px-2.5 u-btn-ghost text-[11px] font-medium text-foreground"
            >
              <Plus className="w-3.5 h-3.5 text-signal-red" />
              <span>发起同频</span>
            </button>
          </div>
        }
      />

      <div className="u-segmented">
        {[
          { id: 'groups', label: isCinema ? '影迷俱乐部' : '同好星群' },
          {
            id: 'friends',
            label: `${isCinema ? '同场影友' : '同频好友'} (${authenticated ? state.friends.length : 0})`,
          },
          { id: 'swap', label: isCinema ? '胶片流转' : '好物流转' },
        ].map((t) => (
          <button
            key={t.id}
            data-active={subTab === t.id ? 'true' : 'false'}
            onClick={() => setSubTab(t.id as 'groups' | 'friends' | 'swap')}
            className="u-seg-tab"
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SubTab 1: 同好星群 — Fanned 3-sheet 5:7 decks */}
      {subTab === 'groups' && (
        <div className="grid grid-cols-2 gap-2.5">
          {filteredGroups.map((grp) => {
            const joined = state.joinedGroupIds.includes(grp.id);
            const fan = [
              { rotate: -2.5, x: -5, y: 5 },
              { rotate: 2.5, x: 5, y: 3 },
            ];
            return (
              <button
                key={grp.id}
                onClick={() => setSelectedGroup(grp)}
                className="relative aspect-[5/7] w-full overflow-hidden active:scale-[0.97] transition-transform text-left"
              >
                <div className="absolute inset-[9px]">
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
                      <img src={grp.coverUrl} alt="" className="w-full h-full object-cover scale-105" />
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
                    <img src={grp.coverUrl} alt={grp.name} className="w-full h-full object-cover" />
                    <div
                      className="absolute inset-x-0 bottom-0 h-3/5 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.62) 48%, rgba(8,8,8,0.95) 100%)',
                      }}
                    />
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 u-badge bg-black/60 backdrop-blur-sm font-mono text-[8.5px] text-[#F5F5F3]">
                      {grp.badgeText}
                    </span>
                    {joined && (
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 u-badge bg-signal-red text-white font-mono text-[8px] uppercase">
                        JOINED
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-3 text-[#F5F5F3]">
                      <h3 className="font-editorial text-sm font-bold truncate">{grp.name}</h3>
                      <p className="text-[10px] text-white/75 line-clamp-2 mt-0.5">
                        {grp.memberCount.toLocaleString()} 位同好
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* SubTab 2: 同频好友 — Contact Sheet */}
      {subTab === 'friends' && (
        <div className="space-y-4">
          <button
            onClick={onOpenTouchPair}
            className="w-full u-surface bg-glass-1 px-4 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 u-icon-btn text-signal-red shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="font-editorial text-sm font-semibold">面对面碰一碰</p>
                <p className="text-[11px] text-soft-3">现场偶遇同好时轻触即可相遇</p>
              </div>
            </div>
            <span className="font-mono text-[10px] tracking-wider uppercase text-signal-red shrink-0">
              TOUCH PAIR →
            </span>
          </button>

          {!authenticated ? (
            <div className="py-12 text-center space-y-3">
              <Heart className="w-7 h-7 mx-auto text-signal-red" />
              <h3 className="font-editorial text-lg font-semibold">
                登录后查看你的同频好友
              </h3>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[260px] mx-auto">
                未登录时不展示个人好友关系；登录后可通过「碰一碰」认识同好并互相投喂画面。
              </p>
              <button
                onClick={onRequireLogin}
                className="px-5 py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
              >
                登录星坞
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="editorial-kicker text-soft-3">
                CONTACT SHEET · 轻点任意头像送给Ta一页画面
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {state.friends.map((fr, idx) => {
                  const [prefix, suffix] = fr.handle.split('#');
                  return (
                    <button
                      key={fr.id}
                      onClick={() => {
                        setGiftTarget(fr);
                        setSelectedGiftIdx(0);
                      }}
                      className="relative aspect-[5/7] w-full u-media-frame overflow-hidden hover:border-foreground transition-colors active:scale-[0.97]"
                    >
                      <img
                        src={fr.avatarUrl}
                        alt={fr.nickname}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.58) 50%, rgba(8,8,8,0.90) 100%)',
                        }}
                      />
                      {idx === 0 && (
                        <span
                          aria-label="最近常互动"
                          className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-signal-red ring-2 ring-black/40"
                        />
                      )}
                      <div className="absolute inset-x-0 bottom-0 px-1 pb-1.5 text-center text-[#F5F5F3]">
                        <div className="font-editorial font-bold text-[10px] leading-tight truncate">
                          {prefix || fr.nickname}
                        </div>
                        {suffix && (
                          <div className="font-mono text-[8px] text-white/70 tabular-nums truncate">
                            #{suffix}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SubTab 3: 好物流转 — Sharp 3-Column Swap Wall */}
      {subTab === 'swap' && (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <div>
              <p className="editorial-kicker text-signal-red">COLLECTOR EXCHANGE</p>
              <h3 className="font-editorial text-base font-semibold mt-0.5">
                把重复珍藏换成心里缺的那一张
              </h3>
            </div>

            {visibleMarket.length === 0 ? (
              <div className="py-10 text-center text-xs text-soft-3">
                今天的待换卡片已全部完成互换，过会儿再来看看吧。
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {visibleMarket.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (!authenticated) {
                        onRequireLogin();
                        return;
                      }
                      setSwapTarget(item);
                    }}
                    className="relative aspect-[5/7] u-media-frame overflow-hidden text-left active:scale-[0.97] transition-transform"
                  >
                    <EditorialCardView spec={item.card} className="w-full h-full" />
                    <CardFinishOverlay rarity={item.rarity} animated={false} />
                    <div
                      className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.65) 50%, rgba(8,8,8,0.94) 100%)',
                      }}
                    />
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 u-badge bg-black/60 backdrop-blur-sm text-[8px] text-[#F5F5F3]">
                      {item.ownerNickname}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-2 text-[#F5F5F3]">
                      <p className="font-editorial text-[11px] font-semibold truncate">
                        {item.card.headline}
                      </p>
                      <p className="font-mono text-[8.5px] text-white/75 truncate mt-0.5">
                        {item.serial}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {authenticated && unsealedVault.length > 0 && (
            <div className="space-y-2.5 pt-2 hairline-fade-t">
              <p className="editorial-kicker text-soft-3 pt-2">
                MY COLLECTION · 点击标记为可互换
              </p>
              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {unsealedVault.map((vc) => (
                  <button
                    key={vc.id}
                    onClick={() => {
                      toggleCardSwapFlag(vc.id);
                      toast.success(vc.swappable ? '已改为仅自己珍藏' : '已标记为可与同好互换');
                    }}
                    className="relative shrink-0 w-24 aspect-[5/7] u-media-frame overflow-hidden text-left"
                  >
                    <EditorialCardView spec={vc.card} className="w-full h-full" />
                    <CardFinishOverlay rarity={vc.rarity} animated={false} />
                    <div
                      className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.88) 100%)',
                      }}
                    />
                    <span
                      className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 font-mono text-[8px] uppercase ${
                        vc.swappable ? 'bg-signal-red text-white' : 'bg-black/55 text-white/80'
                      }`}
                    >
                      {vc.swappable ? 'SWAP' : 'HOLD'}
                    </span>
                    <p className="absolute inset-x-1.5 bottom-1.5 font-editorial text-[10px] font-semibold text-[#F5F5F3] truncate">
                      {vc.card.headline}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fan Group Detail Sheet */}
      {selectedGroup && (
        <div className="fixed inset-0 z-[910] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-[448px] max-h-[88%] bg-background u-modal-sheet shadow-2xl overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-200">
            <div className="relative px-6 pt-6 pb-5 overflow-hidden">
              <img
                src={selectedGroup.coverUrl}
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
                onClick={() => setSelectedGroup(null)}
                aria-label="关闭星群"
                className="relative z-10 ml-auto w-8 h-8 u-icon-btn bg-glass-1 text-soft-2 mb-2"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="relative z-10 editorial-kicker text-signal-red">
                {selectedGroup.badgeText} · {selectedGroup.memberCount.toLocaleString()} MEMBERS
              </p>
              <h3 className="relative z-10 font-editorial text-2xl font-bold mt-0.5">
                {selectedGroup.name}
              </h3>
              <p className="relative z-10 text-xs text-soft-2 mt-2 leading-relaxed">
                {selectedGroup.tagline}
              </p>
              <button
                onClick={() => {
                  if (!authenticated) {
                    onRequireLogin();
                    return;
                  }
                  const nowJoined = toggleGroupJoin(selectedGroup.id);
                  toast.success(
                    nowJoined
                      ? `已加入「${selectedGroup.name}」`
                      : `已退出「${selectedGroup.name}」`,
                  );
                }}
                className={`relative z-10 mt-4 w-full py-2.5 text-xs font-medium tracking-wider ${
                  state.joinedGroupIds.includes(selectedGroup.id)
                    ? 'u-btn-ghost bg-glass-1 text-foreground'
                    : 'u-btn-primary bg-foreground text-background'
                }`}
              >
                {state.joinedGroupIds.includes(selectedGroup.id)
                  ? '✓ 已在星群中 · 点击退出'
                  : '加入同好星群'}
              </button>
            </div>

            <div className="px-5 pb-8 space-y-4">
              {allResonances
                .filter((r) => r.groupId === selectedGroup.id)
                .map((res) => (
                  <div
                    key={res.id}
                    className="u-surface bg-glass-1 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="editorial-kicker text-signal-red">LIVE RESONANCE</span>
                      <span className="font-mono text-[10px] text-soft-3">{res.timeWindow}</span>
                    </div>
                    <p className="font-editorial text-base font-semibold">{res.title}</p>
                    <button
                      onClick={() => {
                        if (!authenticated) {
                          onRequireLogin();
                          return;
                        }
                        const result = joinResonance(res.id, 'light');
                        if (result.ok) {
                          setSelectedGroup(null);
                          toast.success(`已加入「${res.title}」并点亮此刻`);
                        }
                      }}
                      className="w-full py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
                    >
                      一起加入同频点亮
                    </button>
                  </div>
                ))}

              <div className="space-y-1">
                <p className="editorial-kicker text-soft-3 mb-2">GROUP NOTES</p>
                {selectedGroup.recentNotes.map((n, i) => (
                  <div key={i} className="py-2.5 hairline-fade-b text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium text-foreground">{n.author}</span>
                      <span className="font-mono text-[10px] text-soft-4">{n.time}</span>
                    </div>
                    <p className="text-soft-2 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 送给Ta Modal */}
      {giftTarget && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">{isCinema ? 'SEND A STILL · 赠予一帧' : 'SEND A PLATE · 送给Ta'}</p>
                <h3 className="font-editorial text-xl font-semibold">
                  送给 {giftTarget.nickname} 一页画面
                </h3>
              </div>
              <button
                onClick={() => setGiftTarget(null)}
                aria-label="关闭赠卡"
                className="w-8 h-8 u-icon-btn text-soft-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {giftableCards.map((item, idx) => (
                <button
                  key={`${item.card.id}-${idx}`}
                  onClick={() => setSelectedGiftIdx(idx)}
                  className={`shrink-0 w-24 aspect-[5/7] u-media-frame overflow-hidden transition-all ${
                    selectedGiftIdx === idx
                      ? 'ring-2 ring-signal-red scale-[1.02]'
                      : 'opacity-70'
                  }`}
                >
                  <EditorialCardView spec={item.card} className="w-full h-full" />
                </button>
              ))}
            </div>

            <textarea
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              rows={2}
              placeholder="附上一句手写感留言（如：今晚一起加油！）"
              className="w-full px-3.5 py-2.5 u-input text-sm focus:outline-none focus:border-foreground resize-none"
            />

            <button
              onClick={handleSendGift}
              className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 text-signal-red" />
              <span>放入对方「此刻」清单</span>
            </button>
          </div>
        </div>
      )}

      {/* 1-for-1 Swap Picker Modal */}
      {swapTarget && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[448px] max-h-[88%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">{isCinema ? 'FILM EXCHANGE' : '1-ON-1 EXCHANGE'}</p>
                <h3 className="font-editorial text-xl font-semibold">
                  选择一张卡来换取「{swapTarget.card.headline}」
                </h3>
              </div>
              <button
                onClick={() => setSwapTarget(null)}
                aria-label="关闭互换"
                className="w-8 h-8 u-icon-btn text-soft-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {unsealedVault.length === 0 ? (
              <p className="text-sm text-soft-3 py-6 text-center">
                你目前还没有已显影的小卡，可以先去「我的 → 卡册」显影一张盲盒。
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {unsealedVault.map((vc) => (
                  <button
                    key={vc.id}
                    onClick={() => handleConfirmSwap(vc.id)}
                    className="relative aspect-[5/7] u-media-frame overflow-hidden text-left active:scale-[0.97]"
                  >
                    <EditorialCardView spec={vc.card} className="w-full h-full" />
                    <div
                      className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.92) 100%)',
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2 text-[#F5F5F3]">
                      <p className="font-editorial text-[11px] font-semibold truncate">
                        {vc.card.headline}
                      </p>
                      <span className="inline-flex items-center gap-0.5 font-mono text-[8.5px] text-signal-red">
                        <ArrowLeftRight className="w-2.5 h-2.5" /> EXCHANGE
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Organize Group Sync Modal */}
      {organizeOpen && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[448px] max-h-[90%] u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="editorial-kicker text-signal-red">{isCinema ? 'SCREENING RESONANCE' : 'ORGANIZE RESONANCE'}</p>
                <h3 className="font-editorial text-xl font-semibold">{isCinema ? '发起一场同频放映' : '发起一次全城同频时刻'}</h3>
              </div>
              <button
                onClick={() => setOrganizeOpen(false)}
                aria-label="关闭发起同频"
                className="w-8 h-8 u-icon-btn text-soft-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                value={orgTitle}
                onChange={(e) => setOrgTitle(e.target.value)}
                placeholder="同频主题（如：林鹿安可曲全城同步点亮）"
                className="w-full px-3.5 py-2.5 u-input text-sm focus:outline-none focus:border-foreground"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={orgScene}
                  onChange={(e) => setOrgScene(e.target.value)}
                  placeholder="城市或现场"
                  className="px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground"
                />
                <input
                  value={orgWindow}
                  onChange={(e) => setOrgWindow(e.target.value)}
                  placeholder="约定时间窗"
                  className="px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground"
                />
              </div>
              <textarea
                value={orgSubline}
                onChange={(e) => setOrgSubline(e.target.value)}
                rows={2}
                placeholder="写给参与同好的寄语"
                className="w-full px-3.5 py-2 u-input text-xs focus:outline-none focus:border-foreground resize-none"
              />
              <div className="flex items-center justify-between px-3 py-2.5 u-surface bg-secondary/70 text-xs">
                <span className="text-soft-2">注入起始心意池</span>
                <div className="flex gap-1.5">
                  {[80, 120, 200].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setOrgPool(amt)}
                      className={`px-2.5 py-1 u-badge font-mono text-[11px] font-medium ${
                        orgPool === amt
                          ? 'bg-foreground text-background'
                          : 'bg-card text-soft-2 border border-border'
                      }`}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleCreateResonance}
              className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-signal-red" />
              <span>发起并同步开放预约</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
