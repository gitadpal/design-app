import { useState, useEffect, type ReactNode } from 'react';
import { Apple, Smartphone, MessageCircle, Fingerprint, X, Loader2 } from 'lucide-react';
import type { LoginMethod } from '../types';

interface OverlayProps {
  onDismiss?: () => void;
  children: ReactNode;
}

function Overlay({ onDismiss, children }: OverlayProps) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-[#0B0B0B]/55 dark:bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-[448px] bg-[#FAF9F7] dark:bg-[#0E0E0E] text-[#0B0B0B] dark:text-[#F5F5F3] rounded-t-[4px] shadow-2xl border-t border-[#0B0B0B]/12 dark:border-[#F5F5F3]/14 animate-in slide-in-from-bottom duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-end p-3.5">
          {onDismiss && (
            <button
              onClick={onDismiss}
              aria-label="关闭"
              className="w-8 h-8 rounded-[2px] border border-[#0B0B0B]/15 dark:border-[#F5F5F3]/15 hover:opacity-80 flex items-center justify-center transition-opacity"
            >
              <X className="w-4 h-4 text-[#0B0B0B]/70 dark:text-[#F5F5F3]/70" />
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
    cls: 'bg-[#0B0B0B] dark:bg-[#F5F5F3] text-[#FAF9F7] dark:text-[#080808] font-medium hover:opacity-90',
  },
  wechat: {
    label: '微信一键登录',
    icon: MessageCircle,
    cls: 'border border-[#0B0B0B]/25 dark:border-[#F5F5F3]/25 bg-transparent text-[#0B0B0B] dark:text-[#F5F5F3] font-medium hover:opacity-80',
  },
  apple: {
    label: '通过 Apple 登录',
    icon: Apple,
    cls: 'border border-[#0B0B0B]/25 dark:border-[#F5F5F3]/25 bg-transparent text-[#0B0B0B] dark:text-[#F5F5F3] font-medium hover:opacity-80',
  },
};

export function LoginPicker({ methods, onPick, onDismiss }: LoginPickerProps) {
  return (
    <Overlay onDismiss={onDismiss}>
      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C81E1E] dark:text-[#E53935] mb-1.5">
        XINGWU · MEMBER ACCESS
      </p>
      <h2 className="font-editorial text-2xl font-semibold text-[#0B0B0B] dark:text-[#F5F5F3] mb-1.5">
        登录 星坞
      </h2>
      <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mb-6 leading-relaxed">
        登录后同步你的星灵、珍藏卡册与同频好友。
      </p>
      <div className="flex flex-col gap-2.5">
        {methods.map((m) => {
          const meta = METHOD_META[m];
          const Icon = meta.icon;
          return (
            <button
              key={m}
              onClick={() => onPick(m)}
              className={`flex items-center justify-center gap-2 w-full py-3.5 rounded-[2px] text-sm transition-all ${meta.cls}`}
            >
              <Icon className="w-4 h-4" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-[#0B0B0B]/45 dark:text-[#F5F5F3]/45 mt-6 text-center leading-relaxed">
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
          <h2 className="font-editorial text-xl font-semibold mb-1">手机号登录</h2>
          <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mb-6">
            未注册的手机号验证后将自动创建账号。
          </p>
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-[2px] border border-[#0B0B0B]/20 dark:border-[#F5F5F3]/20 bg-[#F2F1EE] dark:bg-[#1A1A1A] focus-within:border-[#0B0B0B] dark:focus-within:border-[#F5F5F3]">
            <span className="text-xs font-mono pr-2 border-r border-[#0B0B0B]/15 dark:border-[#F5F5F3]/15">
              +86
            </span>
            <input
              type="tel"
              inputMode="numeric"
              autoFocus
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="请输入 11 位手机号"
              className="flex-1 bg-transparent focus:outline-none text-sm placeholder:text-[#0B0B0B]/35 dark:placeholder:text-[#F5F5F3]/35 tabular-nums"
            />
          </div>
          <button
            onClick={() => validPhone && setStep('code')}
            disabled={!validPhone}
            className="mt-4 w-full py-3.5 rounded-[2px] bg-[#0B0B0B] dark:bg-[#F5F5F3] text-[#FAF9F7] dark:text-[#080808] text-sm font-medium disabled:opacity-35 transition-opacity"
          >
            获取验证码
          </button>
        </>
      ) : (
        <>
          <h2 className="font-editorial text-xl font-semibold mb-1">输入短信验证码</h2>
          <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mb-6">
            已发送至 +86 {phone}，演示模式输入任意 6 位数字即可。
          </p>
          <input
            type="text"
            inputMode="numeric"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full px-4 py-3.5 rounded-[2px] border border-[#0B0B0B]/20 dark:border-[#F5F5F3]/20 bg-[#F2F1EE] dark:bg-[#1A1A1A] focus:outline-none text-center tracking-[0.5em] text-lg tabular-nums"
          />
          <button
            onClick={() => code.length === 6 && onSubmit(phone, code)}
            disabled={code.length !== 6}
            className="mt-4 w-full py-3.5 rounded-[2px] bg-[#0B0B0B] dark:bg-[#F5F5F3] text-[#FAF9F7] dark:text-[#080808] text-sm font-medium disabled:opacity-35 transition-opacity"
          >
            登录 / 注册
          </button>
          <button
            onClick={() => setStep('phone')}
            className="mt-2 w-full py-2 text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55"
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
    }, 800);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <Overlay onDismiss={onCancel}>
      <div className="flex flex-col items-center py-10">
        <MessageCircle className="w-10 h-10 text-[#0B0B0B] dark:text-[#F5F5F3] mb-4" />
        <p className="font-editorial text-base font-medium">正在使用微信授权登录…</p>
        <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mt-1">
          即将同步你的头像与昵称
        </p>
        <Loader2 className="w-4 h-4 text-[#C81E1E] animate-spin mt-6" />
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
      onComplete(`${Math.random().toString(36).slice(2, 10)}@privaterelay.appleid.com`);
    }, 800);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <Overlay onDismiss={onCancel}>
      <div className="flex flex-col items-center py-10">
        <Apple className="w-10 h-10 text-[#0B0B0B] dark:text-[#F5F5F3] mb-4" />
        <p className="font-editorial text-base font-medium">正在通过 Apple 登录…</p>
        <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mt-1">使用你的 Apple ID</p>
        <Loader2 className="w-4 h-4 text-[#C81E1E] animate-spin mt-6" />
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
      <div className="bg-[#FAF9F7] dark:bg-[#111111] rounded-[2px] px-8 py-10 mx-6 max-w-xs flex flex-col items-center shadow-2xl border border-[#0B0B0B]/15 dark:border-[#F5F5F3]/15">
        <Fingerprint className="w-9 h-9 text-[#C81E1E] mb-4" />
        <p className="font-editorial text-base font-medium text-center">{title}</p>
        {subtitle && (
          <p className="text-xs text-[#0B0B0B]/55 dark:text-[#F5F5F3]/55 mt-1 text-center">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
