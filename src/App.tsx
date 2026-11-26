import { useState, useEffect, useRef } from 'react';
import { AdCampaigns } from './components/AdCampaigns';
import { CampaignGallery } from './components/CampaignGallery/CampaignGallery';
import { CATEGORIES } from './components/CampaignGallery/campaignCategories';
import { ImageCasting } from './components/ImageCasting';
import { Assets } from './components/Assets';
import { Settings, type SettingsView } from './components/Settings';
import { Circle } from './components/Circle/Circle';
import type { CircleView } from './components/Circle/constants';
import { usePoints, resetPointsStore } from './data/pointsStore';
import {
  Coins,
  Frame,
  Gift,
  Settings as SettingsIcon,
  Users,
} from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { OnboardingFlow, ONBOARDING_STORAGE_KEY } from './components/onboarding/OnboardingFlow';

type TabValue = 'ads' | 'cast' | 'circle' | 'assets' | 'settings';
type AdView = 'main' | 'campaign-detail' | 'cast-preview' | 'bonus-rewards' | 'active-commitment' | 'participation-history';
type AssetsView = 'main' | 'all-assets' | 'all-activity';

const DESIGN_WIDTH = 448;

function useResponsiveScale(containerRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = vw / DESIGN_WIDTH;
      el.style.transform = `scale(${scale})`;
      el.style.transformOrigin = 'top left';
      el.style.width = `${DESIGN_WIDTH}px`;
      el.style.height = `${vh / scale}px`;
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [containerRef]);
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  useResponsiveScale(rootRef);

  // Re-enable the nav's backdrop blur only while the page is idle. Blurring
  // during motion forces a full-rect re-blur every frame and tanks smoothness
  // — most visibly on the Earnings wall, which doesn't fire `scroll` because
  // it uses Motion drag (panY) rather than native overflow scrolling. Listen
  // at the document level for any motion signal: native scroll (Settings /
  // Assets), wheel (desktop), and touchmove (the Earnings drag).
  const [isScrolling, setIsScrolling] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const bump = () => {
      setIsScrolling(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setIsScrolling(false), 160);
    };
    // Capture so we catch scroll events on nested scrollers, not just window.
    document.addEventListener('scroll', bump, { passive: true, capture: true });
    document.addEventListener('wheel', bump, { passive: true });
    document.addEventListener('touchmove', bump, { passive: true });
    return () => {
      document.removeEventListener('scroll', bump, { capture: true } as EventListenerOptions);
      document.removeEventListener('wheel', bump);
      document.removeEventListener('touchmove', bump);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const [activeTab, setActiveTab] = useState<TabValue>('ads');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (window.localStorage.getItem('adpal-theme') as 'dark' | 'light') ?? 'dark';
  });
  const isDark = theme === 'dark';

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('adpal-theme', next);
      return next;
    });
  };

  // Ad Campaigns state
  const [adView, setAdView] = useState<AdView>('main');
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(null);
  const [activeCommitment, setActiveCommitment] = useState<any>(null);

  // Assets state
  const [assetsView, setAssetsView] = useState<AssetsView>('main');

  // Circle state
  const [circleView, setCircleView] = useState<CircleView>('main');
  const [selectedSubHandle, setSelectedSubHandle] = useState<string | null>(null);
  const [selectedFriendHandle, setSelectedFriendHandle] = useState<string | null>(null);
  const [initialQueueKey, setInitialQueueKey] = useState<string | null>(null);
  const [circleHistoryBack, setCircleHistoryBack] = useState<CircleView>('main');
  const [circleSubDetailBack, setCircleSubDetailBack] = useState<CircleView>('main');
  // The Circle sub-view a cast was launched from, so the Cast Preview's Back
  // button can return there instead of stranding the user on the Cast tab.
  const [castOrigin, setCastOrigin] = useState<CircleView | null>(null);

  // Cast state
  const points = usePoints();
  const [currentDisplay, setCurrentDisplay] = useState<any>(null);
  const [initialCastCollection, setInitialCastCollection] = useState<string | null>(null);
  // An image handed off from the Circle tab (sub poster / queue card / friend
  // gift) that should open the Cast tab's preview-then-cast flow rather than
  // casting straight to the display. Consumed by ImageCasting on the Cast tab.
  const [pendingCast, setPendingCast] = useState<{ url: string; title: string; queueKey?: string } | null>(null);

  // Device state
  const [einkCaseAttached, setEinkCaseAttached] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('xingwu.einkCaseAttached.v1') === 'true';
  });

  // Tracks whether the gallery has zoomed into a single card. When true we
  // hide the bottom nav so the focused card view feels like its own surface.
  const [galleryCardOpen, setGalleryCardOpen] = useState(false);

  // Settings state
  const [settingsView, setSettingsView] = useState<SettingsView>('main');
  const [language, setLanguage] = useState('zh-CN');

  // Onboarding state — gated by localStorage so it only runs on first launch
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) !== 'true';
  });

  // Single source of truth for "the device just activated" side-effect — used
  // both by Settings → Device → Activate and by the tutorial's Pair step, so
  // the two paths produce identical state + toast and don't drift.
  const activateDevice = () => {
    setEinkCaseAttached(true);
    window.localStorage.setItem('xingwu.einkCaseAttached.v1', 'true');
    toast.success('墨水屏保护壳已激活！', { description: '设备已连接，可随时无线投屏。' });
  };

  const completeOnboarding = (result: { currentDisplay: any }) => {
    if (result.currentDisplay) setCurrentDisplay(result.currentDisplay);
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    setShowOnboarding(false);
    setActiveTab('ads');
    setTimeout(() => toast.success('已完成新手引导，欢迎来到星坞！'), 400);
  };

  const skipOnboarding = () => {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    setShowOnboarding(false);
  };

  // Per-tab ambient backdrop. Two palettes per tab:
  //   • Dark mode keeps the brand-strict Prism (Cyber Mint + Electric Violet) compositions —
  //     mint-led for Earnings, violet-led for Assets, balanced for Settings.
  //   • Bright mode lines each page up with its bottom-nav accent so the "room" you're in
  //     is colored to match the menu item you tapped (emerald for Earnings, violet for
  //     Assets, cyan for Settings). Each is paired with a brand color as secondary to keep
  //     a Prism flavor in the wash.
  //   cast: skipped — the page paints its own image-driven backdrop.
  const MINT = '#00FFC2';
  const VIOLET = '#BC13FE';
  const EMERALD = '#22c55e';
  const CYAN = '#06b6d4';
  const AMBER = '#f59e0b';
  const tabBackdrops: Record<'dark' | 'light', Record<TabValue, string | null>> = {
    dark: {
      ads:
        `radial-gradient(circle at 15% 12%, ${MINT} 0%, transparent 28%),` +
        `radial-gradient(circle at 88% 28%, ${MINT} 0%, transparent 22%),` +
        `radial-gradient(circle at 72% 96%, ${VIOLET} 0%, transparent 34%),` +
        `radial-gradient(circle at 28% 72%, ${MINT} 0%, transparent 18%)`,
      cast: null,
      circle:
        `radial-gradient(circle at 20% 15%, ${AMBER} 0%, transparent 30%),` +
        `radial-gradient(circle at 82% 30%, ${AMBER} 0%, transparent 24%),` +
        `radial-gradient(circle at 30% 88%, ${VIOLET} 0%, transparent 28%),` +
        `radial-gradient(circle at 84% 96%, ${AMBER} 0%, transparent 20%)`,
      assets:
        `radial-gradient(circle at 50% 14%, ${VIOLET} 0%, transparent 32%),` +
        `radial-gradient(circle at 8% 48%, ${VIOLET} 0%, transparent 28%),` +
        `radial-gradient(circle at 90% 62%, ${VIOLET} 0%, transparent 24%),` +
        `radial-gradient(circle at 50% 102%, ${MINT} 0%, transparent 30%)`,
      settings:
        `radial-gradient(circle at 18% 20%, ${VIOLET} 0%, transparent 22%),` +
        `radial-gradient(circle at 82% 80%, ${MINT} 0%, transparent 22%),` +
        `radial-gradient(circle at 84% 18%, ${MINT} 0%, transparent 16%),` +
        `radial-gradient(circle at 18% 82%, ${VIOLET} 0%, transparent 16%)`,
    },
    light: {
      ads:
        `radial-gradient(circle at 15% 12%, ${EMERALD} 0%, transparent 30%),` +
        `radial-gradient(circle at 88% 28%, ${EMERALD} 0%, transparent 24%),` +
        `radial-gradient(circle at 72% 96%, ${MINT} 0%, transparent 32%),` +
        `radial-gradient(circle at 28% 72%, ${EMERALD} 0%, transparent 20%)`,
      cast: null,
      circle:
        `radial-gradient(circle at 20% 15%, ${AMBER} 0%, transparent 32%),` +
        `radial-gradient(circle at 82% 30%, ${AMBER} 0%, transparent 26%),` +
        `radial-gradient(circle at 30% 88%, ${VIOLET} 0%, transparent 22%),` +
        `radial-gradient(circle at 84% 96%, ${AMBER} 0%, transparent 22%)`,
      assets:
        `radial-gradient(circle at 50% 14%, ${VIOLET} 0%, transparent 32%),` +
        `radial-gradient(circle at 8% 48%, ${VIOLET} 0%, transparent 28%),` +
        `radial-gradient(circle at 90% 62%, ${VIOLET} 0%, transparent 24%),` +
        `radial-gradient(circle at 50% 102%, ${MINT} 0%, transparent 30%)`,
      settings:
        `radial-gradient(circle at 18% 20%, ${CYAN} 0%, transparent 26%),` +
        `radial-gradient(circle at 82% 80%, ${CYAN} 0%, transparent 26%),` +
        `radial-gradient(circle at 84% 18%, ${VIOLET} 0%, transparent 18%),` +
        `radial-gradient(circle at 18% 82%, ${CYAN} 0%, transparent 18%)`,
    },
  };
  const backdrop = tabBackdrops[isDark ? 'dark' : 'light'][activeTab];

  return (
    <div ref={rootRef} className={`${isDark ? 'dark bg-[#0A0A0A] text-white' : 'bg-white text-[#1A1A1A]'} flex flex-col overflow-hidden relative`}>
      {/* Tab-aware ambient backdrop — same recipe as the Cast gallery page (blurred color field
          + vignette + grain). Each tab gets a unique pair of brand-color blobs so the room
          "lights up" differently as you switch tabs. */}
      {backdrop && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 pointer-events-none overflow-hidden ${isDark ? 'bg-[#0a0a0a]' : 'bg-white'}`}
        >
          {/* Per-tab composition of Cyber Mint + Electric Violet blobs, heavily blurred to
              mimic the lens-out-of-focus atmosphere of the Cast page's image backdrop.
              Dark mode darkens via brightness(0.55); bright mode keeps full brightness but
              uses lower saturation so the color reads as a tint on white rather than poster paint. */}
          <div
            className="absolute -inset-[15%]"
            style={{
              background: backdrop,
              filter: isDark
                ? 'blur(60px) saturate(1.5) brightness(0.55)'
                : 'blur(70px) saturate(0.85) brightness(1.15) opacity(0.55)',
              transition: 'background 800ms ease, filter 400ms ease',
            }}
          />
          {/* Vertical vignette for legibility */}
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(to bottom, rgba(10,10,10,0.55) 0%, rgba(10,10,10,0.25) 30%, rgba(10,10,10,0.45) 70%, rgba(10,10,10,0.85) 100%)'
                : 'linear-gradient(to bottom, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.20) 30%, rgba(255,255,255,0.30) 70%, rgba(255,255,255,0.65) 100%)',
            }}
          />
          {/* Subtle grain — Matte Obsidian texture (overlay) for dark, softer for bright */}
          <div
            className={`absolute inset-0 ${isDark ? 'opacity-25 mix-blend-overlay' : 'opacity-[0.08] mix-blend-multiply'}`}
            style={{
              background:
                'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")',
            }}
          />
        </div>
      )}

      {/* Main Content — overflow-x-hidden clips any child that runs past the
          448px design width (e.g. the Cast tab's Recent Casting peek
          thumbnails, positioned just outside the case body). Without it,
          overflow-y-auto makes the browser compute overflow-x to `auto`, which
          turns <main> into a horizontal scroller and lets the whole page slide
          sideways. The carousel's own swipe is a Motion transform, not native
          scroll, so clipping here doesn't affect it. */}
      <main className={`relative flex-1 overflow-y-auto overflow-x-hidden ${
        // Earnings: gallery owns its own bottom layout — wall should extend
        // behind the nav strip so the nav's blur intersects the cards. Adding
        // pb-20 here keeps content above the nav, defeating that.
        activeTab === 'ads' && adView === 'main' && !galleryCardOpen
          ? ''
          : (activeTab === 'ads' && (adView !== 'main' || galleryCardOpen)) || (activeTab === 'settings' && settingsView !== 'main') || (activeTab === 'assets' && assetsView !== 'main') || (activeTab === 'circle' && circleView !== 'main')
          ? ''
          : 'pb-20'
      }`}>
        {activeTab === 'ads' && adView === 'main' && (
          <CampaignGallery
            slottedCampaignId={activeCommitment?.campaignId ?? null}
            onCardOpenChange={setGalleryCardOpen}
            einkCaseAttached={einkCaseAttached}
            // Mirrors the dashboard's Total Earned tile in AdCampaigns.tsx
            // (tokenBalance constant) so the gallery's headline matches the
            // figure shown when the user enters detail views.
            totalEarned={points.totalEarned}
            onShowHistory={() => setAdView('participation-history')}
            onViewActiveStatus={() => setAdView('active-commitment')}
            onCommitCampaign={(c, frameIdx) => {
              // Press-and-hold cast sequence completed — register the
              // commitment so the slotted card lights up and the rest of the
              // app (Cast tab, status banner) sees the active campaign.
              const frame = c.frames?.[frameIdx];
              const categoryMeta = CATEGORIES[c.category];
              setCurrentDisplay(null);
              setActiveCommitment({
                campaignId: c.id,
                title: `${c.advertiser} · ${c.title}`,
                reward: frame?.tokensPerCast ?? c.tokensPerCast,
                tokenSymbol: '星点',
                categoryLabel: categoryMeta?.label ?? '品牌活动',
                categoryColor: categoryMeta?.color,
                duration: c.durationHours,
                startTime: Date.now(),
                image: frame?.image ?? c.image,
              });
              toast.success(`已投屏！${c.advertiser} 正在你的手机壳上展示。`);
            }}
          />
        )}
        {activeTab === 'ads' && adView !== 'main' && (
          <AdCampaigns
            view={adView}
            setView={setAdView}
            selectedCampaignId={selectedCampaignId}
            setSelectedCampaignId={setSelectedCampaignId}
            activeCommitment={activeCommitment}
            setActiveCommitment={setActiveCommitment}
            einkCaseAttached={einkCaseAttached}
            onGoToWallet={() => setActiveTab('assets')}
          />
        )}
        {activeTab === 'cast' && (
          <ImageCasting
            activeCommitment={activeCommitment}
            currentDisplay={currentDisplay}
            setCurrentDisplay={setCurrentDisplay}
            einkCaseAttached={einkCaseAttached}
            isDark={isDark}
            pendingCast={pendingCast}
            onConsumePendingCast={() => setPendingCast(null)}
            initialCollection={initialCastCollection}
            onConsumeInitialCollection={() => setInitialCastCollection(null)}
            onCastBack={() => {
              // Return from the Cast Preview to the Circle sub-view the image
              // came from (queue browser / subscription / friend history).
              setActiveTab('circle');
              setCircleView(castOrigin ?? 'main');
              setCastOrigin(null);
            }}
            onViewActiveStatus={() => {
              setActiveTab('ads');
              setAdView('active-commitment');
            }}
            onOpenCircleQueue={(key: string | null) => {
              // Both the top-bar button and the amber ribbon tiles route here.
              // Hop into the Circle tab and open the queue browser preloaded on
              // this entry (or the first entry if key is null).
              setInitialQueueKey(key);
              setCircleView('queue-browser');
              setActiveTab('circle');
            }}
          />
        )}
        {activeTab === 'circle' && (
          <Circle
            view={circleView}
            setView={setCircleView}
            selectedSubHandle={selectedSubHandle}
            setSelectedSubHandle={setSelectedSubHandle}
            selectedFriendHandle={selectedFriendHandle}
            setSelectedFriendHandle={setSelectedFriendHandle}
            initialQueueKey={initialQueueKey}
            historyBack={circleHistoryBack}
            setHistoryBack={setCircleHistoryBack}
            subDetailBack={circleSubDetailBack}
            setSubDetailBack={setCircleSubDetailBack}
            castLocked={!!activeCommitment}
            onCastItem={(previewUrl, title, queueKey) => {
              // While a campaign is committed to the case, casting anything else
              // (sub poster, queue image, friend gift, drop) is disabled — same
              // rule as the Cast tab's local images. Block it with the same
              // message rather than opening the preview.
              if (activeCommitment) {
                toast.error('当前有展示中的品牌任务，暂无法切换');
                return;
              }
              if (!einkCaseAttached) {
                toast.error('请先前往「设置 → 设备信息」激活星坞保护壳');
                return;
              }
              // "Cast flow" = hand the image to the Cast tab's preview screen so
              // the user reviews it and confirms via the hold-to-cast NFC write —
              // not a silent direct cast. ImageCasting picks up pendingCast on
              // mount. Remember the current Circle sub-view so Preview → Back
              // returns there; for a queue card also stash its key so Back
              // re-opens the browser on that item.
              setCastOrigin(circleView);
              if (queueKey) setInitialQueueKey(queueKey);
              setPendingCast({ url: previewUrl, title, queueKey });
              setActiveTab('cast');
            }}
            onExitQueue={() => {
              // Queue browser was launched from the Cast tab — Back returns
              // there, and the Circle view resets so a later Circle visit lands
              // on the hub rather than the queue.
              setInitialQueueKey(null);
              setCircleView('main');
              setActiveTab('cast');
            }}
          />
        )}
        {activeTab === 'assets' && (
          <Assets
            view={assetsView}
            setView={setAssetsView}
            onGoToDrops={() => {
              setInitialCastCollection('drops');
              setActiveTab('cast');
            }}
            onGoToExploreSubs={() => {
              setCircleView('explore-subs');
              setActiveTab('circle');
            }}
          />
        )}
        {activeTab === 'settings' && (
          <Settings
            view={settingsView}
            setView={setSettingsView}
            language={language}
            setLanguage={setLanguage}
            einkCaseAttached={einkCaseAttached}
            onActivateDevice={activateDevice}
            onReplayOnboarding={() => {
              window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
              setSettingsView('main');
              setShowOnboarding(true);
            }}
            onResetDemoData={() => {
              resetPointsStore();
              setEinkCaseAttached(false);
              window.localStorage.removeItem('xingwu.einkCaseAttached.v1');
              window.localStorage.removeItem('xingwu.settingsPrefs.v1');
              window.localStorage.removeItem('xingwu.circleSettings.v1');
              setActiveCommitment(null);
              setCurrentDisplay(null);
            }}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}
      </main>

      {showOnboarding && (
        <OnboardingFlow
          onComplete={completeOnboarding}
          onSkip={skipOnboarding}
          onDeviceActivated={activateDevice}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      {/* Bottom Navigation — liquid glass with the active tab's accent spreading across it */}
      {(() => {
        // Soft fingertip-ink fade — strong at the center, feathered at the edges so the ridge field reads like a pressed print.
        const fingerprintMask =
          'radial-gradient(closest-side, black 35%, rgba(0,0,0,0.6) 70%, transparent 100%)';

        // Each tab is a different "finger pressed at a different angle":
        //   - different ellipse aspect (finger shape)
        //   - different off-center pad (where the finger pressed hardest)
        //   - different rotation (angle of impression)
        //   - slightly different ridge spacing (whose finger)
        // Nav is a 5-cell grid now (Earn · Cast · Circle · Assets · Settings).
        // Each `pos` sits at the cell center: 10%, 30%, 50%, 70%, 90%.
        const tabAccents: Record<TabValue, {
          color: string;
          pos: string;
          inactiveText: string;
          rotate: number;
          haloStyle: (c: string) => Record<string, string>;
        }> = {
          ads: {
            color: '#22c55e',
            pos: '10%',
            inactiveText: 'text-emerald-400',
            rotate: 14,
            haloStyle: (c) => ({
              background:
                `radial-gradient(ellipse 62% 78% at 48% 52%, ${c}e6 0%, ${c}66 55%, transparent 92%)`,
              maskImage: fingerprintMask,
              WebkitMaskImage: fingerprintMask,
            }),
          },
          cast: {
            color: '#f43f5e',
            pos: '30%',
            inactiveText: 'text-rose-400',
            rotate: -22,
            haloStyle: (c) => ({
              background:
                `radial-gradient(ellipse 72% 58% at 42% 60%, ${c}e6 0%, ${c}66 55%, transparent 92%)`,
              maskImage: fingerprintMask,
              WebkitMaskImage: fingerprintMask,
            }),
          },
          circle: {
            // Amber #f59e0b — completes the warm-to-cool spectrum across the
            // nav bar (emerald → rose → amber → violet → cyan). The halo tilts
            // opposite to Cast's -22° so adjacent tabs read as distinct
            // fingerprints, not a mirrored pair.
            color: '#f59e0b',
            pos: '50%',
            inactiveText: 'text-amber-400',
            rotate: 8,
            haloStyle: (c) => ({
              background:
                `radial-gradient(ellipse 66% 74% at 50% 50%, ${c}e6 0%, ${c}66 55%, transparent 92%)`,
              maskImage: fingerprintMask,
              WebkitMaskImage: fingerprintMask,
            }),
          },
          assets: {
            color: '#BC13FE',
            pos: '70%',
            inactiveText: 'text-fuchsia-400',
            rotate: 32,
            haloStyle: (c) => ({
              background:
                `radial-gradient(ellipse 54% 82% at 56% 46%, ${c}e6 0%, ${c}66 55%, transparent 92%)`,
              maskImage: fingerprintMask,
              WebkitMaskImage: fingerprintMask,
            }),
          },
          settings: {
            color: '#06b6d4',
            pos: '90%',
            inactiveText: 'text-cyan-300',
            rotate: -6,
            haloStyle: (c) => ({
              background:
                `radial-gradient(ellipse 68% 70% at 46% 54%, ${c}e6 0%, ${c}66 55%, transparent 92%)`,
              maskImage: fingerprintMask,
              WebkitMaskImage: fingerprintMask,
            }),
          },
        };
        const accent = tabAccents[activeTab];
        return (
          <>
            <nav
            className={`fixed bottom-0 left-0 right-0 max-w-md mx-auto transition-transform duration-200 ${
              (activeTab === 'ads' && (adView !== 'main' || galleryCardOpen)) || (activeTab === 'settings' && settingsView !== 'main') || (activeTab === 'assets' && assetsView !== 'main') || (activeTab === 'circle' && circleView !== 'main')
                ? 'translate-y-full'
                : ''
            }`}
          >
            {/* Edge-less glass layer — fades into the page above so there's no visible top boundary.
                backdrop-filter is toggled off mid-scroll (it would re-blur the full rect every
                frame as the Earnings wall moves underneath) and switched back on once the page
                settles, so the menu reads clearly as glass when the user is reading it. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -top-10 pointer-events-none"
              style={{
                background:
                  `radial-gradient(140% 200% at ${accent.pos} 100%, ${accent.color}1c 0%, ${accent.color}08 28%, transparent 65%), ` +
                  'linear-gradient(to bottom, transparent 0%, rgba(20,20,28,0.04) 38%, rgba(20,20,28,0.10) 100%)',
                backdropFilter: isScrolling ? undefined : 'blur(18px) saturate(1.4)',
                WebkitBackdropFilter: isScrolling ? undefined : 'blur(18px) saturate(1.4)',
                // Gradient mask drives both the gradient bg and the backdrop-filter,
                // so blur intensity follows the mask's alpha. Result: clear (no blur)
                // at the top edge where the nav meets scrolling content, and the
                // blur ramps up gradually as you move down through the button row.
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 18%, rgba(0,0,0,0.55) 42%, rgba(0,0,0,0.85) 65%, black 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 18%, rgba(0,0,0,0.55) 42%, rgba(0,0,0,0.85) 65%, black 100%)',
                transition: 'background 400ms ease, backdrop-filter 220ms ease, -webkit-backdrop-filter 220ms ease',
              }}
            />
            <div className="relative grid grid-cols-5 p-2">
              {([
                { tab: 'ads' as TabValue,      Icon: Coins,        label: '赚取', onSelect: () => { setActiveTab('ads'); setAdView('main'); } },
                { tab: 'cast' as TabValue,     Icon: Frame,        label: '投屏', onSelect: () => setActiveTab('cast') },
                { tab: 'circle' as TabValue,   Icon: Users,        label: '圈子', onSelect: () => { setActiveTab('circle'); setCircleView('main'); setInitialQueueKey(null); } },
                { tab: 'assets' as TabValue,   Icon: Gift,         label: '奖励', onSelect: () => { setActiveTab('assets'); setAssetsView('main'); } },
                { tab: 'settings' as TabValue, Icon: SettingsIcon, label: '设置', onSelect: () => { setActiveTab('settings'); setSettingsView('main'); } },
              ]).map(({ tab, Icon, label, onSelect }) => {
                const isActive = activeTab === tab;
                const itemAccent = tabAccents[tab];
                return (
                  <button
                    key={tab}
                    onClick={onSelect}
                    className={`relative flex flex-col items-center justify-center py-2.5 px-2 transition-all duration-300 active:scale-[0.96] focus:outline-none ${
                      isActive ? 'text-white' : 'text-gray-400/70 hover:text-gray-200'
                    }`}
                    style={
                      isActive
                        ? { filter: `drop-shadow(0 0 10px ${itemAccent.color}cc)` }
                        : undefined
                    }
                  >
                    {/* Per-tab signature halo — each tab has its own visual treatment */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -inset-y-1 inset-x-0 pointer-events-none"
                        style={{
                          ...itemAccent.haloStyle(itemAccent.color),
                          transform: `rotate(${itemAccent.rotate}deg)`,
                        }}
                      />
                    )}
                    <Icon
                      className="relative w-5 h-5 transition-all duration-300"
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                    <span className={`relative tab-label mt-1 transition-opacity duration-300 ${isActive ? 'opacity-100 font-medium' : 'opacity-100'}`}>
                      {label}
                    </span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                        style={{ background: itemAccent.color, boxShadow: `0 0 8px ${itemAccent.color}` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
          </>
        );
      })()}

      <Toaster />
    </div>
  );
}
