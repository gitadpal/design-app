import { useState, useEffect, type ReactNode } from 'react';
import { Apple, Smartphone, MessageCircle, Fingerprint, X, Loader2 } from 'lucide-react';
import type { LoginMethod } from '../types';

interface OverlayProps {
  onDismiss?: () => void;
  children: ReactNode;
}

function Overlay({ onDismiss, children }: OverlayProps) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-[#141416] text-gray-900 dark:text-white rounded-t-3xl shadow-2xl border-t border-black/5 dark:border-white/10 animate-in slide-in-from-bottom duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-end p-3">
          {onDismiss && (
            <button
              onClick={onDismiss}
              aria-label="关闭"
              className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 flex items-center justify-center"
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            </button>
          )}
        </div>
        <div className="px-6 pb-8">{children}</div>
      </div>
    </div>
  );
}

interface LoginPickerProps {
  methods: LoginMethod[];
  onPick: (method: LoginMethod) => void;
  onDismiss: () => void;
}

const METHOD_META: Record<LoginMethod, { label: string; icon: typeof Apple; cls: string }> = {
  phone: {
    label: '手机号验证码登录',
    icon: Smartphone,
    cls: 'bg-gradient-to-r from-[#00FFC2] to-[#BC13FE] text-[#0A0A0A] font-semibold hover:opacity-95',
  },
  wechat: {
    label: '微信一键登录',
    icon: MessageCircle,
    cls: 'bg-[#07C160] text-white hover:bg-[#06ad56]',
  },
  apple: {
    label: '通过 Apple 登录',
    icon: Apple,
    cls: 'bg-black dark:bg-white text-white dark:text-black hover:opacity-90',
  },
};

export function LoginPicker({ methods, onPick, onDismiss }: LoginPickerProps) {
  return (
    <Overlay onDismiss={onDismiss}>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">登录 星坞</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        登录账号，同步星点奖励与专属订阅。
      </p>
      <div className="flex flex-col gap-3">
        {methods.map((m) => {
          const meta = METHOD_META[m];
          const Icon = meta.icon;
          return (
            <button
              key={m}
              onClick={() => onPick(m)}
              className={`flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-medium transition-all ${meta.cls}`}
            >
              <Icon className="w-5 h-5" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-6 text-center leading-relaxed">
        登录即表示你已阅读并同意《用户协议》和《隐私政策》。
      </p>
    </Overlay>
  );
}

interface PhoneOtpProps {
  onSubmit: (phone: string, code: string) => void;
  onCancel: () => void;
}

export function PhoneOtpFlow({ onSubmit, onCancel }: PhoneOtpProps) {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');

  const validPhone = /^1\d{10}$/.test(phone);

  return (
    <Overlay onDismiss={onCancel}>
      {step === 'phone' ? (
        <>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">手机号登录</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            未注册的手机号验证后将自动创建账号。
          </p>
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-white/15 bg-gray-50 dark:bg-white/5 focus-within:border-gray-900 dark:focus-within:border-white/40">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 pr-2 border-r border-gray-200 dark:border-white/15">
              +86
            </span>
            <input
              type="tel"
              inputMode="numeric"
              autoFocus
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="请输入 11 位手机号"
              className="flex-1 bg-transparent focus:outline-none text-base text-gray-900 dark:text-white placeholder:text-gray-400 tabular-nums"
            />
          </div>
          <button
            onClick={() => validPhone && setStep('code')}
            disabled={!validPhone}
            className="mt-4 w-full py-3.5 rounded-2xl bg-black dark:bg-white text-white dark:text-black font-medium disabled:opacity-40"
          >
            获取验证码
          </button>
        </>
      ) : (
        <>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">输入短信验证码</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            已发送至 +86 {phone}，演示模式输入任意 6 位数字即可。
          </p>
          <input
            type="text"
            inputMode="numeric"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-white/15 bg-gray-50 dark:bg-white/5 focus:outline-none focus:border-gray-900 dark:focus:border-white/40 text-center tracking-[0.5em] text-lg tabular-nums text-gray-900 dark:text-white"
          />
          <button
            onClick={() => code.length === 6 && onSubmit(phone, code)}
            disabled={code.length !== 6}
            className="mt-4 w-full py-3.5 rounded-2xl bg-black dark:bg-white text-white dark:text-black font-medium disabled:opacity-40"
          >
            登录 / 注册
          </button>
          <button
            onClick={() => setStep('phone')}
            className="mt-2 w-full py-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            更换手机号
          </button>
        </>
      )}
    </Overlay>
  );
}

interface WeChatFlowProps {
  onComplete: (nickname: string) => void;
  onCancel: () => void;
}

export function WeChatFlow({ onComplete, onCancel }: WeChatFlowProps) {
  useEffect(() => {
    const t = setTimeout(() => {
      onComplete('星野漫游');
    }, 900);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <Overlay onDismiss={onCancel}>
      <div className="flex flex-col items-center py-10">
        <div className="w-12 h-12 rounded-2xl bg-[#07C160] flex items-center justify-center mb-4">
          <MessageCircle className="w-7 h-7 text-white" />
        </div>
        <p className="text-base font-medium text-gray-900 dark:text-white">正在使用微信授权登录…</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">即将同步你的头像与昵称</p>
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin mt-6" />
      </div>
    </Overlay>
  );
}

interface AppleFlowProps {
  onComplete: (subject: string) => void;
  onCancel: () => void;
}

export function AppleFlow({ onComplete, onCancel }: AppleFlowProps) {
  useEffect(() => {
    const t = setTimeout(() => {
      onComplete(`apple_${Math.random().toString(36).slice(2, 10)}`);
    }, 900);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <Overlay onDismiss={onCancel}>
      <div className="flex flex-col items-center py-10">
        <Apple className="w-12 h-12 text-black dark:text-white mb-4" />
        <p className="text-base font-medium text-gray-900 dark:text-white">正在通过 Apple 登录…</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">使用你的 Apple ID</p>
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin mt-6" />
      </div>
    </Overlay>
  );
}

interface BiometricOverlayProps {
  title: string;
  subtitle?: string;
}

export function BiometricOverlay({ title, subtitle }: BiometricOverlayProps) {
  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div className="bg-white dark:bg-[#18181b] rounded-3xl px-8 py-10 mx-6 max-w-xs flex flex-col items-center shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center mb-4">
          <Fingerprint className="w-8 h-8 text-white" />
        </div>
        <p className="text-base font-medium text-gray-900 dark:text-white text-center">{title}</p>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-center">{subtitle}</p>}
      </div>
    </div>
  );
}
