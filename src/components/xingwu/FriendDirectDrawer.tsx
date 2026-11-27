import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  Check,
  CheckCheck,
  ChevronLeft,
  Film,
  ImagePlus,
  Pencil,
  Send,
  Ticket,
  X,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import type { FriendSeed } from '../../data/seedUniverse';
import {
  acceptDirectInvite,
  markFriendRead,
  receiveFriendReply,
  sendDirectMessage,
  setFriendRemark,
  type DirectMessage,
} from '../../data/xingwuStore';
import type { EditorialCardSpec } from '../../lib/editorialCanvas';
import { colorToHsl, useAvatarColor } from '../Circle/avatarColor';
import { EditorialCardView } from './EditorialCardView';
import type { NowPreviewRequest } from './NowCapsuleAndSheet';

export interface GiftableCardOption {
  label: string;
  card: EditorialCardSpec;
  fromDarkroom?: boolean;
}

interface FriendDirectDrawerProps {
  friend: FriendSeed | null;
  remark?: string;
  messages: DirectMessage[];
  acceptedInviteIds: string[];
  isCinema: boolean;
  currentDisplay: EditorialCardSpec;
  giftableCards: GiftableCardOption[];
  onClose: () => void;
  onOpenPreview: (req: NowPreviewRequest) => void;
}

const TRAY_NOTE_CHIPS = [
  '今晚配这帧刚刚好',
  '散场留给你的票根',
  '试试这张背屏',
];

const TEXT_REPLIES = [
  '刚也在翻这卷底片！散场后有空再互相换一帧～',
  '同频上了，今晚看哪部可以随时叫我。',
  '刚看到你的消息，这格画面的光影真的很耐看。',
];

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '刚刚';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (sameDay) return `今天 ${hh}:${mm}`;
  return `${d.getMonth() + 1}月${d.getDate()}日 ${hh}:${mm}`;
}

function DeliveryChip({ status }: { status?: DirectMessage['status'] }) {
  if (status === 'opened') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-[#E0A44A]">
        <CheckCheck className="w-3 h-3" /> 已查看
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-soft-3">
        <CheckCheck className="w-3 h-3" /> 已送达
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-soft-4">
      <Check className="w-3 h-3" /> 已发送
    </span>
  );
}

/**
 * 1-on-1 DM drawer inheriting prior AdPal Circle chromatic diffraction, inline
 * remark editing, visual film-frame bubbles, and delivery chips inside Xingwu's
 * light/dark darkroom palette.
 */
export function FriendDirectDrawer({
  friend,
  remark,
  messages,
  acceptedInviteIds,
  isCinema,
  currentDisplay,
  giftableCards,
  onClose,
  onOpenPreview,
}: FriendDirectDrawerProps) {
  const [editingRemark, setEditingRemark] = useState(false);
  const [remarkDraft, setRemarkDraft] = useState('');
  const [textDraft, setTextDraft] = useState('');
  const [trayOpen, setTrayOpen] = useState(false);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(0);

  const remarkInputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const replyCountRef = useRef(0);

  const friendId = friend?.id ?? '';
  const theme = useAvatarColor(friend?.avatarUrl, '#D4883A');
  const [th, tsRaw, tlRaw] = useMemo(() => colorToHsl(theme), [theme]);
  const ts = Math.min(84, Math.max(42, tsRaw));
  const tl = Math.min(58, Math.max(38, tlRaw));
  const h2 = (th + 26) % 360;
  const h3 = (th + 334) % 360;

  useEffect(() => {
    if (!friendId) return;
    markFriendRead(friendId);
    setEditingRemark(false);
    setTrayOpen(false);
    setSelectedFrameIdx(0);
    setTextDraft('');
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
        replyTimerRef.current = null;
      }
    };
  }, [friendId]);

  useEffect(() => {
    if (editingRemark) remarkInputRef.current?.focus();
  }, [editingRemark]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, friendId]);

  if (!friend) return null;

  const [prefix, suffix] = friend.handle.includes('#')
    ? friend.handle.split('#')
    : [friend.nickname, '2046'];
  const displayName = remark ?? friend.nickname;
  const friendCard = isCinema
    ? friend.cinemaDisplayCard ?? friend.displayCard ?? currentDisplay
    : friend.displayCard ?? currentDisplay;
  const friendMetLine = isCinema
    ? friend.cinemaMetAt ?? friend.metAt
    : friend.metAt;
  const friendLoveLine = isCinema
    ? friend.cinemaSharedLove ?? friend.sharedLove
    : friend.sharedLove;

  // Keep alpha low (0.14-0.22) over bg-background so contrast stays legible in light and dark modes.
  const diffractionBg =
    `radial-gradient(130% 85% at 50% -6%, hsla(${th}, ${ts}%, ${tl}%, 0.20) 0%, transparent 62%), ` +
    `radial-gradient(85% 65% at 6% 4%, hsla(${h2}, ${ts}%, ${tl}%, 0.14) 0%, transparent 56%), ` +
    `radial-gradient(85% 65% at 94% 2%, hsla(${h3}, ${ts}%, ${tl}%, 0.14) 0%, transparent 56%)`;

  const ringStyle = `0 0 0 1.5px hsla(${th}, ${ts}%, ${tl}%, 0.62), 0 0 10px hsla(${th}, ${ts}%, ${tl}%, 0.28)`;

  const safeIdx = Math.min(selectedFrameIdx, Math.max(0, giftableCards.length - 1));
  const pickedOption = giftableCards[safeIdx];

  const scheduleFriendReply = (targetFriendId: string, replyText: string) => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      receiveFriendReply(targetFriendId, replyText);
      replyTimerRef.current = null;
    }, 950);
  };

  const handleSaveRemark = () => {
    setFriendRemark(friend.id, remarkDraft);
    setEditingRemark(false);
    toast.success(remarkDraft.trim() ? '已更新好友备注' : '已清除好友备注');
  };

  const handleSendText = () => {
    const trimmed = textDraft.trim();
    if (!trimmed) return;
    const sent = sendDirectMessage(friend.id, { kind: 'text', text: trimmed });
    if (!sent) return;
    setTextDraft('');
    const reply = TEXT_REPLIES[replyCountRef.current % TEXT_REPLIES.length];
    replyCountRef.current += 1;
    scheduleFriendReply(friend.id, reply);
  };

  const handleSendFrame = () => {
    if (!pickedOption) return;
    const sent = sendDirectMessage(friend.id, {
      kind: 'frame',
      card: pickedOption.card,
      text: textDraft.trim() || undefined,
    });
    if (!sent) return;
    setTextDraft('');
    setTrayOpen(false);
    toast.success(`已向 ${displayName} 递出一帧`);
    scheduleFriendReply(
      friend.id,
      '收到这一帧了！刚试看了一下，背屏纸墨感好舒服，谢啦～',
    );
  };

  const handleSendInvite = () => {
    if (!pickedOption) return;
    const inviteTime = '今晚 22:00';
    const sent = sendDirectMessage(friend.id, {
      kind: 'invite',
      card: pickedOption.card,
      inviteTime,
      text: textDraft.trim() || `今晚 ${inviteTime.replace('今晚 ', '')} 一起把这帧留在背屏里`,
    });
    if (!sent) return;
    setTextDraft('');
    setTrayOpen(false);
    toast.success(`已向 ${displayName} 发出同屏邀约`);
    scheduleFriendReply(
      friend.id,
      '好呀，今晚 22:00 我准时换上这帧一起显影！',
    );
  };

  const handleQuickWave = () => {
    const waveText = '嗨，散场同频打个招呼～';
    const sent = sendDirectMessage(friend.id, { kind: 'text', text: waveText });
    if (!sent) return;
    const reply = TEXT_REPLIES[replyCountRef.current % TEXT_REPLIES.length];
    replyCountRef.current += 1;
    scheduleFriendReply(friend.id, reply);
  };

  const node = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[900] flex items-end justify-center bg-black/60 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-[448px] h-[92%] bg-background u-modal-sheet shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200"
      >
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: diffractionBg, zIndex: 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Opening chromatic halo bloom adapted from prior AdPal Circle */}
        <motion.div
          key={`halo-${friend.id}`}
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            top: 32,
            left: 62,
            width: 128,
            height: 128,
            marginLeft: -64,
            marginTop: -64,
            background: `radial-gradient(circle, hsla(${th}, ${ts}%, ${tl}%, 0.36) 0%, hsla(${th}, ${ts}%, ${tl}%, 0.14) 44%, transparent 72%)`,
            filter: 'blur(20px)',
            zIndex: 1,
          }}
          initial={{ scale: 0.35, opacity: 0 }}
          animate={{ scale: 8, opacity: [0, 0.72, 0] }}
          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], times: [0, 0.3, 1] }}
        />

        {/* Sticky DM Header */}
        <div
          className="relative z-20 shrink-0 backdrop-blur-md bg-background/80 border-b px-3.5 py-3"
          style={{ borderColor: `hsla(${th}, ${ts}%, 55%, 0.24)` }}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="返回同频列表"
              className="w-8 h-8 u-icon-btn text-foreground shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              className="w-10 h-10 rounded-full overflow-hidden shrink-0"
              style={{ boxShadow: ringStyle }}
            >
              <img
                src={friend.avatarUrl}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              {editingRemark ? (
                <div className="flex items-center gap-1">
                  <input
                    ref={remarkInputRef}
                    value={remarkDraft}
                    onChange={(e) => setRemarkDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveRemark();
                      if (e.key === 'Escape') setEditingRemark(false);
                    }}
                    placeholder="添加好友备注"
                    maxLength={20}
                    className="flex-1 min-w-0 h-7 px-2 rounded-md bg-glass-1 border border-[#E0A44A]/60 text-xs text-foreground placeholder:text-soft-4 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveRemark}
                    className="h-7 px-2 rounded-md bg-[#E0A44A] text-[#111] text-[11px] font-semibold shrink-0"
                  >
                    保存
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingRemark(false)}
                    aria-label="取消修改备注"
                    className="w-7 h-7 flex items-center justify-center text-soft-3 hover:text-foreground shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1">
                    <h3 className="font-editorial text-sm font-semibold text-foreground truncate">
                      {displayName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setRemarkDraft(remark ?? '');
                        setEditingRemark(true);
                      }}
                      aria-label={remark ? '修改备注' : '添加备注'}
                      className="w-5 h-5 flex items-center justify-center rounded text-soft-3 hover:text-foreground shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="font-mono text-[10px] text-soft-3 tabular-nums truncate">
                    {prefix}#{suffix}
                  </p>
                </>
              )}
            </div>

            {/* Live friend back-screen quick pill */}
            <button
              type="button"
              onClick={() =>
                onOpenPreview({
                  card: friendCard,
                  actionLabel: '长按显影同款画面',
                })
              }
              className="shrink-0 flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 u-surface bg-glass-1 border border-border/70 hover:border-[#E0A44A]/60 transition-colors"
            >
              <div className="w-6 aspect-[5/7] u-media-frame overflow-hidden shrink-0">
                <EditorialCardView spec={friendCard} className="w-full h-full" />
              </div>
              <div className="text-left">
                <p className="font-mono text-[8.5px] uppercase tracking-wider text-soft-3 leading-none">
                  TA 的背屏
                </p>
                <p className="text-[10.5px] font-medium text-foreground leading-tight mt-0.5">
                  试看同款
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Scrollable DM Timeline */}
        <motion.div
          ref={scrollRef}
          className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 space-y-3.5 no-scrollbar"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
        >
          {/* Encounter meta chip */}
          <div className="flex justify-center">
            <span className="px-3 py-1 rounded-full bg-glass-1 border border-border/50 text-[10.5px] text-soft-3">
              {friendMetLine} · {friendLoveLine}
            </span>
          </div>

          {messages.length === 0 ? (
            <div className="flex flex-col items-center text-center pt-10 pb-6 px-6">
              <div
                className="w-24 h-24 rounded-full overflow-hidden mb-4"
                style={{
                  boxShadow: `0 0 0 2px hsla(${th}, ${ts}%, ${tl}%, 0.65), 0 0 24px hsla(${th}, ${ts}%, ${tl}%, 0.32)`,
                }}
              >
                <img
                  src={friend.avatarUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              </div>
              <h4 className="font-editorial text-lg font-semibold text-foreground">
                你好，我是 {displayName}
              </h4>
              <p className="mt-0.5 font-mono text-[11px] text-soft-3 tabular-nums">
                {prefix}#{suffix}
              </p>
              <p className="mt-4 text-xs text-soft-2 leading-relaxed max-w-[240px]">
                还没互递过胶片，打个招呼或从暗房挑一帧递给 Ta 吧
              </p>
              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setTrayOpen(true)}
                  className="px-4 py-2.5 u-btn-primary bg-foreground text-background text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Film className="w-3.5 h-3.5 text-[#E0A44A]" />
                  <span>从暗房挑一帧递给 Ta</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickWave}
                  className="px-3.5 py-2.5 u-btn-ghost bg-glass-1 text-foreground text-xs font-medium"
                >
                  先打个招呼
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const incoming = msg.sender === 'friend';
              return (
                <div
                  key={msg.id}
                  className={`flex ${incoming ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`flex flex-col gap-1 ${
                      msg.kind === 'text' ? 'max-w-[78%]' : 'max-w-[66%]'
                    }`}
                  >
                    {msg.kind === 'frame' && msg.card && (
                      <div
                        className={`rounded-2xl overflow-hidden border ${
                          incoming
                            ? 'bg-amber-500/10 border-[#E0A44A]/40 shadow-md'
                            : 'bg-glass-1 border-border/80 shadow-sm'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onOpenPreview({
                              card: msg.card!,
                              actionLabel: '长按显影这一帧',
                            })
                          }
                          className="relative block w-full aspect-[4/5] bg-black/20 active:scale-[0.99] transition-transform"
                        >
                          <EditorialCardView
                            spec={msg.card}
                            className="w-full h-full"
                          />
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-[9.5px] font-medium text-[#F5F5F3]">
                            轻点试看背屏
                          </span>
                        </button>
                        {msg.text && (
                          <div className="px-3 py-2 text-xs text-foreground leading-snug italic">
                            「{msg.text}」
                          </div>
                        )}
                      </div>
                    )}

                    {msg.kind === 'invite' && (() => {
                      const accepted = acceptedInviteIds.includes(msg.id);
                      return (
                        <div className="u-surface bg-glass-1 border border-dashed border-[#E0A44A]/55 p-3 space-y-2.5 shadow-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 font-mono text-[9.5px] text-signal-red uppercase tracking-wider">
                              <Ticket className="w-3 h-3" /> 同屏邀约
                            </span>
                            <span className="font-mono text-[10px] text-[#E0A44A]">
                              {msg.inviteTime || '今晚 22:00'}
                            </span>
                          </div>

                          {msg.card && (
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 aspect-[5/7] u-media-frame overflow-hidden shrink-0">
                                <EditorialCardView
                                  spec={msg.card}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-editorial text-xs font-semibold text-foreground truncate">
                                  {msg.card.headline}
                                </p>
                                {msg.text && (
                                  <p className="text-[11px] text-soft-2 line-clamp-2 mt-0.5 leading-snug">
                                    {msg.text}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {msg.card && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenPreview({
                                  card: msg.card!,
                                  actionLabel: accepted
                                    ? '长按再次显影这一帧'
                                    : '长按显影 · 赴约今晚同屏',
                                  onCommit: () => {
                                    if (!accepted) {
                                      acceptDirectInvite(msg.id, friend.id);
                                      toast.success(`已赴约「${displayName}」的今晚同屏`);
                                    }
                                    return true;
                                  },
                                })
                              }
                              className={`w-full py-2 text-[11px] font-medium ${
                                accepted
                                  ? 'u-btn-ghost bg-[#E0A44A]/15 border border-[#E0A44A]/50 text-foreground'
                                  : 'u-btn-primary bg-foreground text-background'
                              }`}
                            >
                              {accepted
                                ? '✓ 已赴约 · 停驻背屏'
                                : '显影预览 · 赴约今晚同屏'}
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {msg.kind === 'text' && (
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                          incoming
                            ? 'bg-glass-1 border text-foreground rounded-tl-sm'
                            : 'bg-foreground text-background rounded-tr-sm'
                        }`}
                        style={
                          incoming
                            ? { borderColor: `hsla(${th}, ${ts}%, 55%, 0.25)` }
                            : undefined
                        }
                      >
                        {msg.text}
                      </div>
                    )}

                    <div
                      className={`flex items-center gap-2 text-[10px] text-soft-3 ${
                        incoming ? '' : 'justify-end'
                      }`}
                    >
                      <span>{formatMessageTime(msg.sentAt)}</span>
                      {!incoming && <DeliveryChip status={msg.status} />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </motion.div>

        {/* Inline Darkroom Filmstrip Tray (collapsible) */}
        {trayOpen && giftableCards.length > 0 && (
          <div className="relative z-20 shrink-0 border-t border-border bg-card/95 backdrop-blur-md px-3.5 pt-3 pb-2.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-wider uppercase text-signal-red">
                从暗房挑一帧递给 {displayName}
              </span>
              <button
                type="button"
                onClick={() => setTrayOpen(false)}
                aria-label="收起暗房胶片"
                className="text-soft-3 hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {giftableCards.map((opt, idx) => {
                const selected = safeIdx === idx;
                return (
                  <button
                    key={`${opt.card.id}-${idx}`}
                    type="button"
                    onClick={() => setSelectedFrameIdx(idx)}
                    className={`relative shrink-0 w-16 aspect-[5/7] u-media-frame overflow-hidden transition-all ${
                      selected
                        ? 'ring-2 ring-[#E0A44A] scale-[1.03]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <EditorialCardView spec={opt.card} className="w-full h-full" />
                    {opt.fromDarkroom && (
                      <span className="absolute top-1 left-1 px-1 py-0.5 bg-signal-red text-white font-mono text-[7px] leading-none">
                        星灵
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {pickedOption && (
              <p className="text-[11px] text-soft-2 truncate">
                已选：<span className="text-foreground font-medium">{pickedOption.card.headline}</span>
              </p>
            )}

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {TRAY_NOTE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTextDraft(chip)}
                  className={`shrink-0 px-2.5 py-1 u-badge text-[10.5px] transition-colors ${
                    textDraft === chip
                      ? 'bg-foreground text-background font-medium'
                      : 'bg-glass-1 text-soft-2 hover:text-foreground'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSendFrame}
                className="py-2 u-btn-primary bg-foreground text-background text-[11px] font-medium inline-flex items-center justify-center gap-1"
              >
                <Send className="w-3 h-3 text-[#E0A44A]" />
                <span>递出这帧</span>
              </button>
              <button
                type="button"
                onClick={handleSendInvite}
                className="py-2 u-btn-ghost bg-glass-1 text-foreground text-[11px] font-medium inline-flex items-center justify-center gap-1"
              >
                <Ticket className="w-3 h-3 text-signal-red" />
                <span>约今晚 22:00 同屏</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom Composer */}
        <div className="relative z-20 shrink-0 border-t border-border bg-background/90 backdrop-blur-md px-3.5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTrayOpen((v) => !v)}
              aria-label="打开暗房选帧"
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                trayOpen
                  ? 'bg-[#E0A44A] text-[#111] border-[#E0A44A]'
                  : 'bg-glass-1 border-border text-foreground hover:border-foreground/40'
              }`}
            >
              <ImagePlus className="w-4 h-4" />
            </button>

            <input
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  handleSendText();
                }
              }}
              placeholder={`给 ${displayName} 发私信，或点左侧递一帧…`}
              className="flex-1 min-w-0 h-10 px-3.5 u-input text-xs focus:outline-none focus:border-foreground"
            />

            <button
              type="button"
              disabled={!textDraft.trim()}
              onClick={handleSendText}
              aria-label="发送私信"
              className="w-10 h-10 u-btn-primary bg-foreground text-background flex items-center justify-center shrink-0 disabled:opacity-40"
            >
              <Send className="w-4 h-4 text-[#E0A44A]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const host =
    typeof document !== 'undefined'
      ? document.getElementById('xingwu-overlay-root')
      : null;
  return host ? createPortal(node, host) : node;
}
