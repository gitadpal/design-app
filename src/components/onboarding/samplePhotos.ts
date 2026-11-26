// 两组欢迎页墨水屏样图：
//   - earn → 推荐视觉海报
//   - play → 艺术插画与桌面美学海报
const bundledEarn = import.meta.glob(
  '../../assets/onboarding-samples/earn/*.{png,jpg,jpeg,webp,gif}',
  { eager: true, query: '?url', import: 'default' },
) as Record<string, string>;
const bundledPlay = import.meta.glob(
  '../../assets/onboarding-samples/play/*.{png,jpg,jpeg,webp,gif}',
  { eager: true, query: '?url', import: 'default' },
) as Record<string, string>;

export interface SamplePhoto {
  src: string;
  name: string;
}

export type SampleCategory = 'earn' | 'play';

const SAMPLE_NAME_MAP: Record<string, string> = {
  'sample-1': '红狐山谷',
  'sample-2': '机械夜枭',
  'sample-4': '幽兰构筑',
  'play-sample-1': '兰影浮雕',
  'play-sample-2': '深海律动',
  'play-sample-3': '光影像素',
  'play-sample-4': '落日海岸',
  'play-sample-5': '霓虹都市',
  'play-sample-6': '暗夜声浪',
};

const fallbackGradients: SamplePhoto[] = [
  { src: gradientDataUrl('#BC13FE', '#00FFC2', '棱镜光影'), name: '棱镜光影' },
  { src: gradientDataUrl('#1A1A1A', '#00FFC2', '薄荷迷雾'), name: '薄荷迷雾' },
  { src: gradientDataUrl('#FA709A', '#FEE140', '日落余晖'), name: '日落余晖' },
  { src: gradientDataUrl('#4FACFE', '#00F2FE', '蔚蓝海湾'), name: '蔚蓝海湾' },
  { src: gradientDataUrl('#43E97B', '#38F9D7', '清风薄荷'), name: '清风薄荷' },
];

function gradientDataUrl(from: string, to: string, label: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 528 768'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='${from}'/>
        <stop offset='100%' stop-color='${to}'/>
      </linearGradient>
    </defs>
    <rect width='528' height='768' fill='url(#g)'/>
    <text x='50%' y='50%' fill='rgba(255,255,255,0.92)' font-family='PingFang SC, Inter, system-ui, sans-serif'
      font-size='42' font-weight='600' text-anchor='middle' dominant-baseline='middle'>${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function fileNameFromPath(path: string): string {
  const base = path.split('/').pop() ?? path;
  const stem = base.replace(/\.[^.]+$/, '');
  return SAMPLE_NAME_MAP[stem] ?? stem.replace(/[-_]/g, ' ');
}

function buildSet(bundle: Record<string, string>): SamplePhoto[] {
  const fromBundle = Object.entries(bundle).map(([path, src]) => ({
    src,
    name: fileNameFromPath(path),
  }));
  return fromBundle.length > 0 ? fromBundle : fallbackGradients;
}

export const samplePhotosByCategory: Record<SampleCategory, SamplePhoto[]> = {
  earn: buildSet(bundledEarn),
  play: buildSet(bundledPlay),
};

export const samplePhotos: SamplePhoto[] = samplePhotosByCategory.earn;

export function pickRandomSample(category: SampleCategory = 'earn'): SamplePhoto {
  const set = samplePhotosByCategory[category];
  return set[Math.floor(Math.random() * set.length)];
}
