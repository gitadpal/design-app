import phoneCaseImg from 'figma:asset/771d461e7de4d0c40d4ef5fcc5c59768d30ec60e.png';

export type EditorialStyle =
  | 'pure'
  | 'cinema'
  | 'polaroid'
  | 'magazine'
  | 'broadsheet'
  | 'journal'
  | 'matchday'
  | 'pixel';

export interface EditorialStyleMeta {
  id: EditorialStyle;
  label: string;
  tagline: string;
  paperTone: string;
}

const UNIVERSE_CANVAS_PALETTE: Record<
  string,
  {
    darkBg: string;
    lightBg: string;
    darkAccent: string;
    lightAccent: string;
    darkInk: string;
    lightInk: string;
  }
> = {
  cinema: {
    darkBg: '#0D0B09',
    lightBg: '#F6F5F2',
    darkAccent: '#E0A44A',
    lightAccent: '#94540A',
    darkInk: '#F4EFE6',
    lightInk: '#141413',
  },
  music: {
    darkBg: '#09080D',
    lightBg: '#F6F4F7',
    darkAccent: '#F43F5E',
    lightAccent: '#E11D48',
    darkInk: '#F7F5F2',
    lightInk: '#0D0B12',
  },
  anime: {
    darkBg: '#101118',
    lightBg: '#FCFBF7',
    darkAccent: '#FF4D79',
    lightAccent: '#FF2E63',
    darkInk: '#F8F8FA',
    lightInk: '#111116',
  },
  sport: {
    darkBg: '#0A0E14',
    lightBg: '#F3F5F7',
    darkAccent: '#EF4444',
    lightAccent: '#DC2626',
    darkInk: '#F1F5F9',
    lightInk: '#0B1118',
  },
  gaming: {
    darkBg: '#090B0E',
    lightBg: '#EFF1F4',
    darkAccent: '#F59E0B',
    lightAccent: '#D97706',
    darkInk: '#EEF2F6',
    lightInk: '#0F141A',
  },
  fashion: {
    darkBg: '#080808',
    lightBg: '#FAF9F7',
    darkAccent: '#E53935',
    lightAccent: '#C81E1E',
    darkInk: '#F5F5F3',
    lightInk: '#0B0B0B',
  },
  public: {
    darkBg: '#0D1219',
    lightBg: '#F6F2E9',
    darkAccent: '#DC2626',
    lightAccent: '#B91C1C',
    darkInk: '#EFECE4',
    lightInk: '#101926',
  },
};

function resolveCanvasTheme() {
  const universe =
    typeof document !== 'undefined'
      ? document.documentElement.dataset.universe || 'fashion'
      : 'fashion';
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const pal = UNIVERSE_CANVAS_PALETTE[universe] ?? UNIVERSE_CANVAS_PALETTE.fashion;
  return {
    universe,
    isDark,
    canvasBg: isDark ? pal.darkBg : pal.lightBg,
    accentInk: isDark ? pal.darkAccent : pal.lightAccent,
    mainInk: isDark ? pal.darkInk : pal.lightInk,
  };
}

// Editorial styles available in 今日洗片台 & 相册自制 (default: 原图直出)
export const EDITORIAL_STYLES: EditorialStyleMeta[] = [
  { id: 'pure', label: '原图直出', tagline: '不加版式 · 保持原貌', paperTone: '#080808' },
  { id: 'polaroid', label: '画册留白', tagline: '纯白相纸 · 落款印记', paperTone: '#FAF9F7' },
  { id: 'magazine', label: '时装刊头', tagline: '满幅大片 · 极简社论', paperTone: '#0B0B0B' },
  { id: 'broadsheet', label: '先锋报纸', tagline: '瑞士栏线 · 等宽编目', paperTone: '#F2F1EE' },
  { id: 'journal', label: '影展手记', tagline: '点阵画纸 · 导演摘录', paperTone: '#FAF9F7' },
  { id: 'matchday', label: '赛场特刊', tagline: '暗房强光 · 战报序言', paperTone: '#080808' },
  { id: 'pixel', label: '秘境图鉴', tagline: '版画线框 · 限量番号', paperTone: '#EAE8E3' },
];

export interface EditorialCardSpec {
  id: string;
  style: EditorialStyle;
  subject: string;
  headline: string;
  subline: string;
  metaLeft: string;
  metaRight: string;
  imageUrl?: string;
  accent?: string;
  serial?: string;
  stamp?: string;
  archiveTag?: 'poster' | 'still';
  mono?: boolean;
  editorialNote?: string;
}

export const EINK_WIDTH = 528;
export const EINK_HEIGHT = 768;

const SERIF_FONT = '"Songti SC", "Noto Serif SC", "STSong", "Didot", Georgia, serif';
const SANS_FONT = '"PingFang SC", "Helvetica Neue", -apple-system, sans-serif';
const MONO_FONT = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const renderCache = new Map<string, string>();

function cacheKey(spec: EditorialCardSpec): string {
  return JSON.stringify([
    spec.style,
    spec.subject,
    spec.headline,
    spec.subline,
    spec.metaLeft,
    spec.metaRight,
    spec.imageUrl ?? '',
    spec.accent ?? '',
    spec.serial ?? '',
    spec.stamp ?? '',
    Boolean(spec.mono),
  ]);
}

function loadImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  fallbackTone: string,
  einkGrade = true,
  mono = false,
) {
  ctx.save();
  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    if (mono) {
      ctx.filter = 'grayscale(1) contrast(1.18) brightness(0.98)';
    } else if (einkGrade) {
      ctx.filter = 'contrast(1.05) saturate(0.86) sepia(0.04)';
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = fallbackTone;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2,
): number {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  lines.forEach((l, idx) => {
    ctx.fillText(l, x, y + idx * lineHeight);
  });
  return y + lines.length * lineHeight;
}

function applyFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.03) {
  ctx.save();
  ctx.fillStyle = `rgba(11, 11, 11, ${alpha})`;
  let seed = 1337;
  const count = Math.floor((w * h) / 280);
  for (let i = 0; i < count; i++) {
    seed = (seed * 16807) % 2147483647;
    const px = seed % w;
    seed = (seed * 16807) % 2147483647;
    const py = seed % h;
    ctx.fillRect(px, py, 1, 1);
  }
  ctx.restore();
}

function drawCollectorSeal(
  ctx: CanvasRenderingContext2D,
  serial: string | undefined,
  stamp: string | undefined,
  x: number,
  y: number,
  sealColor = '#C81E1E',
) {
  if (!serial) return;
  ctx.save();
  ctx.font = `600 11px ${MONO_FONT}`;
  const tw = ctx.measureText(serial).width;
  const pw = tw + 16;
  const ph = 22;
  ctx.strokeStyle = sealColor;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - pw, y, pw, ph);
  ctx.fillStyle = 'rgba(250, 249, 247, 0.90)';
  ctx.fillRect(x - pw, y, pw, ph);
  ctx.fillStyle = sealColor;
  ctx.textBaseline = 'middle';
  ctx.fillText(serial, x - pw + 8, y + ph / 2 + 0.5);
  ctx.restore();
}

function drawCenteredWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2,
): number {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  }
  ctx.save();
  ctx.textAlign = 'center';
  lines.forEach((l, idx) => {
    ctx.fillText(l, centerX, y + idx * lineHeight);
  });
  ctx.restore();
  return y + lines.length * lineHeight;
}

function renderCinemaPoster(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#080706';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);
  drawCoverImage(ctx, img, 0, 0, EINK_WIDTH, EINK_HEIGHT, '#12100D', true, Boolean(spec.mono));

  const topGrad = ctx.createLinearGradient(0, 0, 0, 150);
  topGrad.addColorStop(0, 'rgba(8, 7, 6, 0.62)');
  topGrad.addColorStop(1, 'rgba(8, 7, 6, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, EINK_WIDTH, 150);

  const botGrad = ctx.createLinearGradient(0, 430, 0, EINK_HEIGHT);
  botGrad.addColorStop(0, 'rgba(8, 7, 6, 0)');
  botGrad.addColorStop(0.45, 'rgba(8, 7, 6, 0.72)');
  botGrad.addColorStop(1, 'rgba(8, 7, 6, 0.96)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 430, EINK_WIDTH, EINK_HEIGHT - 430);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E0A44A';
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillText(spec.subject.toUpperCase(), EINK_WIDTH / 2, 42);
  ctx.restore();

  ctx.strokeStyle = 'rgba(224, 164, 74, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(EINK_WIDTH / 2 - 36, 56);
  ctx.lineTo(EINK_WIDTH / 2 + 36, 56);
  ctx.stroke();

  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 24, 72, '#E0A44A');

  ctx.fillStyle = '#F4EFE6';
  ctx.font = `700 32px ${SERIF_FONT}`;
  const afterTitle = drawCenteredWrappedText(
    ctx,
    spec.headline,
    EINK_WIDTH / 2,
    608,
    EINK_WIDTH - 64,
    40,
    2,
  );

  ctx.fillStyle = 'rgba(244, 239, 230, 0.76)';
  ctx.font = `400 13px ${SERIF_FONT}`;
  drawCenteredWrappedText(
    ctx,
    spec.subline,
    EINK_WIDTH / 2,
    Math.min(EINK_HEIGHT - 56, afterTitle + 4),
    EINK_WIDTH - 76,
    20,
    2,
  );

  ctx.fillStyle = 'rgba(224, 164, 74, 0.85)';
  ctx.font = `500 10px ${MONO_FONT}`;
  ctx.fillText(spec.metaLeft.toUpperCase(), 28, EINK_HEIGHT - 26);

  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillText(spec.metaRight.toUpperCase(), EINK_WIDTH - 28, EINK_HEIGHT - 26);
  ctx.restore();
}

function renderPure(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);
  drawCoverImage(ctx, img, 0, 0, EINK_WIDTH, EINK_HEIGHT, '#141414', true, Boolean(spec.mono));
  const sealColor = spec.accent || resolveCanvasTheme().accentInk;
  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 24, EINK_HEIGHT - 44, sealColor);
}

function renderPolaroid(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#FAF9F7';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);

  const px = 26;
  const py = 26;
  const pw = EINK_WIDTH - 52;
  const ph = 582;
  drawCoverImage(ctx, img, px, py, pw, ph, '#E8E6E1', true, Boolean(spec.mono));

  ctx.strokeStyle = 'rgba(11, 11, 11, 0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = '#0B0B0B';
  ctx.font = `600 26px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.headline, 28, 650, EINK_WIDTH - 56, 34, 1);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.55)';
  ctx.font = `400 12px ${MONO_FONT}`;
  ctx.fillText(`${spec.subject} · ${spec.metaRight}`, 28, 686);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.42)';
  ctx.font = `400 11px ${MONO_FONT}`;
  ctx.fillText(spec.metaLeft, 28, 730);
  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 28, 712, '#C81E1E');
}

function renderMagazine(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);
  drawCoverImage(ctx, img, 0, 0, EINK_WIDTH, EINK_HEIGHT, '#141414', true, Boolean(spec.mono));

  const topGrad = ctx.createLinearGradient(0, 0, 0, 140);
  topGrad.addColorStop(0, 'rgba(8, 8, 8, 0.62)');
  topGrad.addColorStop(1, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, EINK_WIDTH, 140);

  const botGrad = ctx.createLinearGradient(0, 510, 0, EINK_HEIGHT);
  botGrad.addColorStop(0, 'rgba(8, 8, 8, 0)');
  botGrad.addColorStop(0.55, 'rgba(8, 8, 8, 0.60)');
  botGrad.addColorStop(1, 'rgba(8, 8, 8, 0.92)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 510, EINK_WIDTH, EINK_HEIGHT - 510);

  ctx.fillStyle = '#F5F5F3';
  ctx.font = `700 22px ${SERIF_FONT}`;
  ctx.fillText(spec.subject, 28, 46);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.72)';
  ctx.font = `500 11px ${MONO_FONT}`;
  ctx.fillText(spec.metaLeft.toUpperCase(), 28, 68);

  ctx.fillStyle = '#F5F5F3';
  ctx.font = `700 30px ${SERIF_FONT}`;
  const afterTitle = drawWrappedText(ctx, spec.headline, 28, 644, EINK_WIDTH - 56, 38, 2);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.72)';
  ctx.font = `400 13px ${SANS_FONT}`;
  ctx.fillText(spec.metaRight, 28, Math.min(EINK_HEIGHT - 28, afterTitle + 6));

  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 28, EINK_HEIGHT - 48, '#C81E1E');
}

function renderBroadsheet(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#F2F1EE';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);

  ctx.strokeStyle = '#0B0B0B';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(24, 24);
  ctx.lineTo(EINK_WIDTH - 24, 24);
  ctx.stroke();

  ctx.fillStyle = '#0B0B0B';
  ctx.font = `700 16px ${SERIF_FONT}`;
  ctx.fillText(spec.subject, 24, 50);

  ctx.font = `500 11px ${MONO_FONT}`;
  ctx.fillStyle = 'rgba(11, 11, 11, 0.58)';
  const meta = `${spec.metaLeft} · ${spec.metaRight}`;
  const mw = ctx.measureText(meta).width;
  ctx.fillText(meta, EINK_WIDTH - 24 - mw, 50);

  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 62);
  ctx.lineTo(EINK_WIDTH - 24, 62);
  ctx.stroke();

  ctx.fillStyle = '#0B0B0B';
  ctx.font = `700 28px ${SERIF_FONT}`;
  const headlineEnd = drawWrappedText(ctx, spec.headline, 24, 102, EINK_WIDTH - 48, 36, 2);

  const imgY = headlineEnd + 8;
  const imgH = EINK_HEIGHT - imgY - 62;
  drawCoverImage(ctx, img, 24, imgY, EINK_WIDTH - 48, imgH, '#E0DFDB', true, Boolean(spec.mono));
  ctx.strokeStyle = 'rgba(11, 11, 11, 0.85)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, imgY, EINK_WIDTH - 48, imgH);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.72)';
  ctx.font = `400 13px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.subline, 24, EINK_HEIGHT - 30, EINK_WIDTH - 140, 20, 1);
  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 24, EINK_HEIGHT - 46, '#C81E1E');
}

function renderJournal(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#FAF9F7';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.12)';
  for (let gx = 28; gx < EINK_WIDTH - 20; gx += 26) {
    for (let gy = 28; gy < EINK_HEIGHT - 20; gy += 26) {
      ctx.fillRect(gx, gy, 1.1, 1.1);
    }
  }

  // Crisp matted print
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(44, 42, EINK_WIDTH - 88, 534);
  ctx.strokeStyle = 'rgba(11, 11, 11, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 42, EINK_WIDTH - 88, 534);

  drawCoverImage(ctx, img, 58, 56, EINK_WIDTH - 116, 480, '#E8E6E1', true, Boolean(spec.mono));

  ctx.fillStyle = '#0B0B0B';
  ctx.font = `600 25px ${SERIF_FONT}`;
  const afterH = drawWrappedText(ctx, spec.headline, 36, 632, EINK_WIDTH - 72, 34, 1);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.62)';
  ctx.font = `400 14px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.subline, 36, afterH + 4, EINK_WIDTH - 72, 22, 2);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.45)';
  ctx.font = `400 11px ${MONO_FONT}`;
  ctx.fillText(`${spec.subject} · ${spec.metaLeft}`, 36, EINK_HEIGHT - 28);
  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 36, EINK_HEIGHT - 44, '#C81E1E');
}

function renderMatchday(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);

  drawCoverImage(ctx, img, 0, 0, EINK_WIDTH, 594, '#141414', false, Boolean(spec.mono));

  const grad = ctx.createLinearGradient(0, 440, 0, 598);
  grad.addColorStop(0, 'rgba(8, 8, 8, 0)');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 440, EINK_WIDTH, 158);

  ctx.fillStyle = '#C81E1E';
  ctx.fillRect(28, 604, 42, 3);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.65)';
  ctx.font = `600 11px ${MONO_FONT}`;
  ctx.fillText(`${spec.subject}  /  ${spec.metaRight}`, 28, 630);

  ctx.fillStyle = '#F5F5F3';
  ctx.font = `700 28px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.headline, 28, 670, EINK_WIDTH - 56, 36, 2);

  ctx.fillStyle = 'rgba(245, 245, 243, 0.46)';
  ctx.font = `500 11px ${MONO_FONT}`;
  ctx.fillText(spec.metaLeft, 28, EINK_HEIGHT - 28);
  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 28, EINK_HEIGHT - 46, '#C81E1E');
}

function renderPixel(
  ctx: CanvasRenderingContext2D,
  spec: EditorialCardSpec,
  img: HTMLImageElement | null,
) {
  ctx.fillStyle = '#EAE8E3';
  ctx.fillRect(0, 0, EINK_WIDTH, EINK_HEIGHT);

  ctx.strokeStyle = '#0B0B0B';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, EINK_WIDTH - 36, EINK_HEIGHT - 36);

  const ix = 30;
  const iy = 30;
  const iw = EINK_WIDTH - 60;
  const ih = 570;
  drawCoverImage(ctx, img, ix, iy, iw, ih, '#DAD8D2', true, Boolean(spec.mono));
  ctx.strokeStyle = '#0B0B0B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ix, iy, iw, ih);

  ctx.fillStyle = '#0B0B0B';
  ctx.font = `700 24px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.headline, 32, 642, EINK_WIDTH - 64, 32, 1);

  ctx.fillStyle = 'rgba(11, 11, 11, 0.58)';
  ctx.font = `500 11px ${MONO_FONT}`;
  ctx.fillText(`${spec.subject} · ${spec.metaLeft}`, 32, 678);

  drawCollectorSeal(ctx, spec.serial, spec.stamp, EINK_WIDTH - 32, 706, '#C81E1E');
}

export async function renderEditorialCard(spec: EditorialCardSpec): Promise<string> {
  const key = cacheKey(spec);
  const existing = renderCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = EINK_WIDTH;
  canvas.height = EINK_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return spec.imageUrl ?? '';

  const img = await loadImage(spec.imageUrl);

  switch (spec.style) {
    case 'pure':
      renderPure(ctx, spec, img);
      break;
    case 'cinema':
      renderCinemaPoster(ctx, spec, img);
      break;
    case 'magazine':
      renderMagazine(ctx, spec, img);
      break;
    case 'broadsheet':
      renderBroadsheet(ctx, spec, img);
      break;
    case 'journal':
      renderJournal(ctx, spec, img);
      break;
    case 'matchday':
      renderMatchday(ctx, spec, img);
      break;
    case 'pixel':
      renderPixel(ctx, spec, img);
      break;
    case 'polaroid':
    default:
      renderPolaroid(ctx, spec, img);
      break;
  }

  if (!(spec.style === 'pure' && !spec.serial)) {
    applyFilmGrain(ctx, EINK_WIDTH, EINK_HEIGHT, spec.style === 'pure' ? 0.015 : 0.03);
  }

  try {
    const dataUrl = canvas.toDataURL('image/png');
    renderCache.set(key, dataUrl);
    return dataUrl;
  } catch {
    return spec.imageUrl ?? '';
  }
}

export async function renderSharePoster(
  spec: EditorialCardSpec,
  cardDataUrl: string,
): Promise<string> {
  const W = 720;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return cardDataUrl;

  const { isDark, canvasBg, accentInk, mainInk } = resolveCanvasTheme();
  const mutedInk = isDark ? 'rgba(244, 239, 230, 0.56)' : 'rgba(11, 11, 11, 0.56)';
  const ruleStroke = isDark ? 'rgba(244, 239, 230, 0.14)' : 'rgba(11, 11, 11, 0.12)';

  ctx.fillStyle = canvasBg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = accentInk;
  ctx.font = `600 13px ${MONO_FONT}`;
  ctx.fillText('XINGWU ARCHIVE · ISSUE 11', 52, 58);

  ctx.fillStyle = mutedInk;
  ctx.font = `400 13px ${MONO_FONT}`;
  const dw = ctx.measureText(spec.metaLeft).width;
  ctx.fillText(spec.metaLeft, W - 52 - dw, 58);

  // Real physical case PNG (862 x 1248) with exact recessed E-ink window
  const caseImg = await loadImage(phoneCaseImg);
  const cardImg = await loadImage(cardDataUrl);

  const caseW = 490;
  const caseH = Math.round(caseW * (1248 / 862));
  const cx = (W - caseW) / 2;
  const cy = 88;

  if (caseImg) {
    ctx.save();
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.48)' : 'rgba(11, 11, 11, 0.16)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.drawImage(caseImg, cx, cy, caseW, caseH);
    ctx.restore();
  }

  const sx = cx + caseW * 0.275;
  const sy = cy + caseH * 0.426;
  const sw = caseW * 0.467;
  const sh = caseH * 0.48;

  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.clip();
  drawCoverImage(ctx, cardImg, sx, sy, sw, sh, '#0B0B0B', false);
  ctx.restore();

  ctx.fillStyle = mainInk;
  ctx.font = `700 30px ${SERIF_FONT}`;
  drawWrappedText(ctx, spec.headline, 52, 856, W - 104, 40, 2);

  ctx.fillStyle = mutedInk;
  ctx.font = `400 17px ${SERIF_FONT}`;
  drawWrappedText(ctx, `${spec.subject} · ${spec.subline}`, 52, 938, W - 104, 26, 2);

  ctx.strokeStyle = ruleStroke;
  ctx.beginPath();
  ctx.moveTo(52, 996);
  ctx.lineTo(W - 52, 996);
  ctx.stroke();

  ctx.fillStyle = mutedInk;
  ctx.font = `500 13px ${SERIF_FONT}`;
  ctx.fillText('一块为热爱而活的随身画布', 52, 1030);

  drawCollectorSeal(ctx, spec.serial, spec.stamp, W - 52, 1012, accentInk);
  applyFilmGrain(ctx, W, H, 0.025);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return cardDataUrl;
  }
}
