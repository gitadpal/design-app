import { useEffect, useRef, useState } from 'react';
import { Compass, User, Users, Wand2 } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { useAuth } from './auth';
import {
  resetXingwuStore,
  setCurrentDisplay,
  useXingwuView,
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

const TAB_ORDER: TabId[] = ['plaza', 'agents', 'resonate', 'me'];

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
    setOpenDeviceSheetSignal(0);
    if (next === activeTab) {
      mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(next);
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
    const synced = opts?.syncDisplay ? setCurrentDisplay(profile.flagshipCard) : true;
    if (opts?.notify) {
      toast.success(`已切换探索星域「${profile.label}」`, {
        description:
          !synced && state.activeScreening
            ? `「${state.activeScreening.title}」同屏锁定中，LIVE 画幅暂保持不变。`
            : '已切换探索星域，当前 LIVE 背屏与个人画册保持不变。',
      });
    }
  };

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(ONBOARDING_KEY) !== 'true';
  });
  const [onboardingIsReplay, setOnboardingIsReplay] = useState(false);
  const [openDeviceSheetSignal, setOpenDeviceSheetSignal] = useState(0);

  const [nowSheetOpen, setNowSheetOpen] = useState(false);
  const [nowSheetTab, setNowSheetTab] = useState<'now' | 'diy'>('now');
  const [livePageOpen, setLivePageOpen] = useState(false);
  const [previewRequest, setPreviewRequest] =
    useState<NowPreviewRequest | null>(null);
  const [touchPairOpen, setTouchPairOpen] = useState(false);
  const [pendingDmFriendId, setPendingDmFriendId] = useState<string | null>(null);
  const [unsealCard, setUnsealCard] = useState<VaultCard | null>(null);
  const unseenInboxCount = 0;

  const tabs: {
    id: TabId;
    label: string;
    icon: typeof Compass;
  }[] = [
    { id: 'plaza', label: '星场', icon: Compass },
    {
      id: 'agents',
      label: getUniverseProfile(universe).darkroomTabLabel,
      icon: Wand2,
    },
    { id: 'resonate', label: '同频', icon: Users },
    { id: 'me', label: '我的', icon: User },
  ];

  const openNowSheet = () => {
    setNowSheetOpen(false);
    setPreviewRequest(null);
    setLivePageOpen(true);
  };

  const openDiySheet = () => {
    setLivePageOpen(false);
    setPreviewRequest(null);
    setNowSheetTab('diy');
    setNowSheetOpen(true);
  };

  const openDeviceBindingFromAnywhere = () => {
    if (!authenticated) login();
    setLivePageOpen(false);
    setNowSheetOpen(false);
    handleSelectTab('me');
    setOpenDeviceSheetSignal((n) => n + 1);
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

  const completeOnboarding = (
    chosen: UniverseId,
    opts?: { pairNow?: boolean },
  ) => {
    try {
      window.localStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // ignore
    }
    handleSelectUniverse(chosen, {
      syncDisplay: !onboardingIsReplay && state.lastLitTimestamp === 0,
      notify: onboardingIsReplay,
    });
    setOnboardingIsReplay(false);
    setShowOnboarding(false);
    if (opts?.pairNow) {
      if (!authenticated) login();
      handleSelectTab('me');
      setOpenDeviceSheetSignal((n) => n + 1);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('已安全退出星坞', {
      description: '你的典藏、票根与设备设置已保留，登录后即可恢复。',
    });
  };

  const handleDeleteAccount = () => {
    logout();
    resetXingwuStore('cinema');
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(UNIVERSE_KEY);
        window.localStorage.removeItem(THEME_KEY);
        window.localStorage.removeItem(ONBOARDING_KEY);
        window.localStorage.removeItem('xingwu.drift.actions.guided.v1');
      }
    } catch {
      // ignore storage errors
    }
    setActiveTab('plaza');
    setUniverse('cinema');
    setTheme('dark');
    toast.success('账号已注销', {
      description: '已清除本机缓存的星点、设备密钥与个人偏好。',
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
              onOpenDeviceBinding={openDeviceBindingFromAnywhere}
            />
          )}
          {activeTab === 'agents' && (
            <AgentsTab
              state={state}
              authenticated={authenticated}
              activeUniverse={universe}
              currentDisplay={state.currentDisplay}
              unseenCount={unseenInboxCount}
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
              onOpenDeviceBinding={openDeviceBindingFromAnywhere}
              onGoToAgents={() => handleSelectTab('agents')}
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
              onDeleteAccount={handleDeleteAccount}
              openDeviceSheetSignal={openDeviceSheetSignal}
              onConsumeDeviceSheetSignal={() => setOpenDeviceSheetSignal(0)}
              onOpenUnseal={(vc) => setUnsealCard(vc)}
              onOpenPreview={openNowPreview}
              onOpenNowSheet={openNowSheet}
              onOpenDiy={openDiySheet}
              onGoToPlaza={() => handleSelectTab('plaza')}
              onGoToResonate={() => handleSelectTab('resonate')}
              onReplayOnboarding={() => {
                setOnboardingIsReplay(true);
                setShowOnboarding(true);
              }}
            />
          )}
        </div>
      </main>

      {/* Fleeting universe exposure dip & light sweep on tab switch */}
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
                  ? 'radial-gradient(ellipse at center, rgba(6,5,4,0.20) 0%, rgba(6,5,4,0.40) 100%)'
                  : 'radial-gradient(ellipse at center, rgba(20,18,15,0.06) 0%, rgba(20,18,15,0.16) 100%)',
            }}
          />
          <div
            className={`absolute inset-y-0 w-1/2 ${
              sceneTransition.dir === 'fwd'
                ? 'cinema-gate-sweep-fwd'
                : 'cinema-gate-sweep-bwd'
            }`}
            style={{
              background: `linear-gradient(90deg, transparent 0%, color-mix(in srgb, ${getUniverseProfile(universe).accentHex} ${theme === 'dark' ? '18%' : '14%'}, transparent) 50%, transparent 100%)`,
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
        authenticated={authenticated}
        activeUniverse={universe}
        onClose={() => setLivePageOpen(false)}
        onOpenDiy={openDiySheet}
        onOpenDeviceBinding={openDeviceBindingFromAnywhere}
      />

      {/* Spatial Preview / DIY Sheet */}
      <NowCapsuleAndSheet
        authenticated={authenticated}
        activeUniverse={universe}
        currentDisplay={state.currentDisplay}
        activeScreening={state.activeScreening}
        boundDevice={state.boundDevice}
        balance={state.balance}
        unlockedAllStyles={state.unlockedAllStyles}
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
        onRequireLogin={() => login()}
      />

      <UniverseBottomNav
        universe={universe}
        tabs={tabs}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isScrolling={isScrolling}
      />

      {/* Overlays */}
      {showOnboarding && (
        <OnboardingAha
          universe={universe}
          canCancel={onboardingIsReplay}
          onCancel={() => {
            setOnboardingIsReplay(false);
            setShowOnboarding(false);
          }}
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
          handleSelectUniverse(u, { syncDisplay: false, notify: true })
        }
        onClose={() => setUniverseSwitcherOpen(false)}
      />

      <TouchPairModal
        open={touchPairOpen}
        authenticated={authenticated}
        activeUniverse={universe}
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
