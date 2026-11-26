import { useState } from 'react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import {
  Shield,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Copy,
  Smartphone,
  Zap,
  WifiOff,
  LogOut,
  LogIn,
  UserCheck,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../auth';

export type SettingsView =
  | 'main'
  | 'language'
  | 'device-info'
  | 'tos'
  | 'privacy';

interface SettingsProps {
  view: SettingsView;
  setView: (view: SettingsView) => void;
  language: string;
  setLanguage: (language: string) => void;
  einkCaseAttached: boolean;
  onActivateDevice: () => void;
  onReplayOnboarding: () => void;
  onResetDemoData?: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const SETTINGS_PREFS_KEY = 'xingwu.settingsPrefs.v1';

interface SettingsPrefs {
  notifications: boolean;
  campaignAlerts: boolean;
  pointsAlerts: boolean;
  biometric: boolean;
}

function loadSettingsPrefs(): SettingsPrefs {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(SETTINGS_PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          notifications: p.notifications ?? true,
          campaignAlerts: p.campaignAlerts ?? true,
          pointsAlerts: p.pointsAlerts ?? true,
          biometric: p.biometric ?? false,
        };
      }
    }
  } catch {
    // ignore
  }
  return { notifications: true, campaignAlerts: true, pointsAlerts: true, biometric: false };
}

export function Settings({
  view,
  setView,
  language,
  setLanguage,
  einkCaseAttached,
  onActivateDevice,
  onReplayOnboarding,
  onResetDemoData,
  theme,
  onToggleTheme,
}: SettingsProps) {
  const { authenticated, user, login, logout } = useAuth();
  const initialPrefs = loadSettingsPrefs();
  const [notifications, setNotifications] = useState(initialPrefs.notifications);
  const [campaignAlerts, setCampaignAlerts] = useState(initialPrefs.campaignAlerts);
  const [pointsAlerts, setPointsAlerts] = useState(initialPrefs.pointsAlerts);
  const [biometric, setBiometric] = useState(initialPrefs.biometric);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const updatePref = (patch: Partial<SettingsPrefs>) => {
    const next: SettingsPrefs = {
      notifications,
      campaignAlerts,
      pointsAlerts,
      biometric,
      ...patch,
    };
    if (patch.notifications !== undefined) setNotifications(patch.notifications);
    if (patch.campaignAlerts !== undefined) setCampaignAlerts(patch.campaignAlerts);
    if (patch.pointsAlerts !== undefined) setPointsAlerts(patch.pointsAlerts);
    if (patch.biometric !== undefined) setBiometric(patch.biometric);
    try {
      window.localStorage.setItem(SETTINGS_PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // 设备唯一识别号（与新手引导保持一致，不含任何密钥或链上字段）
  const deviceId = 'XINGWU-CN-A7F3';

  const languages = [
    { value: 'zh-CN', label: '简体中文' },
  ];

  const loginMethodLabel =
    user?.method === 'phone'
      ? '手机号快捷登录'
      : user?.method === 'apple'
      ? 'Apple ID 登录'
      : '微信快捷登录';

  // 语言设置子页
  if (view === 'language') {
    return (
      <div className="min-h-screen">
        <div className="bg-card border-b sticky top-0 z-10">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setView('main')} className="text-blue-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold">显示语言</h2>
          </div>
        </div>

        <div className="bg-card mt-6">
          {languages.map((item, idx) => (
            <div
              key={item.value}
              className={`flex items-center justify-between px-4 py-3.5 cursor-pointer active:bg-soft-3 ${
                idx < languages.length - 1 ? 'border-b' : ''
              }`}
              onClick={() => {
                setLanguage(item.value);
                setView('main');
              }}
            >
              <span>{item.label}</span>
              {language === item.value && (
                <span className="text-xs font-medium text-[#00FFC2]">当前使用</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 用户服务协议子页
  if (view === 'tos') {
    return (
      <div className="min-h-screen pb-8">
        <div className="bg-card border-b sticky top-0 z-10">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setView('main')} className="text-blue-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold">用户服务协议</h2>
          </div>
        </div>

        <div className="px-4 mt-6 space-y-4 text-sm text-soft-3 leading-relaxed">
          <div className="bg-card rounded-xl p-4 space-y-3 border border-border">
            <h3 className="text-base font-semibold text-foreground">星坞用户服务协议</h3>
            <p className="text-xs text-soft-4">更新日期：2026 年 11 月</p>
            <p>
              欢迎使用星坞智能墨水屏粉丝互动空间。在使用本应用及相关墨水屏手机壳硬件服务前，请您仔细阅读并理解以下条款。
            </p>
            <h4 className="font-medium text-foreground pt-1">1. 服务内容</h4>
            <p>
              星坞为创作者、明星、网红及其粉丝提供墨水屏海报投屏、私域圈子互动、品牌互动任务与数字藏品展示服务。
            </p>
            <h4 className="font-medium text-foreground pt-1">2. 星点积分规则</h4>
            <p>
              用户通过每日签到及品牌海报展示任务获得的「星点」为平台内互动积分，仅可用于应用内订阅创作者、制作纪念藏品、开启盲盒等互动权益，不具有现金价值，亦不支持兑换法币或转让交易。
            </p>
            <h4 className="font-medium text-foreground pt-1">3. 内容与社区规范</h4>
            <p>
              用户在圈子及投屏中上传、分享的图片及留言应遵守国家法律法规及社会公序良俗，严禁发布侵权、违法或低俗内容。
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 隐私政策子页
  if (view === 'privacy') {
    return (
      <div className="min-h-screen pb-8">
        <div className="bg-card border-b sticky top-0 z-10">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setView('main')} className="text-blue-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold">隐私政策</h2>
          </div>
        </div>

        <div className="px-4 mt-6 space-y-4 text-sm text-soft-3 leading-relaxed">
          <div className="bg-card rounded-xl p-4 space-y-3 border border-border">
            <h3 className="text-base font-semibold text-foreground">星坞隐私保护政策</h3>
            <p className="text-xs text-soft-4">生效日期：2026 年 11 月</p>
            <p>
              星坞高度重视您的个人信息与隐私安全。本政策旨在说明我们在您使用墨水屏设备与粉丝互动服务时如何收集、使用及保护您的信息。
            </p>
            <h4 className="font-medium text-foreground pt-1">1. 我们收集的信息</h4>
            <p>
              • 账号信息：您选择手机号、微信或 Apple ID 登录时提供的基础标识与昵称信息。
              <br />
              • 硬件信息：墨水屏手机壳设备识别号、蓝牙/NFC 连接状态，用于完成图像近场传输。
              <br />
              • 本地内容：您裁剪、上传的投屏海报与本地兴趣分类偏好。
            </p>
            <h4 className="font-medium text-foreground pt-1">2. 数据存储与权限控制</h4>
            <p>
              投屏图片默认在本地完成墨水屏抖动算法转换。您可随时在「设置 → 账号与安全」退出登录，或在「设置 → 关于星坞」中申请注销账号以清除本地数据。
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 设备信息子页
  if (view === 'device-info') {
    const handleCopyDeviceId = async () => {
      try {
        await navigator.clipboard.writeText(deviceId);
        toast.success('设备识别号已复制');
      } catch {
        toast.error('当前环境不支持自动复制，请手动长按复制');
      }
    };

    return (
      <div className="min-h-screen pb-8">
        <div className="bg-card border-b sticky top-0 z-10">
          <div className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setView('main')} className="text-blue-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold">设备信息</h2>
          </div>
        </div>

        <div className="px-4 mt-6 space-y-4">
          {!einkCaseAttached ? (
            <>
              <div className="rounded-2xl overflow-hidden bg-card border border-border">
                <div className="h-[3px] bg-gradient-to-r from-[#BC13FE] to-[#00FFC2]" />
                <div className="p-5 text-center space-y-4">
                  <div
                    className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
                    style={{ background: 'rgba(0,255,194,0.10)', border: '1px solid rgba(0,255,194,0.30)' }}
                  >
                    <WifiOff className="w-7 h-7" style={{ color: '#00FFC2' }} />
                  </div>
                  <div>
                    <p className="text-foreground font-semibold mb-1">未检测到墨水屏手机壳</p>
                    <p className="text-soft-3 text-sm leading-relaxed">
                      请先装好 星坞 墨水屏保护壳，然后点击下方「立即激活设备」。
                    </p>
                  </div>

                  <div className="text-left space-y-2.5 rounded-xl p-4 bg-muted">
                    {[
                      '将墨水屏保护壳稳固套在手机背面',
                      '在系统设置中开启 NFC 与蓝牙功能',
                      '点击下方「立即激活设备」完成配对',
                    ].map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span
                          className="w-5 h-5 rounded-full text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold"
                          style={{ background: 'rgba(0,255,194,0.15)', border: '1px solid rgba(0,255,194,0.40)', color: '#0a8a6b' }}
                        >
                          {i + 1}
                        </span>
                        <span className="text-xs text-soft-3 leading-relaxed">{step}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={onActivateDevice}
                    className="w-full h-12 rounded-xl text-sm font-semibold gradient-earn text-white flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4" />
                    立即激活设备
                  </button>
                </div>
              </div>

              <div className="bg-card rounded-lg p-4 opacity-50">
                <div className="flex items-center gap-2 mb-3">
                  <Smartphone className="w-5 h-5 text-soft-4" />
                  <h3 className="text-soft-4">设备识别号</h3>
                </div>
                <div className="bg-muted rounded-lg p-4 mb-3">
                  <p className="text-sm text-soft-4 italic">暂无数据 — 连接墨水屏手机壳后可查看</p>
                </div>
                <Button variant="outline" className="w-full" disabled>
                  <Copy className="w-4 h-4 mr-2" />
                  复制设备号
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="bg-card rounded-xl p-4 border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(0,255,194,0.12)', border: '1px solid rgba(0,255,194,0.3)' }}
                  >
                    <Smartphone className="w-5 h-5 text-[#00FFC2]" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">星坞 墨水屏保护壳</div>
                    <div className="text-xs text-soft-3">蓝牙 + NFC 已连接 · 固件 v2.4.1</div>
                  </div>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#00FFC2]/15 text-[#00FFC2]">
                  已连接
                </span>
              </div>

              <div className="bg-card rounded-xl p-4 border border-border">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-soft-2" />
                  <h3 className="font-medium">设备识别号</h3>
                </div>
                <div className="bg-muted rounded-lg p-3.5 mb-3">
                  <p className="text-sm font-mono break-all">{deviceId}</p>
                </div>
                <Button variant="outline" className="w-full" onClick={handleCopyDeviceId}>
                  <Copy className="w-4 h-4 mr-2" />
                  复制设备识别号
                </Button>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <p className="text-xs text-soft-3 leading-relaxed">
                  设备识别号用于唯一标识您的墨水屏手机壳并同步投屏任务状态，无需任何外部账号绑定即可独立运行本地画面刷新。
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 主设置页
  return (
    <div className="pb-6">
      {/* 账号与安全 */}
      <div className="mt-6 mb-3 px-4">
        <h3 className="section-header">账号与安全</h3>
      </div>
      <div className="bg-card">
        <div className="flex items-center justify-between px-4 py-3.5 border-b">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
              style={{
                background: authenticated ? 'rgba(0,255,194,0.14)' : 'rgba(148,163,184,0.14)',
                border: authenticated ? '1px solid rgba(0,255,194,0.35)' : '1px solid rgba(148,163,184,0.25)',
              }}
            >
              <UserCheck className={`w-4 h-4 ${authenticated ? 'text-[#00FFC2]' : 'text-soft-4'}`} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">
                {authenticated ? (user?.displayName || '已登录用户') : '未登录账号'}
              </div>
              <div className="text-xs text-soft-4 truncate">
                {authenticated ? loginMethodLabel : '可自由浏览内容，登录后同步星点与关注'}
              </div>
            </div>
          </div>

          {authenticated ? (
            <button
              onClick={() => {
                logout();
                toast.success('已退出登录');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-muted hover:bg-soft-3 transition-colors flex-shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              退出
            </button>
          ) : (
            <button
              onClick={() => login()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold gradient-earn text-white flex-shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              登录
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b">
          <Label htmlFor="biometric">面容 / 指纹快捷验证</Label>
          <Switch
            id="biometric"
            checked={biometric}
            onCheckedChange={(v) => updatePref({ biometric: v })}
          />
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3"
          onClick={() => setView('device-info')}
        >
          <Label className="cursor-pointer">设备信息</Label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-soft-4">
              {einkCaseAttached ? '已连接' : '未连接'}
            </span>
            <ChevronRight className="w-4 h-4 text-soft-4" />
          </div>
        </div>
      </div>

      {/* 外观与语言 */}
      <div className="mt-6 mb-3 px-4">
        <h3 className="section-header">外观与语言</h3>
      </div>
      <div className="bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <Label htmlFor="dark-mode">深色模式</Label>
          <Switch
            id="dark-mode"
            checked={theme === 'dark'}
            onCheckedChange={onToggleTheme}
          />
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3"
          onClick={() => setView('language')}
        >
          <Label className="cursor-pointer">语言</Label>
          <div className="flex items-center gap-2">
            <span className="text-sm text-soft-3">
              {languages.find((l) => l.value === language)?.label ?? '简体中文'}
            </span>
            <ChevronRight className="w-4 h-4 text-soft-4" />
          </div>
        </div>
      </div>

      {/* 通知设置 */}
      <div className="mt-6 mb-3 px-4">
        <h3 className="section-header">通知设置</h3>
      </div>
      <div className="bg-card">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <Label>系统推送通知</Label>
          <Switch
            checked={notifications}
            onCheckedChange={(v) => updatePref({ notifications: v })}
          />
        </div>

        <div className={`flex items-center justify-between px-4 py-3 border-b ${!notifications ? 'opacity-50' : ''}`}>
          <Label>品牌活动状态提醒</Label>
          <Switch
            disabled={!notifications}
            checked={notifications && campaignAlerts}
            onCheckedChange={(v) => updatePref({ campaignAlerts: v })}
          />
        </div>

        <div className={`flex items-center justify-between px-4 py-3 ${!notifications ? 'opacity-50' : ''}`}>
          <Label>星点到账提醒</Label>
          <Switch
            disabled={!notifications}
            checked={notifications && pointsAlerts}
            onCheckedChange={(v) => updatePref({ pointsAlerts: v })}
          />
        </div>
      </div>

      {/* 关于与帮助 */}
      <div className="mt-6 mb-3 px-4">
        <h3 className="section-header">关于星坞</h3>
      </div>
      <div className="bg-card">
        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3 border-b"
          onClick={() => setView('tos')}
        >
          <Label className="cursor-pointer">用户服务协议</Label>
          <ChevronRight className="w-4 h-4 text-soft-4" />
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3 border-b"
          onClick={() => setView('privacy')}
        >
          <Label className="cursor-pointer">隐私政策</Label>
          <ChevronRight className="w-4 h-4 text-soft-4" />
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3 border-b"
          onClick={onReplayOnboarding}
        >
          <Label className="cursor-pointer">重播新手引导</Label>
          <ChevronRight className="w-4 h-4 text-soft-4" />
        </div>

        {authenticated && (
          <div
            className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-soft-3 border-b"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <span className="text-sm font-medium text-rose-500">注销账号</span>
            <Trash2 className="w-4 h-4 text-rose-500/80" />
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3">
          <Label>版本信息</Label>
          <span className="text-sm text-soft-3">星坞 v2.0 CN</span>
        </div>
      </div>

      {/* 注销确认弹窗 */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-card border border-border p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-rose-500">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="font-semibold text-base">确认注销账号？</h3>
            </div>
            <p className="text-sm text-soft-3 leading-relaxed">
              注销后将退出当前账号，并清除本机缓存的星点、设备连接与个人偏好设置，此操作不可恢复。
            </p>
            <div className="flex gap-2.5 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
              >
                取消
              </Button>
              <Button
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white"
                onClick={() => {
                  onResetDemoData?.();
                  logout();
                  setShowDeleteConfirm(false);
                  toast.success('账号已注销');
                }}
              >
                确认注销
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
