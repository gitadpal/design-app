import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Frame } from 'lucide-react';

interface EinkCasePromptProps {
  open: boolean;
  onClose: () => void;
}

export function EinkCasePrompt({ open, onClose }: EinkCasePromptProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[320px] rounded-2xl bg-card border-[#333] text-foreground p-0 overflow-hidden">
        {/* Top accent stripe */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#BC13FE] to-[#00FFC2]" />

        <div className="p-6 pt-7 text-center space-y-4">
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(188,19,254,0.15) 0%, rgba(0,255,194,0.15) 100%)', border: '1px solid rgba(0,255,194,0.25)' }}>
            <Frame className="w-7 h-7" style={{ color: 'var(--mint-on-surface)' }} />
          </div>

          <DialogHeader className="space-y-1.5">
            <DialogTitle className="text-foreground text-base font-semibold">未检测到墨水屏手机壳</DialogTitle>
            <DialogDescription className="text-soft-4 text-sm leading-relaxed">
              请先安装 星坞 墨水屏保护壳并完成激活，即可开启每日投屏赚星点与全部互动功能。
            </DialogDescription>
          </DialogHeader>

          {/* Steps */}
          <div className="text-left space-y-3 rounded-xl p-4 bg-soft-1">
            {[
              '将墨水屏保护壳贴合安装至手机背面',
              '在手机系统设置中开启 NFC 与蓝牙',
              '前往「设置 → 设备信息 → 立即激活设备」',
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <span
                  className="w-5 h-5 rounded-full text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold"
                  style={{ background: 'rgba(0,255,194,0.15)', border: '1px solid rgba(0,255,194,0.35)', color: 'var(--mint-on-surface)' }}
                >
                  {i + 1}
                </span>
                <span className="text-xs text-soft-5 leading-relaxed">{step}</span>
              </div>
            ))}
          </div>

          <Button
            className="w-full gradient-earn text-foreground"
            onClick={onClose}
          >
            知道了
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
