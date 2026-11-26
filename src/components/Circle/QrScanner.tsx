import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ScanLine, CameraOff, RefreshCw } from 'lucide-react';
import { CIRCLE_ACCENT } from './constants';

type BarcodeDetectorLike = {
  detect: (source: CanvasImageSource) => Promise<Array<{ rawValue: string }>>;
};
type BarcodeDetectorCtor = new (opts?: { formats?: string[] }) => BarcodeDetectorLike;

interface QrScannerProps {
  active: boolean;
  onDetect: (value: string) => boolean;
}

type Status = 'requesting' | 'live' | 'denied' | 'insecure' | 'unsupported' | 'error';

const RETICLES = [
  { top: 12, left: 12, r: 'nw' },
  { top: 12, right: 12, r: 'ne' },
  { bottom: 12, left: 12, r: 'sw' },
  { bottom: 12, right: 12, r: 'se' },
] as const;

export function QrScanner({ active, onDetect }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const latchedRef = useRef(false);
  const handledRef = useRef<Set<string>>(new Set());
  const [status, setStatus] = useState<Status>('requesting');
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    handledRef.current.clear();
    latchedRef.current = false;
    setStatus('requesting');
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus(window.isSecureContext ? 'unsupported' : 'insecure');
        return;
      }
      setStatus('requesting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        setStatus('live');
      } catch (err) {
        if (cancelled) return;
        const name = (err as DOMException)?.name;
        setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
      }
    };

    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      const video = videoRef.current;
      if (video) video.srcObject = null;
    };
  }, [active, attempt]);

  useEffect(() => {
    if (status !== 'live') return;
    const Ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
    if (!Ctor) return;

    let detector: BarcodeDetectorLike;
    try {
      detector = new Ctor({ formats: ['qr_code'] });
    } catch {
      return;
    }

    let raf = 0;
    let timer = 0;
    const tick = async () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && !latchedRef.current) {
        try {
          const codes = await detector.detect(video);
          for (const c of codes) {
            const raw = c.rawValue?.trim();
            if (!raw || handledRef.current.has(raw)) continue;
            handledRef.current.add(raw);
            if (onDetect(raw)) {
              latchedRef.current = true;
              return;
            }
          }
        } catch {
          // 忽略单帧识别失败
        }
      }
      timer = window.setTimeout(() => {
        raf = requestAnimationFrame(tick);
      }, 300);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [status, onDetect, attempt]);

  return (
    <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-[#0e0d0a]">
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
          status === 'live' ? 'opacity-100' : 'opacity-0'
        }`}
        muted
        playsInline
        autoPlay
      />

      {status !== 'live' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
          {status === 'requesting' && (
            <>
              <ScanLine className="w-12 h-12 animate-pulse" style={{ color: CIRCLE_ACCENT, opacity: 0.5 }} />
              <p className="text-sm text-soft-3">正在打开摄像头…</p>
            </>
          )}
          {(status === 'denied' || status === 'error') && (
            <>
              <CameraOff className="w-11 h-11 text-soft-4" />
              <p className="text-sm text-soft-2">
                {status === 'denied' ? '未开启摄像头权限' : '无法打开摄像头'}
              </p>
              <p className="text-xs text-soft-4 leading-relaxed">
                {status === 'denied'
                  ? '请在浏览器中允许摄像头权限，或切换至「输入 ID」添加。'
                  : '请稍后重试，或切换至「输入 ID」添加。'}
              </p>
              <button
                onClick={retry}
                className="mt-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-black/30 border border-white/10 text-foreground hover:bg-black/50 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 重试
              </button>
            </>
          )}
          {status === 'insecure' && (
            <>
              <CameraOff className="w-11 h-11 text-soft-4" />
              <p className="text-sm text-soft-2">需要安全连接以开启扫码</p>
              <p className="text-xs text-soft-4 leading-relaxed">
                浏览器仅支持在 <span className="font-mono">https://</span> 或{' '}
                <span className="font-mono">localhost</span> 下访问摄像头，请改用「输入 ID」添加。
              </p>
            </>
          )}
          {status === 'unsupported' && (
            <>
              <CameraOff className="w-11 h-11 text-soft-4" />
              <p className="text-sm text-soft-2">当前浏览器不支持摄像头扫码</p>
              <p className="text-xs text-soft-4 leading-relaxed">
                请切换至「输入 ID」标签添加好友。
              </p>
            </>
          )}
        </div>
      )}

      {RETICLES.map((p, i) => (
        <div key={i} className="absolute w-8 h-8" style={{ ...p }}>
          <div
            className="w-full h-full"
            style={{
              borderTop: p.r === 'nw' || p.r === 'ne' ? `2px solid ${CIRCLE_ACCENT}` : 'none',
              borderBottom: p.r === 'sw' || p.r === 'se' ? `2px solid ${CIRCLE_ACCENT}` : 'none',
              borderLeft: p.r === 'nw' || p.r === 'sw' ? `2px solid ${CIRCLE_ACCENT}` : 'none',
              borderRight: p.r === 'ne' || p.r === 'se' ? `2px solid ${CIRCLE_ACCENT}` : 'none',
              borderRadius: 6,
            }}
          />
        </div>
      ))}

      {status === 'live' && (
        <motion.div
          className="absolute left-6 right-6 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${CIRCLE_ACCENT}, transparent)`,
            boxShadow: `0 0 8px ${CIRCLE_ACCENT}`,
          }}
          initial={{ top: '15%' }}
          animate={{ top: ['15%', '85%', '15%'] }}
          transition={{ duration: 2.6, ease: 'easeInOut', repeat: Infinity }}
        />
      )}
    </div>
  );
}
