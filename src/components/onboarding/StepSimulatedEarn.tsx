import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Coins, Check, ArrowRight, Smartphone } from 'lucide-react';
import type { SamplePhoto } from './samplePhotos';
import { getOnboardingTokens, type OnboardingTheme } from './onboardingTheme';

interface StepSimulatedEarnProps {
  castImage: SamplePhoto | null;
  onDone: () => void;
  theme: OnboardingTheme;
}

type Beat = 'device' | 'campaign' | 'swap' | 'earning' | 'claim' | 'finale';

const BEAT_SEQUENCE: { beat: Beat; ms: number }[] = [
  { beat: 'device', ms: 1500 },
  { beat: 'campaign', ms: 1500 },
  { beat: 'swap', ms: 1800 },
  { beat: 'earning', ms: 2400 },
  { beat: 'claim', ms: 1500 },
  { beat: 'finale', ms: 0 },
];

const CAMPAIGN = {
  brand: 'StridePro 迈步运动',
  title: '夜跑城市竞速',
  reward: 45,
  // E-ink-ready creative — dark silhouette on light bg
  imageGradient: 'linear-gradient(160deg, #1A1A1A 0%, #3a3a3a 100%)',
};

const DEMO_DEVICE = 'XINGWU-CN-A7F3';

export function StepSimulatedEarn({ castImage, onDone, theme }: StepSimulatedEarnProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [tokenCount, setTokenCount] = useState(0);
  const beat = BEAT_SEQUENCE[beatIndex].beat;
  const tokens = getOnboardingTokens(theme);

  useEffect(() => {
    if (beat === 'finale') return;
    const t = setTimeout(() => setBeatIndex((i) => i + 1), BEAT_SEQUENCE[beatIndex].ms);
    return () => clearTimeout(t);
  }, [beatIndex, beat]);

  // Animate token counter during 'earning' beat
  useEffect(() => {
    if (beat !== 'earning') return;
    const start = Date.now();
    const duration = 2000;
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setTokenCount(Math.round(eased * CAMPAIGN.reward));
      if (progress >= 1) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, [beat]);

  const beatReached = (target: Beat) =>
    BEAT_SEQUENCE.findIndex((b) => b.beat === target) <= beatIndex;

  return (
    <div
      className="w-full h-full flex flex-col px-7 pt-20 pb-10 relative overflow-hidden"
      style={{ background: tokens.bg }}
    >
      <BackdropGlow active={beat !== 'device'} theme={theme} />

      <header className="text-center space-y-2 relative z-10">
        <h2 className="text-2xl font-semibold" style={{ color: tokens.text }}>
          {beat === 'finale' ? '一切准备就绪' : '了解投屏赚星点'}
        </h2>
        <p
          className="text-sm max-w-[280px] mx-auto leading-relaxed"
          style={{ color: tokens.textMuted }}
        >
          {beat === 'finale'
            ? '体验完成！进入星坞后可自由浏览，登录后即可领取真实星点奖励。'
            : '看看参与品牌活动投屏后，星点奖励如何自动结算。'}
        </p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative z-10 gap-6">
        <CaseStage castImage={castImage} beat={beat} theme={theme} />

        <div className="w-full space-y-2.5">
          <BeatRow
            label="识别星坞保护壳"
            value={beatReached('campaign') ? DEMO_DEVICE : '连接检测中…'}
            active={beat === 'device'}
            done={beatReached('campaign')}
            icon={<Smartphone className="w-4 h-4" />}
            theme={theme}
          />
          <BeatRow
            label="参与品牌活动"
            value={beatReached('swap') ? `${CAMPAIGN.brand} · ${CAMPAIGN.title}` : '匹配活动中…'}
            active={beat === 'campaign'}
            done={beatReached('swap')}
            icon={<CampaignDot />}
            theme={theme}
          />
          <BeatRow
            label="演示奖励"
            value={beatReached('claim') ? `+${CAMPAIGN.reward} 星点` : `+${tokenCount} 星点`}
            active={beat === 'earning' || beat === 'swap'}
            done={beatReached('claim')}
            icon={<Sparkles className="w-4 h-4" />}
            valueAccent={beat === 'earning' || beatReached('claim')}
            theme={theme}
          />
        </div>
      </div>

      <div className="relative z-10 min-h-[64px]">
        <AnimatePresence>
          {beat === 'finale' && (
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              onClick={onDone}
              className="w-full rounded-2xl text-base font-semibold text-black flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              style={{
                height: 52,
                background: 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)',
                boxShadow: '0 12px 40px -8px rgba(0,255,194,0.45)',
              }}
            >
              立即开启体验 <ArrowRight className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Token fly-up during claim beat */}
      <AnimatePresence>{beat === 'claim' && <TokenBurst />}</AnimatePresence>
    </div>
  );
}

function CaseStage({ castImage, beat, theme }: { castImage: SamplePhoto | null; beat: Beat; theme: OnboardingTheme }) {
  const showCampaignCreative = beat === 'swap' || beat === 'earning' || beat === 'claim' || beat === 'finale';
  const isDark = theme === 'dark';

  return (
    <div className="relative w-[170px] h-[250px]">
      <div
        className="absolute inset-0 rounded-[28px] overflow-hidden"
        style={{
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'}`,
          background: isDark
            ? 'linear-gradient(160deg, rgba(255,255,255,0.05), transparent)'
            : 'linear-gradient(160deg, rgba(0,0,0,0.04), transparent)',
          boxShadow: isDark
            ? '0 24px 64px -16px rgba(0,255,194,0.18)'
            : '0 24px 64px -16px rgba(0,255,194,0.14)',
        }}
      >
        <div
          className="absolute inset-2 rounded-[22px] overflow-hidden"
          style={{ background: '#EDE9DC' }}
        >
          {/* User photo */}
          <AnimatePresence>
            {castImage && !showCampaignCreative && (
              <motion.img
                key="user"
                src={castImage.src}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{ filter: 'grayscale(1) contrast(1.15)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </AnimatePresence>

          {/* Campaign creative */}
          <AnimatePresence>
            {showCampaignCreative && (
              <motion.div
                key="campaign"
                className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
                style={{ background: CAMPAIGN.imageGradient }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/45 mb-2">
                  {CAMPAIGN.brand}
                </span>
                <span className="text-base font-semibold text-[#EDE9DC]">{CAMPAIGN.title}</span>
                <span className="text-[10px] text-white/35 mt-3">品牌海报投屏中</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Refresh sweep on swap */}
          {beat === 'swap' && (
            <motion.div
              className="absolute inset-x-0 h-12"
              style={{
                background:
                  'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
              }}
              initial={{ y: -50 }}
              animate={{ y: 280 }}
              transition={{ duration: 1.4, ease: 'linear' }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function BeatRow({
  label,
  value,
  active,
  done,
  icon,
  valueAccent,
  theme,
}: {
  label: string;
  value: string;
  active: boolean;
  done: boolean;
  icon: React.ReactNode;
  valueAccent?: boolean;
  theme: OnboardingTheme;
}) {
  const dim = !active && !done;
  const isDark = theme === 'dark';
  const tokens = getOnboardingTokens(theme);
  return (
    <motion.div
      animate={{ opacity: dim ? 0.35 : 1 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
      style={{
        background: active
          ? 'rgba(0,255,194,0.06)'
          : (isDark ? '#16161A' : '#F4F4F5'),
        border: `1px solid ${active ? 'rgba(0,255,194,0.25)' : tokens.cardBorder}`,
      }}
    >
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{
          background: done
            ? 'rgba(0,255,194,0.18)'
            : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
          color: done
            ? '#00FFC2'
            : (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(26,26,26,0.7)'),
        }}
      >
        {done ? <Check className="w-4 h-4" strokeWidth={3} /> : icon}
      </div>
      <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
        <span className="text-xs" style={{ color: tokens.textMuted }}>{label}</span>
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-semibold truncate"
          style={{ color: valueAccent ? '#00FFC2' : tokens.text }}
        >
          {value}
        </motion.span>
      </div>
    </motion.div>
  );
}

function CampaignDot() {
  return (
    <span
      className="block w-2 h-2 rounded-full"
      style={{ background: 'linear-gradient(135deg, #BC13FE, #00FFC2)' }}
    />
  );
}

function TokenBurst() {
  const tokens = Array.from({ length: 6 });
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none flex items-center justify-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {tokens.map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-7 h-7 rounded-full flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)',
            boxShadow: '0 0 16px rgba(0,255,194,0.6)',
          }}
          initial={{ x: 0, y: 0, scale: 0 }}
          animate={{
            x: (i - tokens.length / 2) * 22,
            y: -180,
            scale: [0, 1, 0.8],
            opacity: [0, 1, 0],
          }}
          transition={{ duration: 1.2, delay: i * 0.08, ease: 'easeOut' }}
        >
          <Coins className="w-3.5 h-3.5 text-black" strokeWidth={2.5} />
        </motion.div>
      ))}
    </motion.div>
  );
}

function BackdropGlow({ active, theme }: { active: boolean; theme: OnboardingTheme }) {
  const isDark = theme === 'dark';
  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      animate={{ opacity: active ? 1 : 0.4 }}
      transition={{ duration: 1.2 }}
    >
      <div
        className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(0,255,194,0.18) 0%, rgba(188,19,254,0.08) 40%, transparent 70%)'
            : 'radial-gradient(circle, rgba(0,255,194,0.28) 0%, rgba(188,19,254,0.14) 40%, transparent 72%)',
          filter: 'blur(50px)',
        }}
      />
    </motion.div>
  );
}
