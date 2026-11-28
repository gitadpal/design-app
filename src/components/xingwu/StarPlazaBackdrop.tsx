import { AnimatePresence, motion } from 'motion/react';
import type { BigStageEvent, UniverseId } from '../../data/seedUniverse';
import { usePosterPalette } from '../../lib/posterPalette';

interface StarPlazaBackdropProps {
  universe: UniverseId;
  activeStage?: BigStageEvent;
}

const STAGE_ECHO_CLASS: Record<UniverseId, string> = {
  gaming: 'blur-[30px] saturate-[1.35] opacity-[0.34] dark:opacity-[0.42]',
  music: 'blur-[44px] saturate-[1.40] opacity-[0.22] dark:opacity-[0.38]',
  cinema: 'blur-[48px] saturate-[1.18] opacity-[0.14] dark:opacity-[0.30]',
  sport: 'blur-[36px] saturate-[1.45] opacity-[0.22] dark:opacity-[0.44]',
  anime: 'blur-[52px] saturate-[1.35] opacity-[0.16] dark:opacity-[0.30]',
  fashion: 'blur-[64px] saturate-[0.95] opacity-[0.11] dark:opacity-[0.22]',
  public: 'blur-[58px] saturate-[0.90] opacity-[0.10] dark:opacity-[0.24]',
};

/**
 * Full-viewport atmospheric backdrop for StarPlaza (Tab 1).
 * Combines dynamic active-stage poster chromatics with bespoke theme-native
 * architectural lighting, surface textures, and micro-motifs per universe.
 */
export function StarPlazaBackdrop({ universe, activeStage }: StarPlazaBackdropProps) {
  const palette = usePosterPalette(activeStage?.card.imageUrl, activeStage?.card.accent);
  const stageImg = activeStage?.card.imageUrl;
  const isRestrained = universe === 'fashion' || universe === 'public';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
    >
      {/* Layer 1: Cross-Fading Active Stage Chromatic Wash */}
      {stageImg && (
        <AnimatePresence mode="sync">
          <motion.img
            key={`${universe}:${stageImg}`}
            src={stageImg}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className={`absolute inset-0 w-full h-full object-cover scale-110 select-none ${STAGE_ECHO_CLASS[universe]}`}
            draggable={false}
          />
        </AnimatePresence>
      )}

      {/* Layer 2: Living Chromatic Ambient Light Orbs */}
      <div
        className={`plaza-ambient-drift wind-drift-1 absolute -top-24 -left-24 w-[360px] h-[360px] rounded-full blur-[72px] ${
          isRestrained ? 'opacity-[0.10] dark:opacity-[0.16]' : 'opacity-[0.18] dark:opacity-[0.26]'
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.dominant.hex} 0%, ${palette.secondary.hex} 46%, transparent 72%)`,
        }}
      />
      <div
        className={`plaza-ambient-drift wind-drift-2 absolute top-[34%] -right-28 w-[340px] h-[340px] rounded-full blur-[76px] ${
          isRestrained ? 'opacity-[0.09] dark:opacity-[0.14]' : 'opacity-[0.16] dark:opacity-[0.24]'
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.accent.hex} 0%, ${palette.secondary.hex} 50%, transparent 74%)`,
        }}
      />

      {/* Layer 3: Theme-Native Architectural & Volumetric Environment */}
      {universe === 'fashion' && (
        <>
          <div className="absolute inset-0 plaza-gallery-linen" />
          {/* North-facing Parisian gallery window sunbeam / night silver chiaroscuro */}
          <div
            className="absolute inset-0 opacity-90 dark:hidden"
            style={{
              background:
                'linear-gradient(128deg, transparent 6%, rgba(255,252,245,0.55) 20%, transparent 33%, rgba(255,252,245,0.42) 48%, transparent 62%)',
            }}
          />
          <div
            className="absolute inset-0 hidden dark:block opacity-75"
            style={{
              background:
                'linear-gradient(128deg, transparent 8%, rgba(245,245,243,0.06) 21%, transparent 34%, rgba(245,245,243,0.04) 49%, transparent 63%)',
            }}
          />
          <span className="absolute inset-y-0 left-3.5 w-[1px] bg-foreground/[0.045]" />
          <span className="absolute inset-y-0 right-3.5 w-[1px] bg-foreground/[0.045]" />
        </>
      )}

      {universe === 'public' && (
        <>
          <div className="absolute inset-0 plaza-broadsheet-cols" />
          <div
            className="absolute inset-x-0 top-0 h-48"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--signal-red) 6%, transparent) 0%, transparent 100%)',
            }}
          />
          {/* Cartographic meridian & latitude arcs evoking global dispatches */}
          <svg
            viewBox="0 0 340 340"
            fill="none"
            className="absolute -top-16 -right-24 w-[340px] h-[340px] text-foreground/[0.065] dark:text-foreground/[0.09]"
          >
            <circle cx="170" cy="170" r="142" stroke="currentColor" strokeWidth="1" />
            <circle cx="170" cy="170" r="106" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4" />
            <ellipse cx="170" cy="170" rx="68" ry="142" stroke="currentColor" strokeWidth="0.85" />
            <ellipse cx="170" cy="170" rx="112" ry="142" stroke="currentColor" strokeWidth="0.7" />
            <path d="M28 170H312M46 112H294M46 228H294" stroke="currentColor" strokeWidth="0.75" />
          </svg>
        </>
      )}

      {universe === 'sport' && (
        <>
          {/* Blazing floodlight cones + crimson/turf stadium beams */}
          <div
            className="absolute inset-0 opacity-90 dark:opacity-100"
            style={{
              background: `
                radial-gradient(ellipse 72% 58% at 4% -2%, rgba(255,255,255,0.22) 0%, color-mix(in srgb, var(--signal-red) 20%, transparent) 36%, transparent 72%),
                radial-gradient(ellipse 72% 58% at 96% -2%, rgba(255,255,255,0.20) 0%, color-mix(in srgb, var(--pine-accent) 14%, transparent) 38%, transparent 72%),
                linear-gradient(124deg, transparent 16%, rgba(255,255,255,0.06) 26%, transparent 38%),
                linear-gradient(236deg, transparent 18%, color-mix(in srgb, var(--signal-red) 12%, transparent) 28%, transparent 42%)
              `,
            }}
          />
          {/* Architectural pitch center-circle & sweeping speed-track lanes */}
          <svg
            viewBox="0 0 448 760"
            fill="none"
            className="absolute inset-0 w-full h-full text-foreground/[0.08] dark:text-white/[0.11]"
          >
            <circle cx="224" cy="490" r="136" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="224" cy="490" r="174" stroke="currentColor" strokeWidth="0.85" strokeDasharray="6 6" />
            <path d="M0 490H448" stroke="currentColor" strokeWidth="1" />
            <path d="M-24 670C95 575 353 575 472 670" stroke="currentColor" strokeWidth="1.15" />
            <path d="M-24 712C102 612 346 612 472 712" stroke="currentColor" strokeWidth="0.9" />
          </svg>
        </>
      )}

      {universe === 'gaming' && (
        <>
          <div className="absolute inset-0 plaza-arena-grid" />
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 85% 36% at 50% 0%, color-mix(in srgb, var(--signal-red) 18%, transparent) 0%, transparent 70%),
                radial-gradient(ellipse 85% 34% at 50% 100%, color-mix(in srgb, var(--pine-accent) 16%, transparent) 0%, transparent 70%)
              `,
            }}
          />
          <div className="plaza-ambient-drift hud-sweep absolute inset-0 opacity-40" />
          {/* Telemetry corner bracket hairlines */}
          <span className="absolute top-2.5 left-3 w-3 h-3 border-t border-l border-signal-red/25" />
          <span className="absolute top-2.5 right-3 w-3 h-3 border-t border-r border-signal-red/25" />
          <span className="absolute bottom-24 left-3 w-3 h-3 border-b border-l border-signal-red/25" />
          <span className="absolute bottom-24 right-3 w-3 h-3 border-b border-r border-signal-red/25" />
        </>
      )}

      {universe === 'anime' && (
        <>
          {/* Dual-ink risograph sky wash */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 72% 48% at 88% 4%, color-mix(in srgb, var(--signal-red) 16%, transparent) 0%, transparent 68%),
                radial-gradient(ellipse 74% 52% at 10% 54%, color-mix(in srgb, var(--pine-accent) 14%, transparent) 0%, transparent 70%)
              `,
            }}
          />
          <div className="absolute inset-0 plaza-risograph-dots" />
          {/* Vertical Tokyo/Kyoto exhibition poster watermark */}
          <div
            style={{ writingMode: 'vertical-rl' }}
            className="absolute top-24 right-2 font-editorial text-[26px] tracking-[0.28em] text-foreground/[0.075] dark:text-foreground/[0.11] select-none whitespace-nowrap"
          >
            {(activeStage?.title.split('·')[0].trim() || '东京原画特展')} · 特別展示
          </div>
          {/* Crisp cel-sheet (+) margin registration marks */}
          <span className="absolute top-3 left-2.5 text-foreground/25 font-mono text-[10px] leading-none">+</span>
          <span className="absolute top-3 right-2.5 text-foreground/25 font-mono text-[10px] leading-none">+</span>
          <span className="absolute bottom-28 left-2.5 text-foreground/25 font-mono text-[10px] leading-none">+</span>
          <span className="absolute bottom-28 right-2.5 text-foreground/25 font-mono text-[10px] leading-none">+</span>
        </>
      )}

      {universe === 'music' && (
        <>
          {/* Twin angled livehouse stage spotlight beams */}
          <div
            className="absolute inset-0 opacity-35"
            style={{
              background: `
                linear-gradient(122deg, color-mix(in srgb, var(--signal-red) 28%, transparent) 0%, transparent 46%),
                linear-gradient(238deg, color-mix(in srgb, ${palette.accent.hex} 26%, transparent) 0%, transparent 48%)
              `,
            }}
          />
          {/* Ultra-thin concentric vinyl-record groove rings */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            className="absolute -bottom-20 -right-24 w-[360px] h-[360px] text-foreground/[0.06] dark:text-white/[0.075]"
          >
            <circle cx="180" cy="180" r="168" stroke="currentColor" strokeWidth="1" />
            <circle cx="180" cy="180" r="142" stroke="currentColor" strokeWidth="0.75" />
            <circle cx="180" cy="180" r="116" stroke="currentColor" strokeWidth="0.75" />
            <circle cx="180" cy="180" r="90" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 5" />
            <circle cx="180" cy="180" r="62" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="180" cy="180" r="22" stroke="currentColor" strokeWidth="1.1" />
          </svg>
        </>
      )}

      {universe === 'cinema' && (
        <>
          {/* Warm tungsten 35mm projector light cone from top center */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 44% at 50% -4%, color-mix(in srgb, var(--signal-red) 16%, transparent) 0%, transparent 70%)',
            }}
          />
          {/* Faint vertical 35mm film-strip perforation edge rails */}
          <span className="absolute inset-y-0 left-1.5 w-0 border-l border-dashed border-foreground opacity-[0.08]" />
          <span className="absolute inset-y-0 right-1.5 w-0 border-r border-dashed border-foreground opacity-[0.08]" />
        </>
      )}

      {/* Layer 4: Adaptive Contrast-Protection Veil (clear at y=0 for edge-to-edge masthead immersion) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--background) 18%, transparent) 22%, color-mix(in srgb, var(--background) 54%, transparent) 58%, color-mix(in srgb, var(--background) 72%, transparent) 100%)',
        }}
      />
    </div>
  );
}
