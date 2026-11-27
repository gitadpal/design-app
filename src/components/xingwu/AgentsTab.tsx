import { useState, type ChangeEvent } from 'react';
import {
  Check,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  AGENT_BLUEPRINTS,
  type AgentBlueprint,
  type UniverseId,
} from '../../data/seedUniverse';
import {
  adoptAgent,
  createCustomAgent,
  regenerateAgentCard,
  removeAgent,
  setCurrentDisplay,
  type AgentCompanion,
  type XingwuState,
} from '../../data/xingwuStore';
import {
  EDITORIAL_STYLES,
  type EditorialCardSpec,
  type EditorialStyle,
} from '../../lib/editorialCanvas';
import { EditorialCardView } from './EditorialCardView';
import { PhoneBackMockup } from './PhoneBackMockup';
import { NowMiniTrigger, UniverseSectionHeader } from './UniverseChrome';

interface AgentsTabProps {
  state: XingwuState;
  authenticated: boolean;
  activeUniverse: UniverseId;
  currentDisplay: EditorialCardSpec;
  unseenCount: number;
  onRequireLogin: () => void;
  onOpenNowSheet: () => void;
}

const TRIGGER_OPTIONS = [
  '巡演 / 赛程日程',
  '所在城市天气',
  '歌词 / 经典台词',
  '节气与首映日历',
  '我的私藏胶片',
];

const DEFAULT_CUSTOM_BG = `${import.meta.env.BASE_URL}editorial/star_backstage_film.jpg`;

export function AgentsTab({
  state,
  authenticated,
  activeUniverse,
  currentDisplay,
  unseenCount,
  onRequireLogin,
  onOpenNowSheet,
}: AgentsTabProps) {
  const [view, setView] = useState<'plaza' | 'mine'>('plaza');
  const [selectedBlueprint, setSelectedBlueprint] = useState<AgentBlueprint | null>(null);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [developKeys, setDevelopKeys] = useState<Record<string, number>>({});

  // Custom 3-Step Builder
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderStep, setBuilderStep] = useState<1 | 2 | 3>(1);
  const [bName, setBName] = useState('');
  const [bSubject, setBSubject] = useState('LINLU 2026 TOUR');
  const [bTriggers, setBTriggers] = useState<string[]>(['巡演 / 赛程日程', '歌词 / 经典台词']);
  const [bStyle, setBStyle] = useState<EditorialStyle>('pure');
  const [bHeadline, setBHeadline] = useState('后台镜灯与监听耳机');
  const [bSubline, setBSubline] = useState('把心里想记住的瞬间，每天轻轻排版成纸墨画册。');
  const [bImage, setBImage] = useState(DEFAULT_CUSTOM_BG);
  const [bCadence, setBCadence] = useState<'manual' | 'daily' | 'moment'>('daily');
  const [bShareRecipe, setBShareRecipe] = useState(true);

  const filteredBlueprints = AGENT_BLUEPRINTS.filter((b) => b.category === activeUniverse);
  const isCinema = activeUniverse === 'cinema';

  const builderPreviewSpec: EditorialCardSpec = {
    id: 'builder-preview',
    style: bStyle,
    subject: bSubject || 'ARCHIVE STUDIO',
    headline: bHeadline || '今日一页',
    subline: bSubline || '把热爱安排成每日清晨的仪式。',
    metaLeft: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    metaRight: bTriggers[0] || 'DAILY EDITION',
    imageUrl: bImage,
    stamp: bStyle === 'pure' ? undefined : bShareRecipe ? '可同款配方' : '私密陪伴',
  };

  const handleAdopt = () => {
    if (!selectedBlueprint) return;
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const res = adoptAgent(selectedBlueprint, customSubjectInput);
    if (!res.ok) {
      toast.error(res.reason ?? '暂时无法领养');
      return;
    }
    setSelectedBlueprint(null);
    setCustomSubjectInput('');
    setView('mine');
    toast.success(`已领养「${res.agent?.name}」`, {
      description: '第一页已送入此刻新收到，随时可以点亮。',
    });
  };

  const handleRegenerate = (agent: AgentCompanion) => {
    const nextCard = regenerateAgentCard(agent.id);
    if (nextCard) {
      setDevelopKeys((prev) => ({
        ...prev,
        [agent.id]: (prev[agent.id] ?? 0) + 1,
      }));
      toast.success(`「${agent.name}」为你显影了新一页`, {
        description: '已放入「此刻」等待点亮。',
      });
    }
  };

  const handleUploadCustomImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setBImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFinishBuilder = () => {
    if (!authenticated) {
      onRequireLogin();
      return;
    }
    const res = createCustomAgent({
      name: bName || `${bSubject} 星灵`,
      subject: bSubject,
      category: activeUniverse,
      style: bStyle,
      triggers: bTriggers,
      cadence: bCadence,
      shareAsRecipe: bShareRecipe,
      imageUrl: bImage,
      headline: bHeadline,
      subline: bSubline,
    });
    if (!res.ok) {
      toast.error(res.reason ?? '创建未能完成');
      return;
    }
    setBuilderOpen(false);
    setBuilderStep(1);
    setView('mine');
    toast.success(`专属星灵「${res.agent?.name}」已启用`, {
      description: bShareRecipe
        ? '你的排版配方已开放同好领养（私密照片不公开），获 20 星点创作礼。'
        : '第一页已备好。',
    });
  };

  return (
    <div className="px-4 pt-5 pb-24 space-y-6">
      {/* Universe-Native Section Header */}
      <UniverseSectionHeader
        universe={activeUniverse}
        indexLabel="01"
        kicker={isCinema ? 'PERSONAL PROJECTIONIST' : 'PERSONAL ATELIER'}
        title={isCinema ? '星灵 · 私人放映员' : '星灵 · 私人主编'}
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
                if (isCinema && bSubject === 'LINLU 2026 TOUR') {
                  setBSubject('A24 MIDNIGHT CUT');
                  setBImage(`${import.meta.env.BASE_URL}editorial/star_backstage_film.jpg`);
                  setBHeadline('暗房显影 · 午夜第三场');
                  setBSubline('把银幕散场后的余韵，每天留成掌心胶片。');
                }
                setBuilderOpen(true);
                setBuilderStep(1);
              }}
              className="inline-flex items-center gap-1 h-8 px-3 u-btn-primary bg-foreground text-background text-[11px] font-mono tracking-wider uppercase font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>定制</span>
            </button>
          </div>
        }
      />

      {/* Segmented Switcher */}
      <div className="u-segmented">
        <button
          data-active={view === 'plaza' ? 'true' : 'false'}
          onClick={() => setView('plaza')}
          className="u-seg-tab"
        >
          {isCinema ? '片单配方库' : '灵感配方库'}
        </button>
        <button
          data-active={view === 'mine' ? 'true' : 'false'}
          onClick={() => setView('mine')}
          className="u-seg-tab"
        >
          {isCinema ? '我的放映员' : '我的星灵'} ({authenticated ? state.agents.length : 0})
        </button>
      </div>

      {view === 'plaza' ? (
        <>
          {/* 2-Column Lookbook Blueprints */}
          <div className="grid grid-cols-2 gap-3.5">
            {filteredBlueprints.map((bp) => {
              const previewCard: EditorialCardSpec = {
                id: `bp-prev-${bp.id}`,
                style: bp.style,
                subject: bp.defaultSubject,
                ...bp.variants[0],
              };
              return (
                <button
                  key={bp.id}
                  onClick={() => {
                    setSelectedBlueprint(bp);
                    setCustomSubjectInput(bp.defaultSubject);
                  }}
                  className="text-left group space-y-2"
                >
                  <div className="relative aspect-[5/7] w-full u-media-frame overflow-hidden">
                    <EditorialCardView
                      spec={previewCard}
                      className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
                    />
                    {bp.isOfficial && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 u-badge bg-signal-red text-white font-mono text-[8px] tracking-wider uppercase">
                        OFFICIAL
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[9.5px] text-soft-3 truncate">
                        {bp.creatorHandle}
                      </span>
                      <span className="font-mono text-[9.5px] text-soft-4 tabular-nums">
                        {bp.cloneCount.toLocaleString()}
                      </span>
                    </div>
                    <h3 className="font-editorial text-sm font-semibold text-foreground line-clamp-1">
                      {bp.name}
                    </h3>
                    <p className="text-[11px] text-soft-3 line-clamp-1">{bp.cadenceLabel}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div>
          {!authenticated ? (
            <div className="py-12 text-center space-y-3">
              <Wand2 className="w-7 h-7 mx-auto text-signal-red" />
              <h3 className="font-editorial text-lg font-semibold">
                登录后拥有你的专属星灵
              </h3>
              <p className="text-xs text-soft-2 leading-relaxed max-w-[260px] mx-auto">
                在灵感配方库一键领养，每天清晨都会在「此刻」为你排好全新一页。
              </p>
              <button
                onClick={onRequireLogin}
                className="px-5 py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
              >
                立即登录
              </button>
            </div>
          ) : (
            <>
              <div className="py-2.5 hairline-fade-b flex items-center justify-between text-xs">
                <span className="text-soft-2">
                  已启用 <strong className="text-foreground">{state.agents.length}</strong> /{' '}
                  {state.maxAgentSlots} 个星灵席位
                </span>
                <span className="font-mono text-[10px] text-signal-red">AUTO EDITORIAL</span>
              </div>

              {state.agents.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="font-editorial text-base font-medium">还没有启用中的星灵</p>
                  <button
                    onClick={() => setView('plaza')}
                    className="px-4 py-2 u-btn-primary bg-foreground text-background text-xs font-medium"
                  >
                    去配方库一键领养
                  </button>
                </div>
              ) : (
                <div>
                  {state.agents.map((ag) => (
                    <div
                      key={ag.id}
                      className="py-4 hairline-fade-b flex gap-3.5 items-center"
                    >
                      <div className="w-20 aspect-[5/7] u-media-frame overflow-hidden shrink-0">
                        <EditorialCardView
                          spec={ag.latestCard}
                          developKey={developKeys[ag.id] ?? 0}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-signal-red">
                            {ag.nextMomentLabel}
                          </span>
                          <button
                            onClick={() => {
                              removeAgent(ag.id);
                              toast.success(`已暂别「${ag.name}」`);
                            }}
                            aria-label="移除星灵"
                            className="text-soft-4 hover:text-signal-red p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h3 className="font-editorial text-base font-semibold truncate">
                          {ag.name}
                        </h3>
                        <p className="font-mono text-[11px] text-soft-3 truncate">{ag.subject}</p>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleRegenerate(ag)}
                            className="px-3 py-1.5 u-btn-ghost text-foreground text-xs font-medium inline-flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3 text-signal-red" />
                            <span>再生成一页</span>
                          </button>
                          <button
                            onClick={() => {
                              setCurrentDisplay(ag.latestCard);
                              onOpenNowSheet();
                              toast.success(`已点亮「${ag.latestCard.headline}」`);
                            }}
                            className="px-3 py-1.5 u-btn-primary bg-foreground text-background text-xs font-medium inline-flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>点亮</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 1-Tap Blueprint Adoption Sheet */}
      {selectedBlueprint && (() => {
        const adoptPreviewSpec: EditorialCardSpec = {
          id: `adopt-preview-${selectedBlueprint.id}`,
          style: selectedBlueprint.style,
          subject: customSubjectInput || selectedBlueprint.defaultSubject,
          ...selectedBlueprint.variants[0],
        };
        return (
          <div className="fixed inset-0 z-[910] flex items-end justify-center bg-black/60 backdrop-blur-md">
            <div className="relative w-full max-w-[448px] max-h-[90%] bg-background u-modal-sheet shadow-2xl overflow-y-auto p-6 space-y-5 animate-in slide-in-from-bottom duration-200">
              {adoptPreviewSpec.imageUrl && (
                <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
                  <img
                    src={adoptPreviewSpec.imageUrl}
                    alt=""
                    className="w-full h-full object-cover scale-125"
                    style={{ filter: 'var(--hero-img-filter)', opacity: 0.45 }}
                  />
                  <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
                </div>
              )}

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <p className="editorial-kicker text-signal-red">
                    {selectedBlueprint.creatorHandle} · {selectedBlueprint.cadenceLabel}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold mt-0.5">
                    {selectedBlueprint.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedBlueprint(null)}
                  aria-label="关闭领养弹窗"
                  className="w-8 h-8 u-icon-btn bg-glass-1 text-soft-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative z-10 flex justify-center">
                <PhoneBackMockup card={adoptPreviewSpec} variant="cropped" widthPx={268} caseTone={isCinema ? 'dark' : 'auto'} accentHex={isCinema ? '#E0A44A' : undefined} />
              </div>

              <div className="relative z-10 space-y-2">
                <label className="text-xs text-soft-2 block">
                  {isCinema ? '替换为你的心爱导演、影片或银幕角色' : '替换为你的热爱对象（或直接使用默认配方）'}
                </label>
                <input
                  value={customSubjectInput}
                  onChange={(e) => setCustomSubjectInput(e.target.value)}
                  placeholder={selectedBlueprint.defaultSubject}
                  className="w-full px-3.5 py-2.5 u-input text-sm focus:outline-none focus:border-foreground"
                />
              </div>

              <button
                onClick={handleAdopt}
                className="relative z-10 w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-signal-red" />
                <span>{authenticated ? '一键领养到我的星灵' : '登录后一键领养'}</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* 3-Step Custom Agent Builder Modal — 3-zone pinned header, scrollable body, pinned footer */}
      {builderOpen && (
        <div className="fixed inset-0 z-[920] flex items-end justify-center bg-black/65 backdrop-blur-md">
          <div className="flex flex-col w-full max-w-[448px] max-h-[92%] u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            {/* Pinned Header + Step Progress */}
            <div className="shrink-0 px-5 pt-4 pb-3 border-b border-border space-y-2.5">
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-[2px] transition-colors ${
                      step <= builderStep ? 'bg-signal-red' : 'bg-foreground/15'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="editorial-kicker text-signal-red">
                    STEP 0{builderStep} / 03
                  </p>
                  <h3 className="font-editorial text-lg font-semibold truncate">
                    {builderStep === 1 && (isCinema ? '你想追踪哪位影人或作品？' : '你想追踪谁的日常星光？')}
                    {builderStep === 2 && '挑选一种高定排版气质'}
                    {builderStep === 3 && '设定陪伴节奏与分享方式'}
                  </h3>
                </div>
                <button
                  onClick={() => setBuilderOpen(false)}
                  aria-label="关闭定制"
                  className="w-8 h-8 u-icon-btn text-soft-2 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Middle Body */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar">
              {builderStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-soft-2">
                      {isCinema ? '追踪对象（导演、演员、电影或影展）' : '追踪对象（明星、导演、俱乐部或人物）'}
                    </label>
                    <input
                      value={bSubject}
                      onChange={(e) => setBSubject(e.target.value)}
                      placeholder="例如：A24 / LINLU / ARSENAL"
                      className="w-full px-3.5 py-2.5 u-input text-sm focus:outline-none focus:border-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-soft-2">
                      {isCinema ? '放映员昵称（选填）' : '星灵昵称（选填）'}
                    </label>
                    <input
                      value={bName}
                      onChange={(e) => setBName(e.target.value)}
                      placeholder={isCinema ? '例如：我的午夜场片单官' : '例如：我的冬日巡演画刊'}
                      className="w-full px-3.5 py-2.5 u-input text-sm focus:outline-none focus:border-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-soft-2">公开线索与素材来源</label>
                    <div className="flex flex-wrap gap-2">
                      {TRIGGER_OPTIONS.map((tr) => {
                        const active = bTriggers.includes(tr);
                        return (
                          <button
                            key={tr}
                            onClick={() =>
                              setBTriggers((prev) =>
                                active ? prev.filter((x) => x !== tr) : [...prev, tr],
                              )
                            }
                            className={`px-3 py-1.5 u-badge text-xs flex items-center gap-1 ${
                              active
                                ? 'bg-foreground text-background font-medium'
                                : 'bg-secondary text-soft-2'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            <span>{tr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {builderStep === 2 && (
                <div className="space-y-4">
                  <div className="flex gap-3.5 items-start">
                    <div className="w-28 aspect-[5/7] u-media-frame overflow-hidden shadow-md shrink-0">
                      <EditorialCardView spec={builderPreviewSpec} className="w-full h-full" />
                    </div>
                    <div className="flex-1 space-y-2.5 min-w-0">
                      <label className="w-full py-2 px-3 u-btn-ghost text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-signal-red" />
                        <span>搭配自选底图</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadCustomImage}
                          className="hidden"
                        />
                      </label>
                      {bStyle === 'pure' ? (
                        <p className="text-[11px] leading-relaxed text-soft-3 pt-1">
                          原图直出 · 保持底图原貌，不叠排文字
                        </p>
                      ) : (
                        <>
                          <input
                            value={bHeadline}
                            onChange={(e) => setBHeadline(e.target.value)}
                            placeholder="主标题"
                            className="w-full px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground"
                          />
                          <textarea
                            value={bSubline}
                            onChange={(e) => setBSubline(e.target.value)}
                            rows={2}
                            placeholder="配文短句"
                            className="w-full px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground resize-none"
                          />
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {EDITORIAL_STYLES.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setBStyle(st.id)}
                        className={`p-2.5 u-surface text-left transition-all ${
                          bStyle === st.id
                            ? 'ring-1 ring-signal-red bg-secondary'
                            : 'bg-transparent'
                        }`}
                      >
                        <p className="text-xs font-medium text-foreground">{st.label}</p>
                        <p className="text-[10px] text-soft-3 mt-0.5 line-clamp-1">{st.tagline}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {builderStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    {[
                      {
                        id: 'manual',
                        title: '随心手动版',
                        desc: '想看的时候随时点一下生成新一页',
                        cost: 'FREE',
                      },
                      {
                        id: 'daily',
                        title: '每日清晨自动送达',
                        desc: '每天早八点准时编好放进「此刻」等你点亮',
                        cost: '15 星点/周',
                      },
                      {
                        id: 'moment',
                        title: '重要时刻即时守候',
                        desc: '开演前、赛前或首映夜立即换新页',
                        cost: '30 星点/周',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setBCadence(opt.id as 'manual' | 'daily' | 'moment')}
                        className={`w-full p-3.5 u-surface text-left flex items-center justify-between gap-2 ${
                          bCadence === opt.id
                            ? 'ring-1 ring-signal-red bg-secondary'
                            : 'bg-transparent'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{opt.title}</p>
                          <p className="text-xs text-soft-3 mt-0.5">{opt.desc}</p>
                        </div>
                        <span className="font-mono text-[11px] font-medium text-signal-red shrink-0">
                          {opt.cost}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setBShareRecipe((v) => !v)}
                    className="w-full p-3.5 u-surface bg-secondary/70 flex items-start justify-between gap-3 text-left"
                  >
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        {isCinema ? '将这套排版配方分享到「片单配方库」' : '将这套排版配方分享到「灵感配方库」'}
                      </p>
                      <p className="text-[11px] text-soft-3 mt-0.5">
                        仅分享版式与线索配置，绝不公开私人照片；同好每领养一次，你获 5 星点创作回礼。
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 u-badge flex items-center justify-center shrink-0 mt-0.5 ${
                        bShareRecipe
                          ? 'bg-foreground text-background'
                          : 'border border-border bg-card'
                      }`}
                    >
                      {bShareRecipe && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Pinned Footer Actions */}
            <div className="shrink-0 px-5 pt-3 pb-5 border-t border-border bg-card">
              {builderStep === 1 && (
                <button
                  onClick={() => setBuilderStep(2)}
                  className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase"
                >
                  下一步 · 预览排版效果
                </button>
              )}
              {builderStep === 2 && (
                <div className="flex gap-2.5">
                  <button
                    onClick={() => setBuilderStep(1)}
                    className="flex-1 py-3 u-btn-ghost text-xs font-medium"
                  >
                    上一步
                  </button>
                  <button
                    onClick={() => setBuilderStep(3)}
                    className="flex-[1.5] py-3 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
                  >
                    下一步 · 陪伴节奏
                  </button>
                </div>
              )}
              {builderStep === 3 && (
                <div className="flex gap-2.5">
                  <button
                    onClick={() => setBuilderStep(2)}
                    className="flex-1 py-3.5 u-btn-ghost text-xs font-medium"
                  >
                    上一步
                  </button>
                  <button
                    onClick={handleFinishBuilder}
                    className="flex-[1.5] py-3.5 u-btn-primary bg-foreground text-background text-xs font-medium uppercase"
                  >
                    {isCinema ? '启用这位放映员' : '启用这位星灵'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
