import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Download,
  ImagePlus,
  Lock,
  Share2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  EDITORIAL_STYLES,
  renderEditorialCard,
  renderSharePoster,
  type EditorialCardSpec,
  type EditorialStyle,
} from '../../lib/editorialCanvas';
import {
  setCurrentDisplay,
  type ActiveScreeningCampaign,
} from '../../data/xingwuStore';
import type { UniverseId } from '../../data/seedUniverse';
import { CropStage, type CropStageHandle } from '../CropStage';
import { EditorialCardView } from './EditorialCardView';
import { HoldToLightButton } from './HoldToLightButton';
import { PhoneBackMockup } from './PhoneBackMockup';

export interface NowPreviewRequest {
  card: EditorialCardSpec;
  actionLabel?: string;
  alreadyPresented?: boolean;
  onCommit?: (card: EditorialCardSpec) => boolean | void;
}

interface NowCapsuleAndSheetProps {
  activeUniverse?: UniverseId;
  currentDisplay: EditorialCardSpec;
  activeScreening?: ActiveScreeningCampaign | null;
  open: boolean;
  initialTab?: 'now' | 'diy';
  previewRequest?: NowPreviewRequest | null;
  onClearPreview?: () => void;
  onOpenChange: (open: boolean) => void;
  onOpenLivePage?: () => void;
}

const PRESET_DIY_PHOTOS = [
  `${import.meta.env.BASE_URL}editorial/star_concert_stage.jpg`,
  `${import.meta.env.BASE_URL}editorial/fashion_couture_model.jpg`,
  `${import.meta.env.BASE_URL}editorial/cinema_neon_still.jpg`,
  `${import.meta.env.BASE_URL}editorial/football_derby_tunnel.jpg`,
];

const CINEMA_DIY_PHOTOS = [
  `${import.meta.env.BASE_URL}editorial/films/in_the_mood_for_love.jpg`,
  `${import.meta.env.BASE_URL}editorial/films/past_lives.jpg`,
  `${import.meta.env.BASE_URL}editorial/cinema_neon_still.jpg`,
  `${import.meta.env.BASE_URL}editorial/cinema_rain_frame.jpg`,
];

export function NowCapsuleAndSheet({
  activeUniverse,
  currentDisplay,
  activeScreening = null,
  open,
  initialTab = 'now',
  previewRequest,
  onClearPreview,
  onOpenChange,
  onOpenLivePage,
}: NowCapsuleAndSheetProps) {
  const [sheetTab, setSheetTab] = useState<'now' | 'diy'>(initialTab);
  const [developKey, setDevelopKey] = useState(1);
  const [justLit, setJustLit] = useState(false);
  const [sharePosterUrl, setSharePosterUrl] = useState<string | null>(null);
  const [previewCommitted, setPreviewCommitted] = useState(false);

  const cropRef = useRef<CropStageHandle>(null);
  const [diyStyle, setDiyStyle] = useState<EditorialStyle>('pure');
  const [diySubject, setDiySubject] = useState('ARCHIVE EDITION');
  const [diyHeadline, setDiyHeadline] = useState('夜色微光此刻');
  const [diySubline, setDiySubline] = useState('把顺手定格的瞬间，留驻成掌心画册。');
  const [diyImage, setDiyImage] = useState(
    activeUniverse === 'cinema' ? CINEMA_DIY_PHOTOS[0] : PRESET_DIY_PHOTOS[0],
  );
  const [diyStage, setDiyStage] = useState<'crop' | 'style'>('crop');
  const [bakedPhoto, setBakedPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!bakedPhoto && activeUniverse === 'cinema') {
      setDiyImage(CINEMA_DIY_PHOTOS[0]);
    }
  }, [activeUniverse, bakedPhoto]);

  const diySpec: EditorialCardSpec = {
    id: 'diy-preview',
    style: diyStyle,
    subject: diySubject || 'ARCHIVE',
    headline: diyHeadline || '纸墨留白',
    subline: diySubline || '每一帧光影都值得留驻。',
    metaLeft: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    metaRight: 'STUDIO DIY',
    imageUrl: bakedPhoto || diyImage,
    stamp: diyStyle === 'pure' ? undefined : '自制画幅',
  };

  const activePreview =
    previewRequest && !previewCommitted ? previewRequest : null;
  const displayCard = activePreview ? activePreview.card : currentDisplay;
  const isAlreadyOnScreen = activePreview
    ? (activePreview.alreadyPresented ??
      activePreview.card.id === currentDisplay.id)
    : true;
  const isPreviewPending = Boolean(activePreview && !isAlreadyOnScreen);

  const triggerLightUp = (
    card: EditorialCardSpec,
    sourceMsg?: string,
    sourceMeta?: { kind: 'diy'; title?: string; curator?: string; story?: string },
  ) => {
    if (activeScreening) {
      toast.error(`「${activeScreening.title}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return;
    }
    const ok = setCurrentDisplay(card, {
      kind: sourceMeta?.kind === 'diy' ? 'diy' : 'universe',
      title: sourceMeta?.title ?? card.headline,
      curator: sourceMeta?.curator ?? card.subject,
      story: sourceMeta?.story ?? (card.editorialNote || card.subline),
    });
    if (!ok) return;
    onClearPreview?.();
    setPreviewCommitted(false);
    setDevelopKey((k) => k + 1);
    setJustLit(true);
    window.setTimeout(() => setJustLit(false), 1200);
    toast.success(sourceMsg ?? `已显影「${card.headline}」`, {
      description: '画面已停驻在背屏。',
    });
  };

  const handleCommitPreview = () => {
    if (!activePreview) return;
    if (activeScreening) {
      toast.error(`「${activeScreening.title}」同屏锁定中`, {
        description: '请先在 LIVE 页完成或提前离场后再切换其他画幅。',
      });
      return;
    }
    if (activePreview.onCommit) {
      const ok = activePreview.onCommit(activePreview.card);
      if (ok === false) return;
    } else {
      const ok = setCurrentDisplay(activePreview.card, {
        title: activePreview.card.headline,
        curator: activePreview.card.subject,
        story:
          activePreview.card.editorialNote ||
          activePreview.card.subline,
      });
      if (!ok) return;
      toast.success(`已显影「${activePreview.card.headline}」`, {
        description: '画面已停驻在背屏。',
      });
    }
    setPreviewCommitted(true);
    setDevelopKey((k) => k + 1);
    setJustLit(true);
    window.setTimeout(() => setJustLit(false), 1200);
  };

  useEffect(() => {
    setPreviewCommitted(false);
  }, [open, previewRequest]);

  useEffect(() => {
    if (open) {
      setSheetTab(initialTab);
      setSharePosterUrl(null);
    }
  }, [open, initialTab]);

  const handleGenerateShare = async () => {
    const cardUrl = await renderEditorialCard(displayCard);
    const poster = await renderSharePoster(displayCard, cardUrl);
    setSharePosterUrl(poster);
  };

  const handleUploadPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDiyImage(reader.result);
        setBakedPhoto(null);
        setDiyStage('crop');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = () => {
    const baked = cropRef.current?.bake();
    if (baked) setBakedPhoto(baked);
    setDiyStage('style');
    setDevelopKey((k) => k + 1);
  };

  if (!open) return null;

  return (
    <div
      onClick={() => {
        setSharePosterUrl(null);
        onClearPreview?.();
        onOpenChange(false);
      }}
      className="fixed inset-0 z-[920] flex items-end justify-center bg-black/15"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[448px] h-[min(668px,90%)] bg-background u-modal-sheet shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
      >
        {sheetTab === 'now' && displayCard.imageUrl && (
          <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
            <img
              src={displayCard.imageUrl}
              alt=""
              className="w-full h-full object-cover scale-125"
              style={{ filter: 'var(--hero-img-filter)', opacity: 0.55 }}
            />
            <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
          </div>
        )}

        <div className="relative z-10 px-5 pt-4 pb-3 hairline-fade-b flex items-center justify-between gap-3">
          <div className="u-segmented flex-1">
            {[
              { id: 'now', label: '此刻停驻', icon: Sparkles },
              { id: 'diy', label: '相册自制', icon: ImagePlus },
            ].map((t) => {
              const Icon = t.icon;
              const active = sheetTab === t.id;
              return (
                <button
                  key={t.id}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => {
                    setSharePosterUrl(null);
                    setSheetTab(t.id as 'now' | 'diy');
                  }}
                  className="u-seg-tab inline-flex items-center justify-center gap-1"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setSharePosterUrl(null);
              onClearPreview?.();
              onOpenChange(false);
            }}
            aria-label="关闭此刻面板"
            className="w-8 h-8 u-icon-btn text-soft-2 hover:text-foreground shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-5 py-4 no-scrollbar">
          {sheetTab === 'now' && (
            <>
              {sharePosterUrl ? (
                <div className="min-h-full flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-lg font-semibold">画报分享</h3>
                    <button
                      onClick={() => setSharePosterUrl(null)}
                      className="text-xs text-soft-2 hover:text-foreground"
                    >
                      返回画布
                    </button>
                  </div>
                  <div className="u-media-frame overflow-hidden shadow-xl max-w-[285px] mx-auto">
                    <img src={sharePosterUrl} alt="分享画报" className="w-full h-auto block" />
                  </div>
                  <a
                    href={sharePosterUrl}
                    download="xingwu-poster.png"
                    className="w-full py-3.5 u-btn-primary bg-foreground text-background font-medium text-xs uppercase flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>保存实物画报</span>
                  </a>
                </div>
              ) : (
                <div className="min-h-full flex flex-col items-center justify-between gap-4 pb-2">
                  <div className="-mx-5 -mt-4 w-[calc(100%+2.5rem)]">
                    <PhoneBackMockup
                      card={displayCard}
                      variant="sheet-hero"
                      widthPx={512}
                      developKey={developKey}
                      justLit={justLit}
                      shellStatusLabel={
                        justLit
                          ? '正在显影…'
                          : isPreviewPending
                            ? '显影预览'
                            : '此刻在屏'
                      }
                      shellStatusTone={
                        justLit
                          ? 'developing'
                          : isPreviewPending
                            ? 'preview'
                            : 'settled'
                      }
                      shellStatusActive={justLit}
                      shellSubject={displayCard.subject}
                      shellHeadline={displayCard.headline}
                      caseTone={activeUniverse === 'cinema' ? 'dark' : 'auto'}
                      accentHex={activeUniverse === 'cinema' ? '#E0A44A' : undefined}
                    />
                  </div>

                  <div className="w-full">
                    {isPreviewPending ? (
                      activeScreening ? (
                        <div className="w-full u-surface bg-signal-red/[0.08] border border-signal-red/35 p-3 space-y-2 text-left">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-signal-red">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              「{activeScreening.title}」同屏锁定中 · 暂不可切换其他画幅
                            </span>
                          </div>
                          {onOpenLivePage && (
                            <button
                              type="button"
                              onClick={onOpenLivePage}
                              className="w-full py-2 u-btn-ghost bg-background/80 text-xs font-medium text-foreground"
                            >
                              前往 LIVE 页查看或离场 →
                            </button>
                          )}
                        </div>
                      ) : (
                        <HoldToLightButton
                          idleLabel={
                            activePreview?.actionLabel ?? '长按显影并停驻此刻'
                          }
                          holdingLabel="按住显影中…"
                          committedLabel="已温柔停驻"
                          onCommit={handleCommitPreview}
                        />
                      )
                    ) : (
                      <button
                        onClick={handleGenerateShare}
                        className="w-full py-3.5 u-btn-primary bg-foreground text-background text-xs tracking-wider uppercase font-medium flex items-center justify-center gap-1.5"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>生成实物画报分享</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {sheetTab === 'diy' && (
            <div className="min-h-full flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 u-btn-ghost text-xs font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-signal-red" />
                  <span>相册选图</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadPhoto}
                    className="hidden"
                  />
                </label>
                <div className="u-segmented w-40">
                  <button
                    data-active={diyStage === 'crop' ? 'true' : 'false'}
                    onClick={() => setDiyStage('crop')}
                    className="u-seg-tab text-[11px]"
                  >
                    1. 构图
                  </button>
                  <button
                    data-active={diyStage === 'style' ? 'true' : 'false'}
                    onClick={handleApplyCrop}
                    className="u-seg-tab text-[11px]"
                  >
                    2. 版式
                  </button>
                </div>
              </div>

              {diyStage === 'crop' ? (
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 shrink-0">
                    {(activeUniverse === 'cinema' ? CINEMA_DIY_PHOTOS : PRESET_DIY_PHOTOS).map((url, idx) => (
                      <button
                        key={url}
                        onClick={() => {
                          setDiyImage(url);
                          setBakedPhoto(null);
                        }}
                        aria-label={`示例图 ${idx + 1}`}
                        className={`w-12 aspect-[11/16] u-media-frame overflow-hidden shrink-0 ${
                          diyImage === url
                            ? 'ring-2 ring-signal-red'
                            : 'opacity-65'
                        }`}
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <div className="w-full max-w-[240px] mx-auto my-auto">
                    <CropStage ref={cropRef} src={diyImage} accent={activeUniverse === 'cinema' ? '#E0A44A' : '#C81E1E'} />
                  </div>

                  <button
                    onClick={handleApplyCrop}
                    className="w-full py-3 u-btn-primary bg-foreground text-background text-xs uppercase font-medium shrink-0"
                  >
                    确认构图，进入下一步 →
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-4 my-auto">
                    <div className="w-48 mx-auto u-media-frame overflow-hidden shadow-lg">
                      <EditorialCardView spec={diySpec} developKey={developKey} />
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {EDITORIAL_STYLES.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => {
                            setDiyStyle(st.id);
                            setDevelopKey((k) => k + 1);
                          }}
                          className={`shrink-0 px-3 py-1.5 u-badge text-xs font-medium transition-all ${
                            diyStyle === st.id
                              ? 'bg-foreground text-background'
                              : 'bg-secondary text-soft-2'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {diyStyle === 'pure' ? (
                      <p className="text-center text-[11px] text-soft-3 py-1">
                        原图直出 · 保持当前构图，不叠加文字或边框
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={diySubject}
                          onChange={(e) => setDiySubject(e.target.value)}
                          placeholder="角标署名"
                          className="px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground"
                        />
                        <input
                          value={diyHeadline}
                          onChange={(e) => setDiyHeadline(e.target.value)}
                          placeholder="主标题"
                          className="px-3 py-2 u-input text-xs focus:outline-none focus:border-foreground"
                        />
                      </div>
                    )}
                  </div>

                  {activeScreening ? (
                    <div className="w-full u-surface bg-signal-red/[0.08] border border-signal-red/35 p-3 space-y-2 text-left">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-signal-red">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          「{activeScreening.title}」同屏锁定中 · 暂不可切换自制画幅
                        </span>
                      </div>
                      {onOpenLivePage && (
                        <button
                          type="button"
                          onClick={onOpenLivePage}
                          className="w-full py-2 u-btn-ghost bg-background/80 text-xs font-medium text-foreground"
                        >
                          前往 LIVE 页查看或离场 →
                        </button>
                      )}
                    </div>
                  ) : (
                    <HoldToLightButton
                      idleLabel="长按显影并点亮此刻"
                      onCommit={() => {
                        triggerLightUp(diySpec, '自制画幅已温柔留驻', {
                          kind: 'diy',
                          title: diySpec.headline,
                          curator: diySpec.subject,
                          story: diySpec.subline,
                        });
                        setSheetTab('now');
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
