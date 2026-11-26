import { useState } from 'react';
import { X, ImagePlus, Send } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import {
  randomGalleryImage,
  type Gift,
} from '../../data/circleData';
import { CIRCLE_ACCENT } from './constants';
import { useMyHandle } from './meHandleStore';
import { useRemark } from './remarksStore';
import { addGift } from './giftsStore';
import { toast } from 'sonner@2.0.3';

interface TipComposerProps {
  friendHandle: string;
  onClose: () => void;
  onSent: () => void;
}

export function TipComposer({ friendHandle, onClose, onSent }: TipComposerProps) {
  const remark = useRemark(friendHandle);
  const displayName = remark ?? friendHandle.split('#')[0];
  const myHandle = useMyHandle();
  const [note, setNote] = useState('');
  const [pickedImage, setPickedImage] = useState<string | null>(null);

  const canSend = !!pickedImage;

  const handleSend = () => {
    if (!canSend || !pickedImage) return;
    const gift: Gift = {
      id: 'g-' + Date.now(),
      fromHandle: myHandle,
      toHandle: friendHandle,
      previewUrl: pickedImage,
      note: note.trim() || undefined,
      sentAt: new Date().toISOString(),
    };
    addGift(gift);
    toast.success(`已发送图片给 ${displayName}`, {
      description: '已进入对方的待投队列。',
    });
    onSent();
  };

  const heading = remark
    ? `发图给 ${remark}（${friendHandle}）`
    : `发图给 ${friendHandle}`;

  return (
    <div className="pb-6 min-h-screen">
      <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={onClose} className="text-foreground" aria-label="关闭">
            <X className="w-5 h-5" />
          </button>
          <div className="text-sm font-semibold tracking-tight text-foreground truncate">
            {heading}
          </div>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-5">
        <div>
          <div className="text-[10px] tracking-[0.16em] text-soft-3 mb-2">选择海报图片</div>
          <button
            onClick={() => {
              const shuffling = !!pickedImage;
              setPickedImage((prev) => randomGalleryImage(prev ?? undefined));
              toast.info(shuffling ? '已为你换一张示例图片' : '已选择示例图片');
            }}
            className={`relative w-full max-w-[210px] mx-auto aspect-[2/3] rounded-2xl overflow-hidden border-2 transition flex flex-col items-center justify-center gap-2 ${
              pickedImage
                ? 'border-amber-400/60'
                : 'border-dashed border-white/15 bg-glass-1 text-soft-3 hover:border-amber-400/40 hover:text-amber-300'
            }`}
          >
            {pickedImage ? (
              <>
                <ImageWithFallback
                  src={pickedImage}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-t from-black/75 to-transparent">
                  <ImagePlus className="w-3.5 h-3.5 text-white/90" />
                  <span className="text-[11px] font-medium text-white/90">点击换一张</span>
                </div>
              </>
            ) : (
              <>
                <ImagePlus className="w-6 h-6" />
                <span className="text-sm font-medium">从图库挑选</span>
                <span className="text-[11px]">支持手机壳 11:16 竖版画幅</span>
              </>
            )}
          </button>
        </div>

        <div>
          <div className="text-[10px] tracking-[0.16em] text-soft-3 mb-2">
            留言（选填）
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="送你换个新手机壳画面 :)"
            maxLength={100}
            className="w-full h-12 px-4 rounded-xl bg-glass-1 border border-white/10 text-sm text-foreground placeholder:text-soft-4 focus:outline-none focus:border-amber-400/50"
          />
        </div>

        <button
          disabled={!canSend}
          onClick={handleSend}
          className="w-full h-14 rounded-2xl text-base font-bold text-[#1A1A1A] transition active:scale-[0.98] disabled:opacity-40 flex items-center justify-center gap-2"
          style={{
            background: CIRCLE_ACCENT,
            boxShadow: canSend ? `0 10px 30px ${CIRCLE_ACCENT}55` : 'none',
          }}
        >
          <Send className="w-4 h-4" />
          发送图片 →
        </button>

        <p className="text-center text-[11px] text-soft-3 leading-relaxed">
          仅发送图片与留言，不涉及任何积分或资金转账。<br />
          好友可自由选择投屏展示或忽略。
        </p>
      </div>
    </div>
  );
}
