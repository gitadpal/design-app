import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import phoneCaseImg from 'figma:asset/771d461e7de4d0c40d4ef5fcc5c59768d30ec60e.png';
import phoneCaseImgDark from '@/assets/iphone-case-black.png';
import {
  renderEditorialCard,
  type EditorialCardSpec,
} from '../../lib/editorialCanvas';
import { useDitheredImage } from '../CampaignGallery/dither';

interface PhoneBackMockupProps {
  card: EditorialCardSpec;
  developKey?: number;
  justLit?: boolean;
  variant?: 'cropped' | 'full' | 'immersive' | 'sheet-hero';
  widthPx?: number;
  showQuietNote?: boolean;
  shellStatusLabel?: string;
  shellStatusActive?: boolean;
  shellStatusTone?: 'settled' | 'preview' | 'developing';
  shellSubject?: string;
  shellHeadline?: string;
  accentHex?: string;
  caseTone?: 'auto' | 'dark' | 'light';
  autoPlayOnMount?: boolean;
  onTap?: () => void;
}

// Exact physical case proportions (862×1248) and recessed 528×768 screen window
const CASE_ASPECT = 862 / 1248;
const CROP_TOP_FRACTION = 0.26;
const TOP_FADE_BAND = 0.08;

const SCREEN_LEFT_FRAC = 0.275;
const SCREEN_WIDTH_FRAC = 0.467;
const SCREEN_TOP_FRAC = 0.426;
const SCREEN_HEIGHT_FRAC = 0.48;

function useIsDarkMode(): boolean {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'),
  );
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const el = document.documentElement;
    const sync = () => setIsDark(el.classList.contains('dark'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  return isDark;
}

export function PhoneBackMockup({
  card,
  developKey = 0,
  justLit = false,
  variant = 'cropped',
  widthPx,
  showQuietNote = false,
  shellStatusLabel,
  shellStatusActive = false,
  shellStatusTone,
  shellSubject,
  shellHeadline,
  accentHex,
  caseTone,
  autoPlayOnMount,
  onTap,
}: PhoneBackMockupProps) {
  const isDark = useIsDarkMode();
  const resolvedCaseTone =
    caseTone ?? (variant === 'immersive' ? 'dark' : 'auto');
  const useDarkCase =
    resolvedCaseTone === 'dark'
      ? true
      : resolvedCaseTone === 'light'
        ? false
        : isDark;
  const casePhoto = useDarkCase ? phoneCaseImgDark : phoneCaseImg;

  const shouldAutoPlay = autoPlayOnMount ?? variant === 'immersive';
  const [renderedSrc, setRenderedSrc] = useState<string>(card.imageUrl ?? '');
  const [developing, setDeveloping] = useState(false);
  const lastDevelopKey = useRef<number>(shouldAutoPlay ? 0 : developKey);

  useEffect(() => {
    let cancelled = false;
    renderEditorialCard(card).then((url) => {
      if (!cancelled && url) setRenderedSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [
    card.style,
    card.subject,
    card.headline,
    card.subline,
    card.metaLeft,
    card.metaRight,
    card.imageUrl,
    card.accent,
    card.serial,
    card.stamp,
    card.mono,
  ]);

  useEffect(() => {
    if (developKey <= 0 || developKey === lastDevelopKey.current) return;
    lastDevelopKey.current = developKey;
    setDeveloping(true);
    const durationMs = variant === 'immersive' ? 1250 : 1100;
    const t = window.setTimeout(() => setDeveloping(false), durationMs);
    return () => window.clearTimeout(t);
  }, [developKey, variant]);

  const ditheredSrc = useDitheredImage(renderedSrc, developing);
  const heroSystemDark = useIsDarkMode();

  if (variant === 'sheet-hero') {
    const w = widthPx ?? 512;
    const fullH = w / CASE_ASPECT;
    const centerOffsetX = -(w * (SCREEN_LEFT_FRAC + SCREEN_WIDTH_FRAC / 2));
    const posterTopPx = 28;
    const posterBottomPx = posterTopPx + fullH * SCREEN_HEIGHT_FRAC;
    const hasBottomCaption = Boolean(shellSubject || shellHeadline);
    const containerH = Math.ceil(posterBottomPx + (hasBottomCaption ? 64 : 16));
    const phoneTopPx = posterTopPx - fullH * SCREEN_TOP_FRAC;
    const heroDarkCase =
      caseTone === 'dark' ? true : caseTone === 'light' ? false : heroSystemDark;
    const heroCaseImg = heroDarkCase ? phoneCaseImgDark : phoneCaseImg;
    const accent = accentHex ?? '#E0A44A';
    const resolvedStatusTone =
      shellStatusTone ?? (shellStatusActive ? 'developing' : 'settled');

    return (
      <div
        className="relative w-full overflow-hidden select-none"
        style={{ height: containerH }}
      >
        {shellStatusLabel && (
          <div className="absolute inset-x-0 top-[6px] z-10 flex items-center justify-center gap-1.5 pointer-events-none">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                resolvedStatusTone === 'developing' ? 'animate-pulse' : ''
              }`}
              style={{
                backgroundColor:
                  resolvedStatusTone === 'developing'
                    ? accent
                    : resolvedStatusTone === 'preview'
                      ? 'transparent'
                      : 'rgba(158,152,142,0.72)',
                border:
                  resolvedStatusTone === 'preview'
                    ? `1.5px solid ${accent}`
                    : undefined,
                opacity: resolvedStatusTone === 'preview' ? 0.85 : 1,
                boxShadow:
                  resolvedStatusTone === 'developing'
                    ? `0 0 8px ${accent}`
                    : undefined,
              }}
            />
            <span className="text-[10.5px] tracking-[0.06em] text-muted-foreground/85">
              {shellStatusLabel}
            </span>
          </div>
        )}

        <div
          className="absolute"
          style={{
            width: w,
            height: fullH,
            left: '50%',
            marginLeft: centerOffsetX,
            top: phoneTopPx,
          }}
        >
            <img
              src={heroCaseImg}
              alt=""
              aria-hidden
              draggable={false}
              className={`w-full h-full object-contain pointer-events-none transition-opacity duration-500 ${
                heroDarkCase
                  ? 'opacity-[0.30] brightness-[0.70]'
                  : 'opacity-[0.36] contrast-[0.92]'
              }`}
              style={{
                maskImage:
                  'radial-gradient(ellipse 66% 58% at 51% 66%, rgba(0,0,0,0.95) 36%, rgba(0,0,0,0.42) 66%, transparent 94%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 66% 58% at 51% 66%, rgba(0,0,0,0.95) 36%, rgba(0,0,0,0.42) 66%, transparent 94%)',
              }}
            />

            <div
              onClick={onTap}
              role={onTap ? 'button' : undefined}
              tabIndex={onTap ? 0 : undefined}
              onKeyDown={
                onTap
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onTap();
                      }
                    }
                  : undefined
              }
              className={`absolute overflow-hidden rounded-[9px] bg-[#ECE7DC] ring-1 ring-black/25 dark:ring-white/15 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)] ${
                onTap ? 'cursor-pointer' : ''
              }`}
              style={{
                left: `${SCREEN_LEFT_FRAC * 100}%`,
                top: `${SCREEN_TOP_FRAC * 100}%`,
                width: `${SCREEN_WIDTH_FRAC * 100}%`,
                height: `${SCREEN_HEIGHT_FRAC * 100}%`,
              }}
            >
              <img
                src={renderedSrc}
                alt={card.headline}
                className="w-full h-full object-cover"
                style={{
                  filter:
                    'contrast(1.06) saturate(0.82) sepia(0.08) brightness(0.95)',
                }}
              />
              {developing && ditheredSrc && (
                <motion.div
                  key={developKey}
                  initial={{ clipPath: 'inset(0 0 100% 0)' }}
                  animate={{ clipPath: 'inset(0 0 0% 0)' }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 pointer-events-none"
                >
                  <img
                    src={ditheredSrc}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              )}
              <div className="paper-grain absolute inset-0 opacity-45 pointer-events-none" />
              <div className="absolute inset-0 bg-[#F4EDE1]/[0.07] mix-blend-soft-light pointer-events-none" />
            </div>
        </div>

        {(shellSubject || shellHeadline) && (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 bg-gradient-to-b from-transparent via-background/45 to-background/88 px-5 pt-3 pb-2 text-center"
            style={{ top: posterBottomPx }}
          >
            {shellSubject && (
              <p className="editorial-kicker text-signal-red leading-none truncate">
                {shellSubject}
              </p>
            )}
            {shellHeadline && (
              <h3 className="mt-1.5 font-editorial text-[19px] font-semibold leading-tight line-clamp-1">
                {shellHeadline}
              </h3>
            )}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'immersive') {
    const w = widthPx ?? 760;
    const fullH = w / CASE_ASPECT;
    const centerOffsetX = -(w * (SCREEN_LEFT_FRAC + SCREEN_WIDTH_FRAC / 2));
    const centerOffsetY = -(fullH * (SCREEN_TOP_FRAC + SCREEN_HEIGHT_FRAC / 2));
    const accent = accentHex ?? '#F43F5E';

    return (
      <div
        onClick={onTap}
        role={onTap ? 'button' : undefined}
        tabIndex={onTap ? 0 : undefined}
        onKeyDown={
          onTap
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTap();
                }
              }
            : undefined
        }
        className={`relative w-full h-full flex items-center justify-center overflow-hidden select-none ${
          onTap ? 'cursor-pointer active:scale-[0.99] transition-transform duration-200' : ''
        }`}
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
      >
        <div
          className="relative w-full h-full"
          style={{
            filter: `drop-shadow(0 22px 52px rgba(0,0,0,0.85))`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: w,
              height: fullH,
              marginLeft: centerOffsetX,
              marginTop: centerOffsetY,
            }}
          >
            <img
              src={casePhoto}
              alt="星坞随身纸墨背屏"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none opacity-95"
            />

            {/* Giant centered recessed poster screen tucked into edge-to-edge case */}
            <div
              className="absolute overflow-hidden bg-[#0E0F14]"
              style={{
                top: `${SCREEN_TOP_FRAC * 100}%`,
                left: `${SCREEN_LEFT_FRAC * 100}%`,
                width: `${SCREEN_WIDTH_FRAC * 100}%`,
                height: `${SCREEN_HEIGHT_FRAC * 100}%`,
                borderRadius: '14px',
                boxShadow:
                  developing || justLit
                    ? `inset 0 1px 4px rgba(0,0,0,0.32), 0 0 0 1px ${accent}66, 0 0 42px -6px ${accent}55`
                    : 'inset 0 1px 4px rgba(0,0,0,0.32), 0 0 0 1px rgba(255,255,255,0.12)',
                transition: 'box-shadow 450ms ease',
              }}
            >
              {/* Base poster (or monochrome dithered substrate during sweep) */}
              <img
                src={developing ? ditheredSrc || renderedSrc : renderedSrc}
                alt={card.headline}
                draggable={false}
                className="w-full h-full object-cover block"
                style={
                  developing
                    ? {
                        imageRendering: ditheredSrc ? 'pixelated' : 'auto',
                        filter: 'grayscale(1) contrast(1.25) brightness(0.85)',
                      }
                    : { filter: 'contrast(1.06) saturate(0.82) sepia(0.08) brightness(0.95)' }
                }
              />

              {/* Top-to-bottom progressive color reveal + optical casting sweep */}
              {developing && (
                <>
                  <motion.div
                    key={`reveal-${developKey}`}
                    className="absolute inset-0 overflow-hidden"
                    initial={{ clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ clipPath: 'inset(0 0 0% 0)' }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <img
                      src={renderedSrc}
                      alt={card.headline}
                      draggable={false}
                      className="w-full h-full object-cover block"
                      style={{ filter: 'contrast(1.06) saturate(0.82) sepia(0.08) brightness(0.95)' }}
                    />
                  </motion.div>

                  {/* Synchronized optical casting beam + trailing light veil */}
                  <motion.div
                    key={`beam-${developKey}`}
                    initial={{ top: '-8%', opacity: 1 }}
                    animate={{ top: '104%', opacity: [0.9, 1, 1, 0] }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-x-0 z-20"
                  >
                    <div
                      className="h-[72px] -mt-[72px] w-full"
                      style={{
                        background: `linear-gradient(180deg, transparent 0%, ${accent}18 45%, ${accent}55 100%)`,
                      }}
                    />
                    <div
                      className="h-[2.5px] w-full"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${accent} 18%, #FFFFFF 50%, ${accent} 82%, transparent 100%)`,
                        boxShadow: `0 0 18px ${accent}, 0 0 6px #FFFFFF`,
                      }}
                    />
                  </motion.div>

                  {/* Subtle glass lock-in glint as reveal finishes */}
                  <motion.div
                    key={`flash-${developKey}`}
                    initial={{ opacity: 0, x: '-110%' }}
                    animate={{ opacity: [0, 0.35, 0], x: '130%' }}
                    transition={{
                      delay: 0.88,
                      duration: 0.36,
                      ease: 'easeOut',
                    }}
                    className="pointer-events-none absolute inset-y-0 w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent z-20"
                  />
                </>
              )}

              <div className="paper-grain absolute inset-0" />
              <div className="absolute inset-0 bg-[#F4EDE1]/[0.07] mix-blend-soft-light pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.08] pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const w = widthPx ?? (variant === 'cropped' ? 304 : 348);
  const fullH = w / CASE_ASPECT;
  const visibleH =
    variant === 'cropped' ? fullH * (1 - CROP_TOP_FRACTION) : fullH;
  const topOffset = variant === 'cropped' ? -fullH * CROP_TOP_FRACTION : 0;
  const fadePct = ((TOP_FADE_BAND / (1 - CROP_TOP_FRACTION)) * 100).toFixed(1);

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={onTap}
        role={onTap ? 'button' : undefined}
        tabIndex={onTap ? 0 : undefined}
        onKeyDown={
          onTap
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTap();
                }
              }
            : undefined
        }
        className={`relative overflow-hidden select-none transition-transform duration-300 ${
          onTap ? 'cursor-pointer active:scale-[0.985]' : ''
        }`}
        style={{
          width: w,
          height: visibleH,
          maskImage:
            variant === 'cropped'
              ? `linear-gradient(to bottom, transparent 0%, black ${fadePct}%, black 100%)`
              : undefined,
          WebkitMaskImage:
            variant === 'cropped'
              ? `linear-gradient(to bottom, transparent 0%, black ${fadePct}%, black 100%)`
              : undefined,
        }}
      >
        <div
          className="relative"
          style={{
            width: w,
            height: fullH,
            marginTop: topOffset,
          }}
        >
          <img
            src={casePhoto}
            alt="星坞随身纸墨画布"
            draggable={false}
            className="w-full h-full object-contain pointer-events-none"
            style={{
              filter: justLit
                ? useDarkCase
                  ? 'drop-shadow(0 18px 40px rgba(230,163,88,0.28))'
                  : 'drop-shadow(0 18px 40px rgba(212,136,58,0.28))'
                : useDarkCase
                  ? 'drop-shadow(0 20px 44px rgba(0,0,0,0.55))'
                  : 'drop-shadow(0 20px 42px rgba(24,22,20,0.16))',
            }}
          />

          {/* Status line printed cleanly onto the phone shell right above the E-ink screen */}
          {shellStatusLabel && (
            <div
              className="absolute flex items-center justify-center pointer-events-none"
              style={{
                top: '36.8%',
                left: '22.85%',
                width: '56%',
              }}
            >
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.04em] whitespace-nowrap ${
                  useDarkCase ? 'text-[#F4EFE6]/85' : 'text-[#0B0B0B]/70'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    shellStatusActive ? 'bg-signal-red animate-pulse' : 'bg-foreground/35'
                  }`}
                />
                {shellStatusLabel}
              </span>
            </div>
          )}

          {/* Exact recessed 528×768 E-ink screen window */}
          <div
            className="absolute overflow-hidden bg-[#F7F4EE]"
            style={{
              top: '42.6%',
              left: '27.5%',
              width: '46.7%',
              height: '48%',
              borderRadius: '7px',
              boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.32)',
            }}
          >
            <img
              src={renderedSrc}
              alt={card.headline}
              draggable={false}
              className="w-full h-full object-cover block"
              style={{ filter: 'contrast(1.06) saturate(0.82) sepia(0.08) brightness(0.95)' }}
            />

            {/* Authentic 2-bit Floyd-Steinberg E-ink dither scanline settle on developKey */}
            {developing && (
              <motion.div
                key={developKey}
                className="absolute inset-0"
                initial={{ clipPath: 'inset(0 0 100% 0)' }}
                animate={{ clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: 0.72, ease: 'easeInOut' }}
              >
                <img
                  src={ditheredSrc || renderedSrc}
                  alt=""
                  draggable={false}
                  className="w-full h-full object-cover block"
                  style={
                    ditheredSrc
                      ? { imageRendering: 'pixelated' }
                      : { filter: 'grayscale(1) contrast(1.45)' }
                  }
                />
                <motion.div
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 bg-white/55 pointer-events-none"
                />
              </motion.div>
            )}

            <div className="paper-grain absolute inset-0" />
            <div className="absolute inset-0 bg-[#F4EDE1]/[0.07] mix-blend-soft-light pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
          </div>
        </div>
      </div>

      {showQuietNote && (
        <p className="mt-2 text-[11px] tracking-wide text-soft-3 text-center">
          无需打扰 · 像真纸一样长久停驻
        </p>
      )}
    </div>
  );
}
