import { useEffect, useState } from 'react';
import { ChevronDown, History, RefreshCw, Sparkles } from 'lucide-react';
import type { GalleryCampaign } from '../../data/galleryCampaigns';
import { CATEGORIES } from './campaignCategories';
import { formatPayout } from './formatPayout';

interface ReducedMotionListProps {
  campaigns: GalleryCampaign[];
  slottedId: number | null;
  hasOtherActiveCampaign?: boolean;
  totalEarned: number;
  authenticated: boolean;
  onLogin: () => void;
  onShowHistory: () => void;
  onViewActiveStatus: () => void;
  onReshuffle: () => void;
  onCastCampaign: (c: GalleryCampaign) => void;
  einkCaseAttached?: boolean;
}

export function ReducedMotionList({
  campaigns,
  slottedId,
  hasOtherActiveCampaign = false,
  totalEarned,
  authenticated,
  onLogin,
  onShowHistory,
  onViewActiveStatus,
  onReshuffle,
  onCastCampaign,
  einkCaseAttached = true,
}: ReducedMotionListProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <div className="relative w-full h-full overflow-y-auto px-3 pt-3 pb-24">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" style={{ color: '#00FFC2' }} />
            <span className="text-[10px] tracking-[0.18em] text-soft-3 font-semibold">
              {authenticated ? '累计获得' : '星点奖励'}
            </span>
          </div>
          {authenticated ? (
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl font-bold tabular-nums text-foreground">
                {totalEarned.toLocaleString('zh-CN')}
              </span>
              <span className="text-[11px] text-soft-3">星点</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="mt-1 text-xs font-semibold text-[#00FFC2] hover:underline"
            >
              登录累计星点
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {slottedId != null && (
            <button
              type="button"
              onClick={onViewActiveStatus}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider bg-emerald-500/20 border border-emerald-500/50 text-emerald-500"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </button>
          )}
          <button
            type="button"
            onClick={onShowHistory}
            aria-label="查看参与记录"
            className="p-2 rounded-full bg-card border border-border text-foreground"
          >
            <History className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onReshuffle}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-card border border-border text-xs text-foreground"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>换一批</span>
          </button>
        </div>
      </div>

      <ul className="space-y-2">
        {campaigns.map((c) => {
          const category = CATEGORIES[c.category];
          const slotted = c.id === slottedId;
          const lockedByOther = hasOtherActiveCampaign && !slotted;
          const expanded = expandedId === c.id;
          return (
            <li
              key={c.id}
              className="rounded-xl overflow-hidden border bg-card"
              style={{
                borderColor: slotted ? 'rgba(0,255,194,0.55)' : undefined,
                boxShadow: slotted ? '0 0 24px rgba(0,255,194,0.18)' : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : c.id)}
                className="w-full flex items-center gap-3 p-2 text-left"
              >
                <div className="w-14 h-20 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                  <img
                    src={c.image}
                    alt={c.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    style={{ filter: 'contrast(1.04) brightness(0.96)' }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    {slotted ? (
                      <span
                        className="text-xs font-bold tracking-wider"
                        style={{
                          background: 'linear-gradient(90deg, #00FFC2, #BC13FE)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                        }}
                      >
                        ● LIVE
                      </span>
                    ) : (
                      (() => {
                        const fmt = formatPayout(c.tokensPerCast, c.tokenSymbol);
                        return (
                          <>
                            <span className="text-base font-bold tabular-nums" style={{ color: '#00FFC2' }}>
                              +{fmt.value}
                              {fmt.scale && <span style={{ fontWeight: 900, marginLeft: 1 }}>{fmt.scale}</span>}
                            </span>
                            <span className="text-[10px] text-soft-2">{fmt.symbol}</span>
                            <span className="text-[10px] text-soft-4">/ 次</span>
                          </>
                        );
                      })()
                    )}
                    <span className="ml-auto text-[10px] text-soft-4">{c.durationHours}小时</span>
                  </div>
                  <div className="text-sm text-foreground truncate mt-0.5">{c.advertiser} · {c.title}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold"
                      style={{
                        background: `${category.color}22`,
                        color: category.color,
                        border: `1px solid ${category.color}55`,
                      }}
                    >
                      {category.label}
                    </span>
                    <span className="text-[9px] text-soft-4">#{c.edition}/{c.totalEdition}</span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-soft-4 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                />
              </button>

              {expanded && (
                <div className="px-3 pt-1 pb-3 border-t border-border text-[12px] text-soft-2 leading-relaxed space-y-2">
                  <p>{c.description}</p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                    <DetailRow label="奖励类型" value={c.tokenSymbol} />
                    <DetailRow label="分类" value={category.label} />
                    <DetailRow label="展示时长" value={`${c.durationHours} 小时`} />
                    <DetailRow label="参与编号" value={`#${c.edition} / ${c.totalEdition}`} />
                  </div>
                  {!slotted && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCastCampaign(c);
                      }}
                      className="w-full h-11 rounded-lg font-bold text-sm mt-1.5"
                      style={{
                        background: einkCaseAttached && !lockedByOther
                          ? 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)'
                          : 'var(--muted)',
                        color: einkCaseAttached && !lockedByOther ? '#0A0A0A' : 'var(--muted-foreground)',
                      }}
                    >
                      {lockedByOther
                        ? '已有品牌任务进行中'
                        : !authenticated
                        ? '登录账号后投屏赚星点'
                        : einkCaseAttached
                        ? '投屏这张海报'
                        : '请先激活墨水屏壳'}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-soft-4">{label}</span>
      <span className="text-foreground font-semibold tabular-nums">{value}</span>
    </div>
  );
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener?.('change', handler);
    return () => mql.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}
