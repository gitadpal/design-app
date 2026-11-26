import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Sparkles, History } from 'lucide-react';
import { WallGrid } from './WallGrid';
import { CardZoomView } from './CardZoomView';
import { ReducedMotionList, usePrefersReducedMotion } from './ReducedMotionList';
import { GALLERY_CAMPAIGNS, type GalleryCampaign } from '../../data/galleryCampaigns';
import { EinkCasePrompt } from '../EinkCasePrompt';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

interface CampaignGalleryProps {
  slottedCampaignId: number | null;
  onCommitCampaign: (campaign: GalleryCampaign, frameIdx: number) => void;
  onCardOpenChange?: (open: boolean) => void;
  totalEarned: number;
  onShowHistory: () => void;
  onViewActiveStatus: () => void;
  einkCaseAttached: boolean;
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let m = a.length;
  let s = seed;
  while (m) {
    s = (s * 9301 + 49297) % 233280;
    const i = Math.floor((s / 233280) * m--);
    [a[m], a[i]] = [a[i], a[m]];
  }
  return a;
}

const BATCH_SIZE = 24;
const NAV_CLEARANCE = 80;

export function CampaignGallery({
  slottedCampaignId,
  onCommitCampaign,
  onCardOpenChange,
  totalEarned,
  onShowHistory,
  onViewActiveStatus,
  einkCaseAttached,
}: CampaignGalleryProps) {
  const { authenticated, login } = useAuth();
  const [seed, setSeed] = useState(0);
  const [openCampaign, setOpenCampaign] = useState<GalleryCampaign | null>(null);
  const [showEinkPrompt, setShowEinkPrompt] = useState(false);
  const notifyNeedActivation = useCallback(() => setShowEinkPrompt(true), []);

  const handleOpenCard = useCallback((c: GalleryCampaign) => {
    setOpenCampaign(c);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState({ w: 448, h: 700 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setViewport({ w, h: Math.max(420, h) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const batch = useMemo(() => {
    const base = seed === 0 ? GALLERY_CAMPAIGNS.slice() : shuffle(GALLERY_CAMPAIGNS, seed);
    const picked = base.slice(0, BATCH_SIZE);
    if (slottedCampaignId != null && !picked.some((c) => c.id === slottedCampaignId)) {
      const slotted = GALLERY_CAMPAIGNS.find((c) => c.id === slottedCampaignId);
      if (slotted) return [slotted, ...picked.slice(0, BATCH_SIZE - 1)];
    }
    return picked;
  }, [seed, slottedCampaignId]);

  const reshuffle = () => setSeed(Math.floor(Math.random() * 1_000_000));

  useEffect(() => {
    onCardOpenChange?.(openCampaign != null);
    return () => onCardOpenChange?.(false);
  }, [openCampaign, onCardOpenChange]);

  const reducedMotion = usePrefersReducedMotion();
  if (reducedMotion) {
    return (
      <>
        <ReducedMotionList
          campaigns={batch}
          slottedId={slottedCampaignId}
          hasOtherActiveCampaign={slottedCampaignId != null}
          totalEarned={totalEarned}
          authenticated={authenticated}
          onLogin={() => login()}
          onShowHistory={onShowHistory}
          onViewActiveStatus={onViewActiveStatus}
          onReshuffle={reshuffle}
          onCastCampaign={(c) => {
            if (slottedCampaignId != null && slottedCampaignId !== c.id) {
              toast.error('当前已有 LIVE 品牌任务展示中，请等待结束或先领取奖励');
              return;
            }
            if (!authenticated) {
              toast.info('请先登录星坞账号后参与赚星点');
              login();
              return;
            }
            if (!einkCaseAttached) { notifyNeedActivation(); return; }
            onCommitCampaign(c, 0);
          }}
          einkCaseAttached={einkCaseAttached}
        />
        <EinkCasePrompt open={showEinkPrompt} onClose={() => setShowEinkPrompt(false)} />
      </>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      {/* 顶部收益条 */}
      <div
        className="absolute top-0 left-0 right-0 z-20"
        style={{
          background:
            'radial-gradient(140% 200% at 12.5% 0%, rgba(34,197,94,0.20) 0%, rgba(34,197,94,0.06) 32%, transparent 70%), ' +
            'linear-gradient(to bottom, rgba(10,10,10,0.72) 0%, rgba(10,10,10,0.50) 60%, rgba(10,10,10,0) 100%)',
          borderBottom: '1px solid rgba(34,197,94,0.10)',
          maskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
        }}
      >
        <div className="px-4 pt-3 pb-5">
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-white" />
                <span className="text-[10px] tracking-[0.12em] font-semibold text-white/80">
                  {authenticated ? '累计获得' : '星点奖励'}
                </span>
              </div>
              {authenticated ? (
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-bold tabular-nums leading-none text-white inline-block">
                    {totalEarned.toLocaleString('zh-CN')}
                  </span>
                  <span className="text-[11px] font-semibold text-white/80">
                    星点
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => login()}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#00FFC2] hover:underline"
                >
                  登录累计星点
                </button>
              )}
            </div>

            {/* 顶部居中展示中的 LIVE 胶囊 */}
            {slottedCampaignId != null && (() => {
              const c = batch.find((x) => x.id === slottedCampaignId);
              if (!c) return null;
              return (
                <button
                  type="button"
                  onClick={onViewActiveStatus}
                  aria-label={`正在展示：${c.title} — 查看状态`}
                  className="absolute left-1/2 top-1/2 flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full active:scale-[0.97] transition-transform"
                  style={{
                    transform: 'translate(-50%, -50%)',
                    background: 'rgba(34,197,94,0.22)',
                    border: '1px solid rgba(34,197,94,0.65)',
                    boxShadow:
                      '0 2px 12px rgba(34,197,94,0.30), 0 0 14px rgba(34,197,94,0.18)',
                  }}
                >
                  <span
                    className="relative flex items-center justify-center"
                    style={{ width: 12, height: 12 }}
                  >
                    <span
                      className="absolute inset-0 rounded-full animate-ping"
                      style={{ background: '#22c55e', opacity: 0.55 }}
                    />
                    <span
                      className="relative rounded-full"
                      style={{
                        width: 6,
                        height: 6,
                        background: '#22c55e',
                        boxShadow: '0 0 6px rgba(34,197,94,0.85)',
                      }}
                    />
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-white">
                    LIVE
                  </span>
                </button>
              );
            })()}

            <button
              type="button"
              onClick={onShowHistory}
              aria-label="查看参与记录"
              className="shrink-0 p-2 rounded-full transition active:scale-95 text-white"
              style={{
                background: 'rgba(34,197,94,0.18)',
                border: '1px solid rgba(34,197,94,0.45)',
                boxShadow: '0 1px 4px rgba(34,197,94,0.20)',
              }}
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 海报墙 */}
      <div className="absolute inset-0">
        <WallGrid
          campaigns={batch}
          slottedId={slottedCampaignId}
          viewportW={viewport.w}
          viewportH={viewport.h}
          onOpenCard={handleOpenCard}
        />
      </div>

      <div
        aria-hidden="true"
        className="absolute left-0 right-0 bottom-0 pointer-events-none z-10 bg-white dark:bg-[#0A0A0A]"
        style={{
          height: NAV_CLEARANCE,
          maskImage: 'linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(0,0,0,0.35) 80%, rgba(0,0,0,0.6) 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(0,0,0,0.35) 80%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      <AnimatePresence>
        {openCampaign && (
          <CardZoomView
            key={openCampaign.id}
            campaign={openCampaign}
            slotted={openCampaign.id === slottedCampaignId}
            hasOtherActiveCampaign={slottedCampaignId != null && openCampaign.id !== slottedCampaignId}
            authenticated={authenticated}
            onLogin={() => login()}
            einkCaseAttached={einkCaseAttached}
            onNeedActivation={notifyNeedActivation}
            onClose={() => setOpenCampaign(null)}
            onCast={(c, frameIdx) => {
              setOpenCampaign(null);
              onCommitCampaign(c, frameIdx);
            }}
          />
        )}
      </AnimatePresence>

      <EinkCasePrompt open={showEinkPrompt} onClose={() => setShowEinkPrompt(false)} />
    </div>
  );
}
