import { useEffect, useRef, useState } from 'react';
import { Compass, User, Users, Wand2 } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { useAuth } from './auth';
import {
  resetXingwuStore,
  setCurrentDisplay,
  useXingwuView,
  type DarkroomForkSeed,
} from './data/xingwuStore';
import {
  getUniverseProfile,
  type UniverseId,
  type VaultCard,
} from './data/seedUniverse';
import { OnboardingAha } from './components/xingwu/OnboardingAha';
import { LiveDisplayPage } from './components/xingwu/LiveDisplayPage';
import {
  NowCapsuleAndSheet,
  type NowPreviewRequest,
} from './components/xingwu/NowCapsuleAndSheet';
import { TouchPairModal } from './components/xingwu/TouchPairModal';
import { UnsealModal } from './components/xingwu/UnsealModal';
import { UniverseSwitcherModal } from './components/xingwu/UniverseSwitcherModal';
import { UniverseBottomNav } from './components/xingwu/UniverseChrome';
import { StarPlazaTab } from './components/xingwu/StarPlazaTab';
import { AgentsTab } from './components/xingwu/AgentsTab';
import { ResonateTab } from './components/xingwu/ResonateTab';
import { MeVaultTab } from './components/xingwu/MeVaultTab';

type TabId = 'plaza' | 'agents' | 'resonate' | 'me';

const DESIGN_WIDTH = 448;
const UNIVERSE_KEY = 'xingwu.universe.v4';
const THEME_KEY = 'xingwu.theme.v4';
const ONBOARDING_KEY = 'xingwu.onboarding.v5';

const VALID_UNIVERSES = new Set<UniverseId>([
  'music',
  'cinema',
  'anime',
  'sport',
  'gaming',
  'fashion',
  'public',
]);

function readInitialUniverse(): UniverseId {
  if (typeof window === 'undefined') return 'fashion';
  const saved = window.localStorage.getItem(UNIVERSE_KEY) as UniverseId | null;
  return saved && VALID_UNIVERSES.has(saved) ? saved : 'fashion';
}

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

const TABS: {
  id: TabId;
  label: string;
  icon: typeof Compass;
}[] = [
  { id: 'plaza', label: '星场', icon: Compass },
  { id: 'agents', label: '星灵', icon: Wand2 },
  { id: 'resonate', label: '同频', icon: Users },
  { id: 'me', label: '我的', icon: User },
];

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  useResponsiveScale(rootRef);

  const [isScrolling, setIsScrolling] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const bump = () => {
      setIsScrolling(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setIsScrolling(false), 160);
    };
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

  const { authenticated, user, login, logout } = useAuth();
  const state = useXingwuView(authenticated);

  const mainRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<TabId>('plaza');
  const [tabDirection, setTabDirection] = useState<'fwd' | 'bwd'>('fwd');
  const [sceneTransition, setSceneTransition] = useState<{
    key: number;
    dir: 'fwd' | 'bwd';
  } | null>(null);
  const sceneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sceneTimerRef.current !== null) {
        window.clearTimeout(sceneTimerRef.current);
      }
    };
  }, []);

  const handleSelectTab = (next: TabId) => {
    if (next === activeTab) {
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const prevIdx = TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = TABS.findIndex((t) => t.id === next);
    const dir: 'fwd' | 'bwd' = nextIdx >= prevIdx ? 'fwd' : 'bwd';

    setTabDirection(dir);
    setActiveTab(next);
    setSceneTransition({ key: Date.now(), dir });
    mainRef.current?.scrollTo({ top: 0 });

    if (sceneTimerRef.current !== null) {
      window.clearTimeout(sceneTimerRef.current);
    }
    sceneTimerRef.current = window.setTimeout(() => {
      sceneTimerRef.current = null;
      setSceneTransition(null);
    }, 460);
  };

  const [universe, setUniverse] = useState<UniverseId>(readInitialUniverse);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return getUniverseProfile(readInitialUniverse()).recommendedMode;
  });
  const [universeSwitcherOpen, setUniverseSwitcherOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.universe = universe;
    try {
      window.localStorage.setItem(UNIVERSE_KEY, universe);
    } catch {
      // ignore
    }
  }, [universe]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const bg = getComputedStyle(root).getPropertyValue('--background').trim();
      meta.setAttribute('content', bg || (theme === 'dark' ? '#080706' : '#FAF9F7'));
    }
  }, [theme, universe]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSelectUniverse = (
    next: UniverseId,
    opts?: { syncDisplay?: boolean; notify?: boolean },
  ) => {
    const profile = getUniverseProfile(next);
    setUniverse(next);
    setTheme(profile.recommendedMode);
    if (opts?.syncDisplay) {
      setCurrentDisplay(profile.flagshipCard);
    }
    if (opts?.notify) {
      toast.success(`已切换为主场「${profile.label}」`, {
        description: `${profile.styleLabel}已铺开，其它星域仍可自由逛逛。`,
      });
    }
  };

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(ONBOARDING_KEY) !== 'true';
  });

  const [nowSheetOpen, setNowSheetOpen] = useState(false);
  const [nowSheetTab, setNowSheetTab] = useState<'now' | 'diy'>('now');
  const [livePageOpen, setLivePageOpen] = useState(false);
  const [previewRequest, setPreviewRequest] =
    useState<NowPreviewRequest | null>(null);
  const [touchPairOpen, setTouchPairOpen] = useState(false);
  const [pendingDmFriendId, setPendingDmFriendId] = useState<string | null>(null);
  const [pendingForkSeed, setPendingForkSeed] = useState<DarkroomForkSeed | null>(null);
  const [unsealCard, setUnsealCard] = useState<VaultCard | null>(null);
  const unseenInboxCount = state.inbox.filter((i) => !i.seen).length;

  const openNowSheet = () => {
    setNowSheetOpen(false);
    setPreviewRequest(null);
    setLivePageOpen(true);
  };

  const openNowPreview = (req: NowPreviewRequest) => {
    setLivePageOpen(false);
    setPreviewRequest(req);
    setNowSheetTab('now');
    setNowSheetOpen(true);
  };

  const handleNowSheetOpenChange = (nextOpen: boolean) => {
    setNowSheetOpen(nextOpen);
    if (!nextOpen) {
      setPreviewRequest(null);
      setNowSheetTab('now');
    }
  };

  const completeOnboarding = (chosen: UniverseId) => {
    try {
      window.localStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // ignore
    }
    handleSelectUniverse(chosen, { syncDisplay: true, notify: false });
    setShowOnboarding(false);
  };

  const handleLogout = () => {
    logout();
    resetXingwuStore();
    toast.success('已安全退出星坞', {
      description: '你依然可以自由逛逛星场与预览显影。',
    });
  };

  return (
    <div
      ref={rootRef}
      className="relative flex flex-col overflow-hidden bg-background text-foreground"
    >
      <div aria-hidden="true" className="universe-texture fixed inset-0" />
      <div aria-hidden="true" className="paper-grain fixed inset-0" />

      {/* Scrollable tab content — avoid persistent stacking context so fixed modals sit above bottom nav */}
      <main
        ref={mainRef}
        data-scrolling={isScrolling ? 'true' : 'false'}
        className="relative flex-1 overflow-y-auto no-scrollbar"
      >
        <div
          key={activeTab}
          className={
            sceneTransition
              ? tabDirection === 'fwd'
                ? 'cinema-scene-fwd'
                : 'cinema-scene-bwd'
              : undefined
          }
        >
          {activeTab === 'plaza' && (
            <StarPlazaTab
              state={state}
              authenticated={authenticated}
              activeUniverse={universe}
              currentDisplay={state.currentDisplay}
              unseenCount={unseenInboxCount}
              onOpenUniverseSwitcher={() => setUniverseSwitcherOpen(true)}
              onRequireLogin={() => login()}
              onOpenTouchPair={() => setTouchPairOpen(true)}
              onOpenNowSheet={openNowSheet}
              onOpenPreview={openNowPreview}
            />
          )}
          {activeTab === 'agents' && (
            <AgentsTab
              state={state}
              authenticated={authenticated}
              activeUniverse={universe}
              currentDisplay={state.currentDisplay}
              unseenCount={unseenInboxCount}
              pendingForkSeed={pendingForkSeed}
              onClearPendingFork={() => setPendingForkSeed(null)}
              onRequireLogin={() => login()}
              onOpenNowSheet={openNowSheet}
              onOpenPreview={openNowPreview}
              onGoToResonate={() => handleSelectTab('resonate')}
            />
          )}
          {activeTab === 'resonate' && (
            <ResonateTab
              state={state}
              authenticated={authenticated}
              activeUniverse={universe}
              currentDisplay={state.currentDisplay}
              unseenCount={unseenInboxCount}
              initialDmFriendId={pendingDmFriendId}
              onClearInitialDm={() => setPendingDmFriendId(null)}
              onRequireLogin={() => login()}
              onOpenTouchPair={() => setTouchPairOpen(true)}
              onOpenNowSheet={openNowSheet}
              onOpenPreview={openNowPreview}
              onGoToAgents={() => handleSelectTab('agents')}
              onForkTaste={(seed) => {
                setPendingForkSeed(seed);
                handleSelectTab('agents');
              }}
            />
          )}
          {activeTab === 'me' && (
            <MeVaultTab
              state={state}
              authenticated={authenticated}
              accountLabel={
                user?.appleEmail ?? user?.phone ?? user?.wechatName ?? null
              }
              activeUniverse={universe}
              currentDisplay={state.currentDisplay}
              theme={theme}
              onToggleTheme={toggleTheme}
              onRequireLogin={() => login()}
              onLogout={handleLogout}
              onOpenUnseal={(vc) => setUnsealCard(vc)}
              onOpenPreview={openNowPreview}
              onGoToResonate={() => handleSelectTab('resonate')}
              onReplayOnboarding={() => setShowOnboarding(true)}
            />
          )}
        </div>
      </main>

      {/* Fleeting cinema reel exposure dip & film-gate light sweep */}
      {sceneTransition && (
        <div
          key={sceneTransition.key}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[28] overflow-hidden"
        >
          <div
            className="absolute inset-0 cinema-reel-veil"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse at center, rgba(6,5,4,0.22) 0%, rgba(6,5,4,0.44) 100%)'
                  : 'radial-gradient(ellipse at center, rgba(20,18,15,0.08) 0%, rgba(20,18,15,0.18) 100%)',
            }}
          />
          <div
            className={`absolute inset-y-0 w-1/2 ${
              sceneTransition.dir === 'fwd'
                ? 'cinema-gate-sweep-fwd'
                : 'cinema-gate-sweep-bwd'
            }`}
            style={{
              background:
                theme === 'dark'
                  ? 'linear-gradient(90deg, transparent 0%, rgba(224,164,74,0.16) 50%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, rgba(179,107,22,0.14) 50%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* Overlay portal host outside <main> scroll container */}
      <div id="xingwu-overlay-root" />

      {/* Dedicated LIVE Display Page (invoked from top-right LIVE trigger) */}
      <LiveDisplayPage
        open={livePageOpen}
        state={state}
        activeUniverse={universe}
        onClose={() => setLivePageOpen(false)}
        onOpenDiy={() => {
          setLivePageOpen(false);
          setPreviewRequest(null);
          setNowSheetTab('diy');
          setNowSheetOpen(true);
        }}
      />

      {/* Spatial Preview / DIY Sheet */}
      <NowCapsuleAndSheet
        activeUniverse={universe}
        currentDisplay={state.currentDisplay}
        activeScreening={state.activeScreening}
        open={nowSheetOpen}
        initialTab={nowSheetTab}
        previewRequest={previewRequest}
        onClearPreview={() => setPreviewRequest(null)}
        onOpenChange={handleNowSheetOpenChange}
        onOpenLivePage={() => {
          setNowSheetOpen(false);
          setPreviewRequest(null);
          setLivePageOpen(true);
        }}
      />

      <UniverseBottomNav
        universe={universe}
        tabs={TABS}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isScrolling={isScrolling}
      />

      {/* Overlays */}
      {showOnboarding && (
        <OnboardingAha
          universe={universe}
          onSelectUniverse={(u) =>
            handleSelectUniverse(u, { syncDisplay: false, notify: false })
          }
          onComplete={completeOnboarding}
        />
      )}

      <UniverseSwitcherModal
        open={universeSwitcherOpen}
        activeUniverse={universe}
        onSelect={(u) =>
          handleSelectUniverse(u, { syncDisplay: true, notify: true })
        }
        onClose={() => setUniverseSwitcherOpen(false)}
      />

      <TouchPairModal
        open={touchPairOpen}
        authenticated={authenticated}
        onRequireLogin={() => login()}
        onClose={() => setTouchPairOpen(false)}
        onStartDm={(friend) => {
          setTouchPairOpen(false);
          handleSelectTab('resonate');
          setPendingDmFriendId(friend.id);
        }}
      />

      <UnsealModal
        vaultCard={unsealCard}
        onClose={() => setUnsealCard(null)}
      />

      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            borderRadius: 'var(--radius-card)',
            background: 'var(--card)',
            color: 'var(--foreground)',
            border: 'var(--border-card-width) solid var(--border)',
          },
        }}
      />
    </div>
  );
}
