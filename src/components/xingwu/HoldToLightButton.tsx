import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, Sparkles } from 'lucide-react';

interface HoldToLightButtonProps {
  onCommit: () => void;
  idleLabel?: string;
  holdingLabel?: string;
  committedLabel?: string;
  holdMs?: number;
  disabled?: boolean;
}

type Phase = 'idle' | 'holding' | 'committed';

/**
 * 600ms tactile shutter-hold commitment gesture in stark editorial monochrome
 * with a crimson progress sweep. Cancels cleanly on vertical scroll gestures.
 */
export function HoldToLightButton({
  onCommit,
  idleLabel = '长按显影至 LIVE',
  holdingLabel = '按住显影中…',
  committedLabel = '已温柔留驻',
  holdMs = 600,
  disabled = false,
}: HoldToLightButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const committedRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);

  const stopRaf = () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const tick = useCallback(() => {
    const p = Math.min(1, (Date.now() - startRef.current) / holdMs);
    setProgress(p);
    if (p >= 1) {
      if (!committedRef.current) {
        committedRef.current = true;
        startPosRef.current = null;
        setPhase('committed');
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            (navigator as unknown as { vibrate?: (p: number[]) => void }).vibrate?.([18, 28, 18]);
          } catch {
            // ignore unsupported haptics
          }
        }
        onCommit();
        buttonRef.current?.blur();
        window.setTimeout(() => {
          committedRef.current = false;
          setPhase('idle');
          setProgress(0);
        }, 900);
      }
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [holdMs, onCommit]);

  const begin = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || committedRef.current) return;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setPhase('holding');
    startRef.current = Date.now();
    stopRaf();
    rafRef.current = requestAnimationFrame(tick);
  };

  const end = () => {
    startPosRef.current = null;
    if (committedRef.current) return;
    stopRaf();
    setPhase('idle');
    setProgress(0);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'holding' || !startPosRef.current) return;
    const dist = Math.hypot(
      e.clientX - startPosRef.current.x,
      e.clientY - startPosRef.current.y,
    );
    if (dist > 10) {
      end();
    }
  };

  useEffect(() => () => stopRaf(), []);

  const label =
    phase === 'committed' ? committedLabel : phase === 'holding' ? holdingLabel : idleLabel;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      onPointerDown={begin}
      onPointerMove={handlePointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerLeave={end}
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-13 u-btn-primary bg-foreground text-background font-medium text-xs tracking-[0.14em] uppercase overflow-hidden select-none touch-pan-y disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-signal-red/85"
        style={{
          width: `${progress * 100}%`,
          transition: phase === 'idle' ? 'width 0.18s ease-out' : 'none',
        }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">
        {phase === 'committed' ? <Check className="w-4 h-4" /> : <Sparkles className="w-3.5 h-3.5" />}
        <span>{label}</span>
      </span>
    </button>
  );
}
