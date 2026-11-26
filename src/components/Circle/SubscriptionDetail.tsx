import { useEffect, useState } from 'react';
import { ChevronLeft, Sparkles } from 'lucide-react';
import { Card } from '../ui/card';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import {
  CIRCLE_SUB_CATALOG,
  CIRCLE_SUBS,
  getSubPostsFor,
  seedTint,
} from '../../data/circleData';
import { CIRCLE_ACCENT, CIRCLE_ACCENT_BADGE, CIRCLE_TILE_ASPECT } from './constants';
import { useSubscription, markSubRead, subscribeTo } from './subsStore';
import { ManageSubscriptionSheet } from './ManageSubscriptionSheet';
import { SubscribeSheet } from './SubscribeSheet';
import { useAuth } from '../../auth';
import { toast } from 'sonner@2.0.3';

interface SubscriptionDetailProps {
  creatorHandle: string;
  onBack: () => void;
  onCastPost: (previewUrl: string, title: string) => void;
  castLocked?: boolean;
}

const dateOnly = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
};

export function SubscriptionDetail({ creatorHandle, onBack, onCastPost, castLocked }: SubscriptionDetailProps) {
  const { authenticated, login } = useAuth();
  const subscribedSub = useSubscription(creatorHandle);
  const fallbackSub =
    CIRCLE_SUB_CATALOG.find((s) => s.creatorHandle === creatorHandle) ??
    CIRCLE_SUBS.find((s) => s.creatorHandle === creatorHandle);
  const sub = subscribedSub ?? fallbackSub;
  const posts = getSubPostsFor(creatorHandle);
  const [manageOpen, setManageOpen] = useState(false);
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  const isSubscribed = authenticated && !!subscribedSub && subscribedSub.active !== false;

  useEffect(() => {
    if (isSubscribed) {
      markSubRead(creatorHandle);
    }
  }, [creatorHandle, isSubscribed]);

  if (!sub) return null;

  const heroPoster = posts[0]?.previewUrl;
  const pricePoints = sub.pricePoints ?? 300;

  const handlePrimaryFollow = () => {
    if (!authenticated) {
      toast.info('请先登录账号后再关注创作者');
      login();
      return;
    }
    if (sub.tier === 'paid') {
      setSubscribeOpen(true);
    } else {
      subscribeTo(sub);
      toast.success(`已关注「${sub.title}」`);
    }
  };

  const handlePosterClick = (previewUrl: string, title: string) => {
    if (sub.tier === 'paid' && !isSubscribed) {
      toast.info('请先登录并订阅后投屏专属海报');
      if (!authenticated) {
        login();
      } else {
        setSubscribeOpen(true);
      }
      return;
    }
    onCastPost(previewUrl, title);
  };

  return (
    <div className="pb-6 min-h-screen">
      <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={onBack} className="text-foreground" aria-label="返回">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-base font-semibold tracking-tight text-foreground">
            {sub.title}
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0">
          {heroPoster && (
            <ImageWithFallback
              src={heroPoster}
              alt=""
              className="w-full h-full object-cover"
              style={{ transform: 'scale(1.35)', filter: 'var(--hero-img-filter)' }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{ background: 'var(--hero-scrim)' }}
          />
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background: `radial-gradient(120% 100% at 50% 0%, ${CIRCLE_ACCENT}26 0%, transparent 68%)`,
            }}
          />
        </div>

        <div className="relative z-10 px-4 pt-7 pb-6 flex gap-4">
          {heroPoster ? (
            <div className="w-24 flex-shrink-0 self-start">
              <div
                className={`relative ${CIRCLE_TILE_ASPECT} rounded-2xl overflow-hidden`}
                style={{
                  boxShadow: `0 12px 32px rgba(0,0,0,0.55), 0 0 0 1.5px ${CIRCLE_ACCENT}66, 0 0 22px ${CIRCLE_ACCENT}33`,
                }}
              >
                <ImageWithFallback
                  src={heroPoster}
                  alt={sub.title}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.24) 0%, transparent 42%)' }}
                />
              </div>
            </div>
          ) : (
            <div
              className={`w-24 flex-shrink-0 self-start ${CIRCLE_TILE_ASPECT} rounded-2xl flex items-center justify-center`}
              style={{
                background: `linear-gradient(135deg, ${seedTint(sub.coverSeed)} 0%, ${CIRCLE_ACCENT} 100%)`,
                boxShadow: `0 8px 24px ${CIRCLE_ACCENT}33`,
              }}
            >
              <Sparkles className="w-9 h-9 text-white" />
            </div>
          )}

          <div className="flex-1 min-w-0 flex justify-between gap-3">
            <div className="min-w-0 flex flex-col">
              <div className="text-xs tabular-nums text-soft-2 truncate">{sub.creatorHandle}</div>
              <div className="text-lg font-semibold text-foreground leading-snug mt-0.5 line-clamp-2">
                {sub.title}
              </div>
              {sub.tagline && (
                <p className="mt-2 text-sm text-soft-2 italic line-clamp-3">「{sub.tagline}」</p>
              )}
            </div>

            <div className="flex-shrink-0 flex flex-col items-end justify-between gap-3">
              {authenticated && subscribedSub ? (
                <>
                  {subscribedSub.active === false ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-soft-2 text-soft-2 tracking-wider whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-soft-3" />
                      已退订
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-200 tracking-wider whitespace-nowrap">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: CIRCLE_ACCENT_BADGE }}
                      />
                      {subscribedSub.tier === 'paid' ? '星点私域' : '免费关注'}
                    </div>
                  )}
                  <button
                    onClick={() => setManageOpen(true)}
                    className="px-4 py-2 rounded-xl border border-glass bg-glass-1 text-sm font-medium text-foreground hover:bg-glass-2 transition whitespace-nowrap"
                  >
                    管理
                  </button>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-700 dark:text-amber-200 tracking-wider whitespace-nowrap">
                    {sub.tier === 'paid' ? `星点私域 · ${pricePoints}星点` : '免费关注'}
                  </div>
                  <button
                    onClick={handlePrimaryFollow}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-[#1A1A1A] transition active:scale-[0.98] whitespace-nowrap"
                    style={{ background: CIRCLE_ACCENT, boxShadow: `0 6px 16px ${CIRCLE_ACCENT}44` }}
                  >
                    {sub.tier === 'paid' ? '订阅' : '关注'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold tracking-tight text-foreground">
            专属海报 <span className="text-soft-3 font-normal">({posts.length})</span>
          </h3>
          {castLocked && (
            <span className="text-[11px] text-soft-3">活动展示中，暂无法切换画面</span>
          )}
        </div>
        <div className={`grid grid-cols-2 gap-3 ${castLocked ? 'opacity-50' : ''}`}>
          {posts.map((post) => (
            <Card
              key={post.id}
              onClick={() => handlePosterClick(post.previewUrl, post.title ?? sub.title)}
              className={`relative overflow-hidden transition-all bg-transparent border border-soft-2 ${castLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:border-amber-400/40'}`}
            >
              <div className={`relative ${CIRCLE_TILE_ASPECT}`}>
                <ImageWithFallback
                  src={post.previewUrl}
                  alt={post.title ?? ''}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 to-transparent p-2">
                  <div className="text-xs text-white/90 font-medium truncate">
                    {post.title ? `${post.title} · ${dateOnly(post.publishedAt)}` : dateOnly(post.publishedAt)}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {authenticated && subscribedSub && (
        <ManageSubscriptionSheet
          sub={subscribedSub}
          open={manageOpen}
          onClose={() => setManageOpen(false)}
        />
      )}

      <SubscribeSheet
        sub={sub}
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
      />
    </div>
  );
}
