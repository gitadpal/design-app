import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Clock, Sparkles } from 'lucide-react';
import type { GalleryCampaign } from '../../data/galleryCampaigns';
import { PAYOUT_RANGE } from '../../data/galleryCampaigns';
import { CATEGORIES } from './campaignCategories';
import { formatPayout } from './formatPayout';

export type ChromeLevel = 'out' | 'mid' | 'in';

interface CampaignCardProps {
  campaign: GalleryCampaign;
  slotted?: boolean;
  chrome: ChromeLevel;
  isLit?: boolean;
  onTap?: () => void;
}

const IMAGE_ASPECT = '5 / 7';
const FRAME_INTERVAL_MS = 1100;

function useFrameCycle(frameCount: number, active: boolean): number {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!active || frameCount <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % frameCount), FRAME_INTERVAL_MS);
    return () => clearInterval(t);
  }, [active, frameCount]);
  useEffect(() => {
    if (!active) setIdx(0);
  }, [active]);
  return idx;
}

function payoutIntensity(payout: number): number {
  const { min, max } = PAYOUT_RANGE;
  if (max === min) return 0.5;
  return 0.25 + 0.75 * ((payout - min) / (max - min));
}

export function CampaignCard({ campaign, slotted, chrome, isLit, onTap }: CampaignCardProps) {
  const category = CATEGORIES[campaign.category];
  const hasFrames = !!campaign.frames && campaign.frames.length > 1;
  const frameIdx = useFrameCycle(hasFrames ? campaign.frames!.length : 0, !!isLit && hasFrames);
  const activeFrame = hasFrames ? campaign.frames![frameIdx] : null;
  const displayImage = activeFrame?.image ?? campaign.image;
  const displayPayout = activeFrame?.tokensPerCast ?? campaign.tokensPerCast;
  const intensity = payoutIntensity(displayPayout);
  const poolClaimedPct = Math.min(100, Math.max(0, 100 - campaign.poolRemaining));

  const auraColor = category.color;
  const auraShadow = slotted
    ? '0 0 24px 4px rgba(0,255,194,0.45), 0 0 48px 12px rgba(188,19,254,0.40)'
    : `0 0 ${10 + intensity * 22}px ${intensity * 8}px ${auraColor}${Math.round(intensity * 90)
        .toString(16)
        .padStart(2, '0')}, 0 0 ${24 + intensity * 36}px ${intensity * 12}px ${auraColor}40`;

  const isTrending = !!campaign.trending && !!isLit;
  const flameLow = ', 0 0 14px 2px rgba(255,106,26,0.22)';
  const flameHigh = ', 0 0 30px 8px rgba(255,72,18,0.48)';
  const animatedShadow = isTrending
    ? [auraShadow + flameLow, auraShadow + flameHigh, auraShadow + flameLow]
    : auraShadow;

  const tight = chrome === 'out';

  return (
    <motion.button
      type="button"
      onClick={onTap}
      whileTap={{ scale: 0.97 }}
      className="relative block w-full h-full text-left rounded-lg focus:outline-none"
      style={{
        background: slotted
          ? 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)'
          : '#1A1A1A',
        padding: slotted ? 1.5 : 0.5,
      }}
      animate={{ boxShadow: animatedShadow }}
      transition={{
        boxShadow: isTrending
          ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.25 },
      }}
    >
      <div
        className="relative w-full h-full rounded-[7px] overflow-hidden"
        style={{
          background: '#181818',
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")',
          backgroundBlendMode: 'overlay',
        }}
      >
        <div
          className="relative w-full overflow-hidden"
          style={{ aspectRatio: IMAGE_ASPECT, backgroundColor: '#0A0A0A' }}
        >
          {hasFrames ? (
            campaign.frames!.map((f, i) => (
              <img
                key={i}
                src={f.image}
                alt={campaign.title}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                loading="lazy"
                style={{
                  objectFit: 'cover',
                  filter: 'contrast(1.04) brightness(0.96)',
                  opacity: i === frameIdx ? 1 : 0,
                }}
              />
            ))
          ) : (
            <img
              src={displayImage}
              alt={campaign.title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              style={{ objectFit: 'cover', filter: 'contrast(1.04) brightness(0.96)' }}
            />
          )}

          {/* 顶部类目标签 */}
          {!slotted && (
            <div
              className="absolute top-1.5 left-1.5 rounded-full px-1.5 py-0.5 flex items-center gap-1 pointer-events-none"
              style={{
                background: 'rgba(10,10,10,0.65)',
                border: `1px solid ${category.color}55`,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: category.color }}
              />
              <span
                className="font-semibold leading-none"
                style={{ fontSize: tight ? 8 : 9, color: '#fff' }}
              >
                {category.label}
              </span>
            </div>
          )}

          {/* LIVE 展示中浮层 */}
          {slotted && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(0,255,194,0.30) 0%, rgba(188,19,254,0.34) 100%)',
                  mixBlendMode: 'multiply',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'rgba(0,0,0,0.62)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(60% 40% at 50% 42%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none overflow-hidden"
              >
                <div
                  className="absolute inset-y-0 w-1/2 in-cast-shimmer"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)',
                  }}
                />
              </div>
              <div
                className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 pointer-events-none"
              >
                <span
                  className="relative flex items-center justify-center"
                  style={{
                    width: tight ? 12 : chrome === 'mid' ? 16 : 20,
                    height: tight ? 12 : chrome === 'mid' ? 16 : 20,
                  }}
                >
                  <span
                    className="absolute inset-0 rounded-full animate-ping"
                    style={{ background: '#00FFC2', opacity: 0.75 }}
                  />
                  <span
                    className="relative rounded-full"
                    style={{
                      width: tight ? 7 : chrome === 'mid' ? 9 : 11,
                      height: tight ? 7 : chrome === 'mid' ? 9 : 11,
                      background: '#00FFC2',
                      boxShadow:
                        '0 0 10px rgba(0,255,194,1), 0 0 18px rgba(0,255,194,0.7)',
                    }}
                  />
                </span>
                <span
                  className="font-black uppercase text-white leading-none whitespace-nowrap"
                  style={{
                    fontSize: tight ? 22 : chrome === 'mid' ? 32 : 42,
                    letterSpacing: '0.08em',
                    textShadow:
                      '0 2px 10px rgba(0,0,0,0.85), 0 0 14px rgba(0,255,194,0.6), 0 0 22px rgba(188,19,254,0.45)',
                  }}
                >
                  LIVE
                </span>
              </div>
            </>
          )}

          {/* 底部标题 + 时长 */}
          <div
            className="absolute left-0 right-0 bottom-0 pointer-events-none flex items-end"
            style={{
              height: tight ? '34%' : '30%',
              background:
                'linear-gradient(to bottom, rgba(10,10,10,0) 0%, rgba(10,10,10,0.72) 55%, rgba(10,10,10,0.92) 100%)',
            }}
          >
            <div className="w-full px-1.5 pb-1 flex items-end gap-1">
              <span
                className="block font-bold text-white leading-tight flex-1 min-w-0"
                style={{
                  fontSize: tight ? 9.5 : chrome === 'mid' ? 11 : 12,
                  textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                  display: '-webkit-box',
                  WebkitLineClamp: tight ? 1 : 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {campaign.advertiser}
              </span>
              {hasFrames && (
                <Play
                  className="shrink-0 text-white/80"
                  style={{ width: tight ? 8 : 10, height: tight ? 8 : 10 }}
                  fill="currentColor"
                />
              )}
              <div
                className="flex items-center gap-0.5 shrink-0 rounded-full"
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  padding: tight ? '1.5px 5px' : '2px 6px',
                  boxShadow:
                    '0 0 8px 2px rgba(255,255,255,0.12), 0 0 14px 4px rgba(255,255,255,0.06)',
                }}
              >
                <Clock
                  className="text-white/85"
                  style={{ width: tight ? 8 : 9, height: tight ? 8 : 9 }}
                  strokeWidth={2}
                />
                <span
                  className="font-semibold text-white tabular-nums leading-none"
                  style={{ fontSize: tight ? 8.5 : 9.5 }}
                >
                  {campaign.durationHours}小时
                </span>
              </div>
            </div>
          </div>
        </div>

        <ProgressFooter
          campaign={campaign}
          category={category}
          slotted={!!slotted}
          tight={tight}
          chrome={chrome}
          payout={displayPayout}
          poolClaimedPct={poolClaimedPct}
        />
      </div>
    </motion.button>
  );
}

function ProgressFooter({
  campaign,
  category,
  slotted,
  tight,
  chrome,
  payout,
  poolClaimedPct,
}: {
  campaign: GalleryCampaign;
  category: { color: string; label: string };
  slotted: boolean;
  tight: boolean;
  chrome: ChromeLevel;
  payout: number;
  poolClaimedPct: number;
}) {
  const remainingPct = Math.max(0, 100 - poolClaimedPct);
  const accent = slotted ? '#FFFFFF' : category.color;
  const fillGradient = slotted
    ? 'linear-gradient(135deg, rgba(0,255,194,0.55) 0%, rgba(188,19,254,0.55) 100%)'
    : `linear-gradient(90deg, ${category.color}80 0%, ${category.color}40 100%)`;

  const height = tight ? 44 : chrome === 'mid' ? 52 : 60;
  const bigSize = tight ? 22 : chrome === 'mid' ? 28 : 34;
  const amountSize = tight ? 14 : chrome === 'mid' ? 18 : 22;
  const symbolSize = tight ? 8 : chrome === 'mid' ? 9.5 : 11;
  const padX = tight ? 7 : chrome === 'mid' ? 8 : 10;
  const discSize = height * 1.4;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        height,
        background: '#141414',
        borderTop: slotted
          ? '1px solid rgba(255,255,255,0.18)'
          : `1px solid ${category.color}66`,
      }}
    >
      {/* 柔和星点水印 */}
      <div
        className="absolute flex items-center justify-center pointer-events-none"
        style={{
          width: discSize,
          height: discSize,
          right: -discSize * 0.12,
          top: -discSize * 0.15,
          opacity: 0.14,
        }}
      >
        <Sparkles style={{ width: discSize * 0.65, height: discSize * 0.65, color: category.color }} />
      </div>

      {/* 剩余进度填充 */}
      <div
        className="absolute inset-y-0 left-0"
        style={{
          width: `${remainingPct}%`,
          background: fillGradient,
          boxShadow: slotted ? 'none' : `inset 0 0 24px ${category.color}33`,
        }}
      />

      <div
        className="absolute inset-y-0 left-0"
        style={{
          width: '50%',
          background:
            'linear-gradient(to left, transparent 0%, rgba(20,20,20,0.7) 100%)',
        }}
      />

      {/* 剩余百分比 */}
      <span
        className="absolute inline-flex items-baseline gap-0.5 font-bold tabular-nums leading-none"
        style={{
          left: padX,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: bigSize,
          color: accent,
          textShadow: '0 1px 6px rgba(0,0,0,0.55)',
          letterSpacing: '-0.02em',
        }}
      >
        <span>
          {Math.round(remainingPct)}
          <span style={{ fontSize: bigSize * 0.55, marginLeft: 1 }}>%</span>
        </span>
        {!tight && (
          <span style={{ fontSize: Math.max(8, symbolSize * 0.85), opacity: 0.72, fontWeight: 600 }}>
            剩余
          </span>
        )}
      </span>

      {/* 星点奖励数字 */}
      {(() => {
        const { value, scale, symbol } = formatPayout(payout, campaign.tokenSymbol);
        return (
          <div
            className="absolute flex flex-col items-end leading-none"
            style={{
              right: padX,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          >
            <span
              className="font-bold text-white tabular-nums leading-none"
              style={{
                fontSize: amountSize,
                textShadow:
                  '0 1px 3px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.55)',
                letterSpacing: '-0.01em',
              }}
            >
              +{value}
              {scale && (
                <span
                  style={{
                    fontSize: amountSize * 1.05,
                    marginLeft: 1,
                    color: accent,
                    textShadow: `0 0 6px ${accent}66, 0 1px 2px rgba(0,0,0,0.8)`,
                    fontWeight: 900,
                  }}
                >
                  {scale}
                </span>
              )}
            </span>
            <span
              className="font-semibold text-white/90 leading-none"
              style={{
                fontSize: symbolSize,
                marginTop: 2,
                textShadow:
                  '0 1px 2px rgba(0,0,0,0.80), 0 0 4px rgba(0,0,0,0.50)',
              }}
            >
              {symbol}
            </span>
          </div>
        );
      })()}
    </div>
  );
}
