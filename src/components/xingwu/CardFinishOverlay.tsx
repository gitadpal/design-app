import { motion } from 'motion/react';
import type { CardRarity } from '../../data/seedUniverse';

function Sheen({
  color,
  duration = 3.4,
  repeatDelay = 1.6,
  width = '32%',
}: {
  color: string;
  duration?: number;
  repeatDelay?: number;
  width?: string;
}) {
  return (
    <motion.div
      aria-hidden
      className="absolute top-[-20%] bottom-[-20%]"
      style={{
        width,
        background: `linear-gradient(100deg, transparent 0%, ${color} 50%, transparent 100%)`,
        filter: 'blur(3px)',
        transform: 'skewX(-12deg)',
      }}
      initial={{ left: '-40%' }}
      animate={{ left: '130%' }}
      transition={{ duration, repeat: Infinity, repeatDelay, ease: 'easeInOut' }}
    />
  );
}

export function CardFinishOverlay({
  rarity,
  animated = true,
}: {
  rarity: CardRarity;
  animated?: boolean;
}) {
  if (rarity === 'common') return null;

  if (rarity === 'rare') {
    return (
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.45), inset 0 0 18px rgba(255,255,255,0.12)',
          }}
        />
        {animated && <Sheen color="rgba(255,255,255,0.48)" duration={3.8} repeatDelay={2.2} />}
      </div>
    );
  }

  if (rarity === 'gold') {
    return (
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(226,193,133,0.68), inset 0 0 22px rgba(226,193,133,0.18)',
          }}
        />
        {animated && <Sheen color="rgba(245,228,188,0.65)" duration={2.8} repeatDelay={1.2} width="24%" />}
      </div>
    );
  }

  // secret — archival vermilion & silver hairline finish
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={{
          boxShadow:
            'inset 0 0 0 1.5px color-mix(in srgb, var(--signal-red) 80%, transparent), inset 0 0 26px color-mix(in srgb, var(--signal-red) 22%, transparent)',
        }}
        animate={animated ? { opacity: [0.75, 1, 0.75] } : undefined}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {animated && <Sheen color="rgba(255,255,255,0.72)" duration={2.4} repeatDelay={0.8} width="24%" />}
    </div>
  );
}
