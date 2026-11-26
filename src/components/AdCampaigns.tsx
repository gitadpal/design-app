import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  Coins,
  TrendingUp,
  Users,
  ChevronRight,
  Timer,
  Gift,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Zap,
  Info,
  CalendarDays,
  Shield,
  Nfc,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import iphoneBackImg from 'figma:asset/771d461e7de4d0c40d4ef5fcc5c59768d30ec60e.png';
import { EinkCasePrompt } from './EinkCasePrompt';
import { PullToRefresh } from './PullToRefresh';
import { useAuth } from '../auth';
import { HoldToCastButton } from './HoldToCastButton';
import { formatPayout } from './CampaignGallery/formatPayout';
import { CATEGORIES } from './CampaignGallery/campaignCategories';
import { GALLERY_CAMPAIGNS } from '../data/galleryCampaigns';
import { earnPoints, recordCampaignCompletion, useCampaignHistory, usePoints } from '../data/pointsStore';

interface AdCampaignsProps {
  view: 'main' | 'campaign-detail' | 'cast-preview' | 'bonus-rewards' | 'active-commitment' | 'participation-history';
  setView: (view: 'main' | 'campaign-detail' | 'cast-preview' | 'bonus-rewards' | 'active-commitment' | 'participation-history') => void;
  selectedCampaignId: number | null;
  setSelectedCampaignId: (id: number | null) => void;
  activeCommitment: any;
  setActiveCommitment: (commitment: any) => void;
  einkCaseAttached: boolean;
  onGoToWallet: () => void;
}

export function AdCampaigns({
  view,
  setView,
  selectedCampaignId,
  setSelectedCampaignId,
  activeCommitment,
  setActiveCommitment,
  einkCaseAttached,
}: AdCampaignsProps) {
  const { authenticated, login } = useAuth();
  const points = usePoints();
  const campaignHistory = useCampaignHistory();
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [isFastForwarding, setIsFastForwarding] = useState(false);
  const fastForwardRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showEinkPrompt, setShowEinkPrompt] = useState(false);
  const [isNfcWriting, setIsNfcWriting] = useState(false);
  const [completedTaskIds, setCompletedTaskIds] = useState<number[]>([]);

  useEffect(() => {
    return () => {
      if (fastForwardRef.current) {
        clearInterval(fastForwardRef.current);
        fastForwardRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (view === 'main') {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 600);
      return () => clearTimeout(timer);
    }
  }, [view]);

  useEffect(() => {
    if (activeCommitment && !isFastForwarding) {
      const updateTimer = () => {
        const elapsed = Date.now() - activeCommitment.startTime;
        const totalDuration = activeCommitment.duration * 60 * 60 * 1000;
        const remaining = Math.max(0, totalDuration - elapsed);
        const progressPercent = Math.min(100, (elapsed / totalDuration) * 100);

        setTimeRemaining(remaining);
        setProgress(progressPercent);
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [view, activeCommitment, isFastForwarding]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    setIsRefreshing(false);
    toast.success('活动列表已刷新');
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}时 ${minutes}分 ${seconds}秒`;
  };

  const handleFastForward = () => {
    if (!activeCommitment || fastForwardRef.current) return;
    setIsFastForwarding(true);

    let currentProgress = progress;
    fastForwardRef.current = setInterval(() => {
      currentProgress += 8;
      if (currentProgress >= 100) {
        const totalDuration = activeCommitment.duration * 60 * 60 * 1000;
        setActiveCommitment({
          ...activeCommitment,
          startTime: Date.now() - totalDuration,
        });

        setProgress(100);
        setTimeRemaining(0);
        if (fastForwardRef.current) {
          clearInterval(fastForwardRef.current);
          fastForwardRef.current = null;
        }
        setIsFastForwarding(false);
      } else {
        setProgress(currentProgress);
        setTimeRemaining(prev => Math.max(0, prev - (activeCommitment.duration * 60 * 60 * 1000 * 0.08)));
      }
    }, 80);
  };

  const handleClaimPoints = () => {
    if (!activeCommitment) return;
    if (!authenticated) {
      toast.info('请先登录账号后领取星点奖励');
      login();
      return;
    }
    const amount = Number(activeCommitment.reward) || 0;
    earnPoints(amount, activeCommitment.title, '品牌投屏完成');
    recordCampaignCompletion({
      campaignTitle: activeCommitment.title,
      duration: Number(activeCommitment.duration) || 3,
      reward: amount,
      image: activeCommitment.image || '/poster/startbright.jpg',
    });
    toast.success(`已领取 +${amount} 星点！`, {
      description: '已自动计入你的星点余额',
    });
    setActiveCommitment(null);
    setView('main');
  };

  const EmptyState = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <div className="w-16 h-16 bg-soft-1 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-soft-4" />
      </div>
      <h3 className="mb-2 text-foreground">{title}</h3>
      <p className="text-sm text-soft-3 max-w-sm">{description}</p>
    </motion.div>
  );

  const LoadingSkeleton = () => (
    <div className="pb-6">
      <div className="px-4 pt-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4 text-center">
                <Skeleton className="w-5 h-5 mx-auto mb-2 rounded-full" />
                <Skeleton className="h-6 w-12 mx-auto mb-1" />
                <Skeleton className="h-3 w-16 mx-auto" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <div className="px-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-0">
              <Skeleton className="w-full h-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const campaigns = GALLERY_CAMPAIGNS.map((c) => ({
    ...c,
    reward: c.tokensPerCast,
    duration: c.durationHours,
    completions: c.edition,
    categoryMeta: CATEGORIES[c.category],
  }));

  const bonusTasks = [
    { id: 1, title: '观看大疆新品短片', points: 30, duration: '30 秒', icon: '🎥' },
    { id: 2, title: '浏览特斯拉设计故事', points: 25, duration: '1 分钟', icon: '✨' },
    { id: 3, title: '完成用户兴趣小问卷', points: 50, duration: '2 分钟', icon: '📋' },
    { id: 4, title: '评价墨水屏显示效果', points: 15, duration: '10 秒', icon: '⭐' },
  ];

  // 参与记录页
  if (view === 'participation-history') {
    const timeOrder: Record<string, number> = {
      '刚刚': 0,
      '2小时前': 2,
      '2天前': 48,
      '4天前': 96,
      '6天前': 144,
    };
    const sortedHistory = [...campaignHistory].sort((a, b) => {
      const aTime = timeOrder[a.completedAt] ?? 999;
      const bTime = timeOrder[b.completedAt] ?? 999;
      return sortOrder === 'desc' ? aTime - bTime : bTime - aTime;
    });

    return (
      <div className="min-h-screen bg-background">
        <div
          className="sticky top-0 z-10"
          style={{
            background:
              'radial-gradient(140% 200% at 12.5% 0%, rgba(34,197,94,0.16) 0%, rgba(34,197,94,0.05) 32%, transparent 70%), ' +
              'linear-gradient(to bottom, rgba(10,10,10,0.18) 0%, transparent 100%)',
            backdropFilter: 'blur(14px) saturate(1.5)',
            WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
          }}
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-5">
            <button
              onClick={() => setView('main')}
              className="flex items-center gap-1 text-sm font-medium text-foreground active:scale-95 transition"
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
              <span>返回</span>
            </button>
            <h2 className="text-base font-semibold tracking-tight text-foreground">参与记录</h2>
            <div className="w-12" />
          </div>
        </div>

        <div className="px-4 py-4">
          {!authenticated ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center space-y-3">
              <p className="text-sm text-soft-3">登录后即可查看与同步你的品牌活动参与记录。</p>
              <button
                onClick={() => login()}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0A0A0A]"
                style={{ background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)' }}
              >
                立即登录
              </button>
            </div>
          ) : (
          <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold tracking-tight text-foreground">已完成投屏</h3>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="flex items-center gap-1 text-xs font-semibold active:scale-95 transition rounded-full px-3 py-1.5"
              style={{
                color: '#22c55e',
                background: 'rgba(34,197,94,0.12)',
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                boxShadow:
                  '0 0 8px 2px rgba(34,197,94,0.14), 0 0 16px 4px rgba(34,197,94,0.07)',
              }}
            >
              <span>{sortOrder === 'desc' ? '最新优先' : '最早优先'}</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${sortOrder === 'asc' ? 'rotate-90' : '-rotate-90'}`} />
            </button>
          </div>

          <div className="hairline-fade-t">
            {sortedHistory.map((participation) => (
              <div
                key={participation.id}
                className="flex gap-3 py-3 hairline-fade-b active:bg-soft-2 transition-colors"
              >
                <div className="w-14 h-14 bg-soft-1 rounded-md overflow-hidden flex-shrink-0">
                  <img
                    src={participation.image}
                    alt={participation.campaignTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="text-sm text-foreground flex-1 truncate font-medium">{participation.campaignTitle}</div>
                    <div className="text-base font-bold tabular-nums text-[#00FFC2] flex-shrink-0 leading-snug">+{participation.reward} 星点</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs mb-1.5">
                    <span className="flex items-center gap-1 text-soft-3">
                      <Clock className="w-3 h-3" />
                      {participation.duration}小时
                    </span>
                    <span className="text-soft-4">·</span>
                    <span className="text-soft-3">{participation.completedAt}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      style={{
                        background: 'rgba(34,197,94,0.14)',
                        color: '#22c55e',
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      已发放
                    </span>
                    <span className="text-[11px] font-mono text-soft-3">
                      {participation.orderCode}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </>
          )}
        </div>
      </div>
    );
  }

  const selectedCampaign = campaigns.find(c => c.id === selectedCampaignId);

  // 进行中活动空态兜底
  if (view === 'active-commitment' && !activeCommitment) {
    return (
      <div className="min-h-screen bg-background px-4 pt-6">
        <button
          onClick={() => setView('main')}
          className="flex items-center gap-1 text-sm font-medium text-foreground mb-6"
        >
          <ChevronRight className="w-5 h-5 rotate-180" />
          <span>返回</span>
        </button>
        <EmptyState
          icon={Sparkles}
          title="暂无展示中的品牌任务"
          description="前往「赚取」选择海报并投屏到墨水屏壳即可累计星点奖励。"
        />
      </div>
    );
  }

  // 进行中活动状态页
  if (view === 'active-commitment' && activeCommitment) {
    const isComplete = progress >= 100;

    return (
      <div
        className="relative pb-8 bg-background overflow-hidden"
        style={{ minHeight: 'max(100vh, 100%)' }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none" data-backdrop-image-wrap>
          <img
            src={activeCommitment.image}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-125"
            style={{ filter: 'blur(48px) saturate(1.5) brightness(var(--backdrop-brightness))' }}
          />
          <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
          <div
            className="absolute inset-0"
            style={{
              opacity: 'var(--backdrop-grain-opacity)',
              mixBlendMode: 'var(--backdrop-grain-blend)' as any,
              background: 'url("data:image/svg+xml,%3Csvg viewBox=\' 0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")',
            }}
          />
        </div>

        <div className="relative z-[1]">
          <div
            className="sticky top-0 z-20 backdrop-blur-md bg-scrim"
            style={{
              maskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
            }}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-5">
              <button
                onClick={() => setView('main')}
                className="flex items-center gap-1 text-foreground"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span className="text-sm">返回</span>
              </button>
              <h2 className="text-base font-semibold text-foreground">展示状态</h2>
              <div className="w-16" />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center pt-6 px-4"
          >
            <div className="relative w-full max-w-[280px]">
              <div
                className="absolute inset-0 rounded-2xl blur-2xl opacity-50"
                style={{
                  background: isComplete
                    ? 'linear-gradient(135deg, #00FFC2, #00d9a8)'
                    : 'linear-gradient(135deg, #00FFC2, #BC13FE)',
                  transform: 'scale(1.06)',
                }}
              />
              <div
                className="relative rounded-2xl p-[2px]"
                style={{
                  background: isComplete
                    ? 'linear-gradient(135deg, #00FFC2, #00d9a8)'
                    : 'linear-gradient(135deg, #00FFC2, #BC13FE)',
                }}
              >
                <img
                  src={activeCommitment.image}
                  alt={activeCommitment.title}
                  className="w-full aspect-[100/149] object-cover rounded-2xl block"
                  style={{ filter: 'contrast(1.04) brightness(0.98)' }}
                />
                {isComplete && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-emerald-900/70 via-emerald-900/20 to-transparent flex items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', duration: 0.6 }}
                      className="text-center"
                    >
                      <CheckCircle2 className="w-14 h-14 mx-auto mb-1.5" style={{ color: '#00FFC2' }} />
                      <div className="text-xl font-bold text-foreground drop-shadow-sm">展示已完成</div>
                    </motion.div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="text-center mt-5 px-6"
          >
            <h1 className="text-xl font-bold text-foreground drop-shadow-sm mb-2">{activeCommitment.title}</h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-glass bg-glass-1 backdrop-blur-md text-xs text-soft-1">
              <Timer className="w-3.5 h-3.5" style={{ color: '#00FFC2' }} />
              {isComplete ? '可领取星点奖励' : 'LIVE · 正在展示中'}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3 }}
            className="mx-6 mt-5 rounded-xl p-4 border border-glass bg-glass-1 backdrop-blur-md"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[10px] tracking-wider text-soft-3 mb-1">
                  {isComplete ? '已完成' : '剩余时长'}
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {isComplete ? '0时 0分 0秒' : formatTime(timeRemaining)}
                </div>
              </div>
              <div className="text-right">
                <div
                  className="text-[10px] tracking-wider mb-1 font-semibold text-soft-3"
                  style={{ color: activeCommitment.categoryColor || undefined }}
                >
                  {activeCommitment.categoryLabel ?? '活动奖励'}
                </div>
                {(() => {
                  const fmt = formatPayout(activeCommitment.reward, '星点');
                  return (
                    <div className="text-2xl font-bold flex items-baseline gap-1 justify-end" style={{ color: '#00FFC2' }}>
                      <Coins className="w-5 h-5 self-center" />
                      <span className="tabular-nums">+{fmt.value}</span>
                      {fmt.scale && (
                        <span style={{ fontWeight: 900, fontSize: '1.05em', textShadow: '0 0 8px rgba(0,255,194,0.5)' }}>
                          {fmt.scale}
                        </span>
                      )}
                      <span className="text-sm opacity-80">{fmt.symbol}</span>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-soft-3">展示进度</span>
                <span className="text-foreground font-semibold">{progress.toFixed(1)}%</span>
              </div>
              <div className="h-2 rounded-full bg-soft-1 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    background: isComplete
                      ? 'linear-gradient(90deg, #00FFC2, #00d9a8)'
                      : 'linear-gradient(90deg, #00FFC2, #BC13FE)',
                  }}
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.4 }}
            className="mx-6 mt-3 rounded-xl p-4 border border-glass bg-glass-1 backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#00FFC2' }} />
              <div className="text-sm text-soft-1 space-y-1">
                {isComplete ? (
                  <>
                    <p>本次品牌投屏已顺利完成</p>
                    <p>点击下方按钮立即领取星点奖励</p>
                    <p>星点将直接存入你的账号余额</p>
                  </>
                ) : (
                  <>
                    <p>请保持手机壳正常展示当前海报</p>
                    <p>可使用下方「加速体验」快速演示结算流程</p>
                    <p>展示结束后即可领取全部星点奖励</p>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.45 }}
            className="mx-6 mt-6"
          >
            {isComplete ? (
              <button
                onClick={handleClaimPoints}
                className="w-full h-14 rounded-xl font-bold text-base flex items-center justify-center gap-2.5 transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg, #00FFC2, #00d9a8)', color: '#0a0a0a', boxShadow: '0 0 32px rgba(0,255,194,0.35)' }}
              >
                <Coins className="w-5 h-5" />
                {(() => {
                  const fmt = formatPayout(activeCommitment.reward, '星点');
                  return (
                    <span className="flex items-baseline gap-1">
                      领取 +{fmt.value}
                      {fmt.scale && <span style={{ fontWeight: 900 }}>{fmt.scale}</span>}
                      <span>{fmt.symbol}</span>
                    </span>
                  );
                })()}
              </button>
            ) : (
              <button
                onClick={handleFastForward}
                disabled={isFastForwarding}
                className="w-full h-14 rounded-xl font-semibold text-base flex items-center justify-center gap-2.5 transition-all active:scale-95 border border-glass bg-glass-2 hover:bg-glass-1 backdrop-blur-md text-foreground disabled:opacity-60"
              >
                {isFastForwarding ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    正在加速模拟…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" style={{ color: '#00FFC2' }} />
                    加速体验（演示）
                  </>
                )}
              </button>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // 活动详情页
  if (view === 'campaign-detail' && selectedCampaign) {
    const handleStartCampaign = () => {
      setView('cast-preview');
    };

    const endMs = selectedCampaign.endDate ? new Date(selectedCampaign.endDate).getTime() : Date.now();
    const daysLeft = Math.max(0, Math.ceil((endMs - new Date('2026-07-10').getTime()) / (1000 * 60 * 60 * 24)));
    const claimedPercent = 100 - selectedCampaign.poolRemaining;

    return (
      <>
      <div
        className="relative bg-background pb-6 overflow-hidden"
        style={{ minHeight: 'max(100vh, 100%)' }}
      >
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={selectedCampaign.image}
            alt=""
            className="absolute inset-0 w-full h-full object-cover scale-125"
            style={{ filter: 'blur(48px) saturate(1.5) brightness(var(--backdrop-brightness))' }}
          />
          <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
          <div
            className="absolute inset-0"
            style={{
              opacity: 'var(--backdrop-grain-opacity)',
              mixBlendMode: 'var(--backdrop-grain-blend)' as any,
              background: 'url("data:image/svg+xml,%3Csvg viewBox=\' 0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")',
            }}
          />
        </div>

        <div className="relative z-[1]">
        <div
          className="sticky top-0 z-20 backdrop-blur-md bg-scrim"
          style={{
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
          }}
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-5">
            <button
              onClick={() => setView('main')}
              className="flex items-center gap-1 text-foreground"
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
              <span className="text-sm">返回</span>
            </button>
            <h2 className="text-base font-semibold text-foreground">活动详情</h2>
            <div className="w-12" />
          </div>
        </div>

        <div className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-300 rounded-full opacity-20 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-300 rounded-full opacity-20 blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-pink-200 rounded-full opacity-15 blur-2xl" />

          <motion.div
            initial={{ opacity: 0, x: 40, rotateY: -15 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-[-80px] top-[12px] w-[360px] pointer-events-none z-[2]"
          >
            <img
              src={iphoneBackImg}
              alt="星坞 设备预览"
              className="w-full h-auto object-contain"
              style={{ filter: 'drop-shadow(0 20px 50px rgba(139, 92, 246, 0.3)) drop-shadow(0 8px 16px rgba(59, 130, 246, 0.2))' }}
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="absolute overflow-hidden z-10"
              style={{
                top: '222px',
                left: '99px',
                borderRadius: '7px',
              }}
            >
              <img
                src={selectedCampaign.image}
                alt={selectedCampaign.title}
                className="w-[168px] h-[250px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/5 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-white/15 pointer-events-none rounded-[6px]" />
            </motion.div>
          </motion.div>

          <div
            className="absolute inset-x-0 top-0 z-[3] pointer-events-none"
            style={{
              height: '170px',
              background: 'linear-gradient(to bottom, rgba(30,20,50,0.7) 0%, rgba(60,50,80,0.35) 40%, transparent 100%)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              maskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)',
            }}
          />

          <div className="relative z-[4] px-4 pt-6 pb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-3"
            >
              <Badge
                className="text-soft-1 border rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] shadow-none"
                style={{
                  background: 'rgba(0,255,194,0.10)',
                  borderColor: 'rgba(0,255,194,0.28)',
                }}
              >
                <Sparkles className="w-2.5 h-2.5 mr-1 opacity-80" />
                {selectedCampaign.categoryMeta.label} · {selectedCampaign.advertiser}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-3 text-[24px] font-bold text-foreground leading-tight"
            >
              {selectedCampaign.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-soft-2 text-sm leading-relaxed max-w-[65%] mt-1"
            >
              {selectedCampaign.description}
            </motion.p>
          </div>

          <div className="relative z-[4] px-4 pb-6">
            <div className="w-[55%] space-y-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="relative overflow-hidden rounded-[10px] p-4 border border-emerald-200/50"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(236,253,245,0.6) 100%)',
                  backdropFilter: 'blur(2px)',
                  boxShadow: '0 4px 20px rgba(16, 185, 129, 0.12), 0 0 0 1px rgba(16, 185, 129, 0.06)',
                }}
              >
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-emerald-400 rounded-full opacity-20 blur-xl" />
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center">
                    <Zap className="w-3 h-3 text-foreground" />
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold tracking-wider">单次奖励</span>
                </div>
                {(() => {
                  const fmt = formatPayout(selectedCampaign.reward, '星点');
                  return (
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[32px] font-bold text-gradient-success leading-none tabular-nums">
                        +{fmt.value}
                        {fmt.scale && (
                          <span style={{ fontWeight: 900, marginLeft: 1, textShadow: '0 0 10px rgba(16,185,129,0.45)' }}>
                            {fmt.scale}
                          </span>
                        )}
                      </span>
                      <span className="text-sm text-emerald-600 font-medium">{fmt.symbol}</span>
                    </div>
                  );
                })()}
                <div className="mt-2.5 pt-2.5 border-t border-emerald-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3 h-3 text-emerald-500" />
                    <span className="text-[10px] text-emerald-600">
                      <span className="font-semibold text-emerald-700">{selectedCampaign.completions.toLocaleString()}</span> 人已参与
                    </span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="rounded-[10px] p-3.5 border border-purple-100/50"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(250,245,255,0.6) 100%)',
                  backdropFilter: 'blur(2px)',
                  boxShadow: '0 4px 16px rgba(139, 92, 246, 0.08)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-semibold text-soft-2 tracking-wider">奖池进度</span>
                  </div>
                  <span className="text-xs font-bold text-foreground">{claimedPercent}%</span>
                </div>

                <div className="relative h-2.5 bg-soft-1 rounded-full overflow-hidden shadow-inner mb-2.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${claimedPercent}%` }}
                    transition={{ duration: 1.2, delay: 0.6, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-full relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-white/20" />
                  </motion.div>
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <div>
                    <div className="text-[#00FFC2] font-medium">已发放</div>
                    <div className="text-sm font-bold text-foreground">
                      {(selectedCampaign.completions * selectedCampaign.reward).toLocaleString()}
                    </div>
                  </div>
                  <div className="w-px h-8 bg-soft-1" />
                  <div className="text-right">
                    <div className="text-[#BC13FE] font-medium">剩余奖池</div>
                    <div className="text-sm font-bold text-[#BC13FE]">
                      {Math.round(selectedCampaign.totalEdition * selectedCampaign.reward * (selectedCampaign.poolRemaining / 100)).toLocaleString()}
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="rounded-[10px] px-3 py-2.5 border border-blue-100/40"
                style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(2px)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-soft-3 tracking-wider font-medium">展示时长</span>
                  <span className="text-xs font-bold text-foreground">{selectedCampaign.duration}小时</span>
                </div>
                <div className="flex items-end gap-[3px]">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 0.6 + i * 0.05, duration: 0.3 }}
                      className={`flex-1 rounded-[2px] origin-bottom ${
                        i < selectedCampaign.duration
                          ? 'bg-gradient-to-t from-blue-500 to-blue-400'
                          : 'bg-soft-1'
                      }`}
                      style={{ height: `${12 + i * 1.5}px` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[8px] text-soft-4">1h</span>
                  <span className="text-[8px] text-soft-4">8h</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="px-4 mt-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
          >
            <Button
              className={`w-full h-14 text-base shadow-xl transition-all text-foreground ${
                einkCaseAttached && authenticated
                  ? 'hover:shadow-2xl'
                  : 'bg-soft-1 text-soft-4 cursor-pointer'
              }`}
              style={
                einkCaseAttached && authenticated
                  ? { background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: '#0A0A0A' }
                  : undefined
              }
              onClick={
                !einkCaseAttached
                  ? () => setShowEinkPrompt(true)
                  : !authenticated
                  ? () => login()
                  : handleStartCampaign
              }
            >
              <Nfc className="w-6 h-6 mr-2" />
              {!einkCaseAttached
                ? '请先激活墨水屏壳'
                : !authenticated
                ? '登录账号后参与'
                : '立即投屏赚星点'}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.75 }}
            className="flex items-center justify-center gap-1.5 mt-2.5"
          >
            <CalendarDays className="w-3 h-3 text-soft-3" />
            <span className="text-[11px] text-soft-3">
              {daysLeft > 0 ? (
                <>
                  活动将于 {selectedCampaign.endDate} 截止 · 剩余 <span className="text-orange-400 font-semibold">{daysLeft} 天</span>
                </>
              ) : (
                <span className="text-red-400 font-semibold">活动已结束</span>
              )}
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="px-4 mt-5"
        >
          <div className="rounded-[10px] overflow-hidden bg-card border border-soft-3">
            <div className="px-4 py-3 flex items-center gap-2 hairline-fade-b">
              <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)' }}>
                <Info className="w-3.5 h-3.5 text-[#0A0A0A]" strokeWidth={2} />
              </div>
              <span className="text-sm font-semibold text-foreground">参与规则</span>
            </div>

            <div className="px-4 py-3 space-y-2.5">
              {[
                `投屏后墨水屏画面将锁定展示 ${selectedCampaign.duration} 小时。`,
                '展示期间请保持画面稳定，系统将自动统计展示时长。',
                `完成后可在 24 小时内领取 +${selectedCampaign.reward} 星点至你的账号。`,
              ].map((text, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 + i * 0.08 }}
                  className="flex items-start gap-2"
                >
                  <span className="text-[10px] font-bold mt-0.5" style={{ color: '#00FFC2' }}>{i + 1}</span>
                  <span className="text-xs text-soft-2 leading-relaxed">{text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
        </div>
      </div>
      <EinkCasePrompt open={showEinkPrompt} onClose={() => setShowEinkPrompt(false)} />
      </>
    );
  }

  // 投屏确认预览页
  if (view === 'cast-preview' && selectedCampaign) {
    const handleCommitCast = async () => {
      if (isNfcWriting) return;
      setIsNfcWriting(true);
      await new Promise(resolve => setTimeout(resolve, 1800));
      setIsNfcWriting(false);
      setActiveCommitment({
        campaignId: selectedCampaign.id,
        title: `${selectedCampaign.advertiser} · ${selectedCampaign.title}`,
        reward: selectedCampaign.reward,
        tokenSymbol: '星点',
        categoryLabel: selectedCampaign.categoryMeta.label,
        categoryColor: selectedCampaign.categoryMeta.color,
        duration: selectedCampaign.duration,
        startTime: Date.now(),
        image: selectedCampaign.image,
      });
      toast.success('投屏成功！品牌海报正在展示中。');
      setView('main');
    };

    return (
      <>
        <div
          className="relative pb-8 bg-background overflow-hidden"
          style={{ minHeight: 'max(100vh, 100%)' }}
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none" data-backdrop-image-wrap>
            <img
              src={selectedCampaign.image}
              alt=""
              className="absolute inset-0 w-full h-full object-cover scale-125"
              style={{ filter: 'blur(48px) saturate(1.5) brightness(var(--backdrop-brightness))' }}
            />
            <div className="absolute inset-0" style={{ background: 'var(--backdrop-vignette)' }} />
            <div
              className="absolute inset-0"
              style={{
                opacity: 'var(--backdrop-grain-opacity)',
                mixBlendMode: 'var(--backdrop-grain-blend)' as any,
                background: 'url("data:image/svg+xml,%3Csvg viewBox=\' 0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")',
              }}
            />
          </div>

          <div className="relative z-[1]">
          <div
            className="sticky top-0 z-20 backdrop-blur-md bg-scrim"
            style={{
              maskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)',
            }}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-5">
              <button
                onClick={() => setView('campaign-detail')}
                className="flex items-center gap-1 text-foreground"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
                <span className="text-sm">返回</span>
              </button>
              <h2 className="text-base font-semibold text-foreground">投屏预览</h2>
              <div className="w-16" />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center pt-6 px-4"
          >
            <div className="relative w-full max-w-[340px]">
              <div
                className="absolute inset-0 rounded-2xl blur-2xl opacity-50"
                style={{ background: 'linear-gradient(135deg, #00FFC2, #BC13FE)', transform: 'scale(1.06)' }}
              />
              <div
                className="relative rounded-2xl p-[2px]"
                style={{ background: 'linear-gradient(135deg, #00FFC2, #BC13FE)' }}
              >
                <img
                  src={selectedCampaign.image}
                  alt={selectedCampaign.title}
                  className="w-full aspect-[100/149] object-cover rounded-2xl block"
                  style={{ filter: 'contrast(1.04) brightness(0.98)' }}
                />
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{ background: 'url("data:image/svg+xml,%3Csvg viewBox=\' 0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.035\'/%3E%3C/svg%3E")', opacity: 0.5 }}
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="text-center mt-5 px-6"
          >
            <h1 className="text-xl font-bold text-foreground drop-shadow-sm">
              {selectedCampaign.advertiser} · {selectedCampaign.title}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3 }}
            className="mx-6 mt-5 grid grid-cols-2 gap-3"
          >
            <div className="rounded-xl p-4 border border-glass bg-glass-1 backdrop-blur-md text-center">
              <Clock className="w-5 h-5 mx-auto mb-1.5 text-soft-2" />
              <div className="text-[10px] tracking-wider text-soft-3 mb-1">展示时长</div>
              <div className="text-lg font-bold text-foreground">{selectedCampaign.duration}<span className="text-sm text-soft-3 ml-0.5">小时</span></div>
            </div>
            <div className="rounded-xl p-4 border border-glass bg-glass-1 backdrop-blur-md text-center">
              <Coins className="w-5 h-5 mx-auto mb-1.5 text-[#00FFC2]" />
              <div className="text-[10px] tracking-wider text-soft-3 mb-1">奖励星点</div>
              <div className="text-lg font-bold text-foreground inline-flex items-baseline justify-center gap-1">
                <span className="tabular-nums">+{selectedCampaign.reward}</span>
                <span className="text-sm text-[#00FFC2]">星点</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.4 }}
            className="mx-6 mt-7"
          >
            <HoldToCastButton
              gradient="linear-gradient(135deg, #00FFC2, #00d9a8)"
              accent="#00FFC2"
              onCommit={handleCommitCast}
              disabled={isNfcWriting}
            />
            <p className="text-center text-xs text-soft-3 mt-3">
              长按确认投屏 — 墨水屏将连续展示 {selectedCampaign.duration} 小时
            </p>
          </motion.div>
          </div>
        </div>

        {isNfcWriting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            style={{ background: 'var(--modal-scrim)', backdropFilter: 'blur(6px)' }}
          >
            <motion.div
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md rounded-t-3xl px-8 py-10 text-center"
              style={{ background: 'var(--card)', borderTop: '1px solid var(--border)' }}
            >
              <div className="relative w-28 h-28 mx-auto mb-6">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border-2"
                    style={{ borderColor: '#00FFC2' }}
                    animate={{ scale: [1, 1.6 + i * 0.3], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, delay: i * 0.4, repeat: Infinity, ease: 'easeOut' }}
                  />
                ))}
                <div
                  className="absolute inset-0 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(0,255,194,0.12)', border: '2px solid rgba(0,255,194,0.4)' }}
                >
                  <Nfc className="w-10 h-10" style={{ color: '#00FFC2' }} />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">准备写入墨水屏</h3>
              <p className="text-sm text-soft-4 leading-relaxed">
                请将手机靠近墨水屏保护壳<br />正在同步展示画面
              </p>
              <div className="mt-6 flex items-center justify-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FFC2] animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FFC2] animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FFC2] animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </>
    );
  }

  // 额外星点任务页
  if (view === 'bonus-rewards') {
    return (
      <div className="min-h-screen">
        <div className="bg-card border-b border-border sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setView('main')}
              className="flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: '#BC13FE' }}
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
              <span>返回</span>
            </button>
            <h2 className="text-base font-semibold tracking-tight text-foreground">额外星点任务</h2>
            <div className="w-12" />
          </div>
        </div>

        <div className="px-4 mt-4 space-y-4">
          <Card className="bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border-border text-foreground">
            <CardContent className="p-6 text-center">
              <Gift className="w-12 h-12 mx-auto mb-3 opacity-90" style={{ color: '#00FFC2' }} />
              <div className="text-3xl font-bold mb-1 tabular-nums">{points.balance.toLocaleString()}</div>
              <div className="text-sm text-soft-2 mb-1">当前可用星点</div>
              <div className="text-xs text-soft-3">完成互动任务可获得额外星点加成</div>
            </CardContent>
          </Card>

          <div>
            <h3 className="px-1 mb-3 font-semibold text-foreground">可参与任务</h3>
            <div className="space-y-3">
              {bonusTasks.map((task) => {
                const done = completedTaskIds.includes(task.id);
                return (
                  <Card key={task.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex items-center p-4">
                        <div className="text-3xl mr-4">{task.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="mb-1 text-foreground font-medium truncate">{task.title}</div>
                          <div className="text-sm text-soft-3 flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.duration}
                            </span>
                            <span className="flex items-center gap-1 text-[#00FFC2]">
                              <Coins className="w-3 h-3" />
                              +{task.points} 星点
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          disabled={done}
                          onClick={() => {
                            setCompletedTaskIds((prev) => [...prev, task.id]);
                            earnPoints(task.points, task.title, '额外任务奖励');
                            toast.success(`已获得 +${task.points} 星点！`);
                          }}
                        >
                          {done ? '已完成' : '去完成'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading && view === 'main') {
    return <LoadingSkeleton />;
  }

  // 主列表视图（备用）
  return (
    <PullToRefresh onRefresh={handleRefresh}>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-4 pb-6 text-foreground min-h-screen"
    >
      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Coins, value: einkCaseAttached ? points.totalEarned.toLocaleString() : '0', label: '累计星点', delay: 0 },
            { icon: TrendingUp, value: einkCaseAttached ? '45' : '0', label: '参与次数', delay: 0.05 },
            { icon: Clock, value: einkCaseAttached ? '127h' : '0h', label: '展示时长', delay: 0.1 },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: stat.delay }}
            >
              <Card
                className="cursor-pointer bg-card border-soft-3 hover:border-soft-1 hover:bg-accent transition-all active:scale-[0.98]"
                onClick={() => einkCaseAttached ? setView('participation-history') : setShowEinkPrompt(true)}
              >
                <CardContent className="p-4 text-center">
                  <stat.icon className={`w-5 h-5 ${einkCaseAttached ? 'text-foreground' : 'text-soft-5'} mx-auto mb-2`} strokeWidth={1.75} />
                  <div className={`text-lg mb-0.5 tracking-tight ${einkCaseAttached ? 'text-foreground' : 'text-soft-4'}`}>{stat.value}</div>
                  <div className="text-xs text-soft-3">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeCommitment && (
          <motion.div
            className="px-4 mb-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="prism-ring">
            <Card
              className="relative overflow-hidden bg-card text-foreground border-0 cursor-pointer transition-all active:scale-[0.99]"
              onClick={() => setView('active-commitment')}
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-xs tracking-wider text-soft-3 mb-1">LIVE · 展示中</div>
                    <div className="text-lg truncate">{activeCommitment.title}</div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <div className="flex items-baseline gap-1 justify-end mb-1" style={{ color: 'var(--mint-on-surface)' }}>
                      <Coins className="w-5 h-5 self-center" strokeWidth={1.75} />
                      <span className="text-lg tracking-tight tabular-nums">+{activeCommitment.reward}</span>
                    </div>
                    <div className="text-xs text-soft-3">星点</div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-soft-2">剩余时间</span>
                    <span className="tabular-nums">{formatTime(timeRemaining)}</span>
                  </div>
                  <div className="relative h-1.5 w-full rounded-full bg-soft-1 overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300"
                      style={{
                        width: `${progress}%`,
                        background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)',
                      }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-soft-2">
                  <AlertCircle className="w-4 h-4" strokeWidth={1.75} />
                  <span>展示完成后即可领取星点</span>
                </div>
              </CardContent>
            </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="px-4 mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <button
          className="w-full text-left rounded-lg px-3 py-2.5 transition-all active:scale-[0.99] text-foreground border"
          style={{ background: 'rgba(0,255,194,0.08)', borderColor: 'rgba(0,255,194,0.30)' }}
          onClick={() => setView('bonus-rewards')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2" style={{ color: 'var(--mint-on-surface)' }}>
              <Gift className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="text-xs font-semibold">每日额外星点任务</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-soft-3" />
          </div>
        </button>
      </motion.div>

      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold tracking-tight text-foreground">可参与活动</h3>
          <Badge variant="outline" className="border-soft-2 text-soft-2 bg-transparent">
            {einkCaseAttached ? campaigns.length : 2} 个进行中
          </Badge>
        </div>

        {campaigns.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="暂无可参与活动"
            description="新的品牌海报活动即将上线，敬请期待"
          />
        ) : (
          <div className="space-y-3">
            {(einkCaseAttached ? campaigns : campaigns.slice(0, 2)).map((campaign, index) => {
              const claimedEstimate = Math.floor(campaign.completions * campaign.reward * 0.65);
              const progressPercent = campaign.poolRemaining;
              const locked = !einkCaseAttached;

              return (
                <motion.div
                  key={campaign.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Card
                    className={`overflow-hidden bg-card border-soft-3 transition-all ${
                      locked
                        ? 'opacity-50 cursor-pointer'
                        : 'cursor-pointer hover:border-soft-1 hover:bg-accent'
                    }`}
                    onClick={() => {
                      if (locked) {
                        setShowEinkPrompt(true);
                      } else {
                        setSelectedCampaignId(campaign.id);
                        setView('campaign-detail');
                      }
                    }}
                  >
                    <CardContent className="p-0">
                      <div className="relative">
                        <div className="flex gap-3 p-3 pb-2">
                          <div className="relative w-20 h-20 bg-soft-3 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={campaign.image}
                              alt={campaign.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="mb-1 truncate text-foreground font-medium">
                              {campaign.advertiser} · {campaign.title}
                            </div>
                            <p className="text-sm text-soft-3 mb-2 truncate">{campaign.description}</p>
                            <div className="flex items-center gap-3 text-xs">
                              <span className="flex items-center gap-1" style={{ color: 'var(--mint-on-surface)' }}>
                                <Coins className="w-3 h-3" strokeWidth={1.75} />
                                +{campaign.reward} 星点
                              </span>
                              <span className="flex items-center gap-1 text-soft-3">
                                <Clock className="w-3 h-3" strokeWidth={1.75} />
                                {campaign.duration}小时
                              </span>
                            </div>
                          </div>
                          {locked ? (
                            <Shield className="w-5 h-5 text-soft-5 flex-shrink-0 self-center" strokeWidth={1.75} />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-soft-4 flex-shrink-0 self-center" strokeWidth={1.75} />
                          )}
                        </div>
                      </div>

                      <div className="px-3 pb-2">
                        <div className="relative h-1 w-full rounded-full bg-soft-1 overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full"
                            style={{
                              width: `${progressPercent}%`,
                              background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)',
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-3 py-2 text-xs text-soft-3">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" strokeWidth={1.75} />
                          {campaign.completions.toLocaleString()} 人参与
                        </span>
                        <span className="flex items-center gap-1" style={{ color: 'var(--mint-on-surface)' }}>
                          <Coins className="w-3 h-3" strokeWidth={1.75} />
                          已发放 {claimedEstimate.toLocaleString()} 星点
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}

            {!einkCaseAttached && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <button
                  className="w-full rounded-xl border border-dashed border-soft-2 py-4 px-4 flex items-center justify-center gap-2 text-sm text-soft-4 hover:border-soft-1 hover:text-soft-3 transition-colors"
                  onClick={() => setShowEinkPrompt(true)}
                >
                  <Shield className="w-4 h-4" strokeWidth={1.75} />
                  <span>还有 {campaigns.length - 2} 个活动 — 激活墨水屏壳即可解锁</span>
                </button>
              </motion.div>
            )}
          </div>
        )}
      </div>

      <EinkCasePrompt open={showEinkPrompt} onClose={() => setShowEinkPrompt(false)} />
    </motion.div>
    </PullToRefresh>
  );
}
