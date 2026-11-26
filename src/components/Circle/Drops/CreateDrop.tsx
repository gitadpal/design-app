import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Dices, Wand2, Sparkles, RefreshCw, Check, ShieldCheck } from 'lucide-react';
import { ImageWithFallback } from '../../figma/ImageWithFallback';
import { DROP_SERIES, getSeries, rollDrop, type Drop, type DropMode } from '../../../data/dropsData';
import { addDrop, usePlan, TRIES_BY_PLAN, CREATION_PRICE_POINTS } from './dropsStore';
import { FinishOverlay, RarityBadge } from './FinishOverlay';
import { RARITY_META } from './rarity';
import { EINK_ASPECT_RATIO, CIRCLE_TILE_ASPECT, DROPS_PRISM, DROPS_MINT, DROPS_PRISM_SOFT } from '../constants';
import { usePoints, spendPoints } from '../../../data/pointsStore';
import { useAuth } from '../../../auth';
import { toast } from 'sonner@2.0.3';

interface CreateDropProps {
  onBack: () => void;
  onCreated: (dropId: string) => void;
}

type Step = 'mode' | 'config' | 'pay' | 'roll';

export function CreateDrop({ onBack, onCreated }: CreateDropProps) {
  const { authenticated, login } = useAuth();
  const plan = usePlan();
  const [extraTriesBought, setExtraTriesBought] = useState(false);
  const maxTries = TRIES_BY_PLAN[plan] + (extraTriesBought ? 2 : 0);

  const [step, setStep] = useState<Step>('mode');
  const [mode, setMode] = useState<DropMode>('seeded');
  const [seriesId, setSeriesId] = useState<string>(DROP_SERIES[0].id);
  const [seed, setSeed] = useState('');
  const [paid, setPaid] = useState(false);

  const [candidates, setCandidates] = useState<Drop[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rolling, setRolling] = useState(false);
  const rollTimer = useRef<number | null>(null);

  useEffect(() => () => { if (rollTimer.current) window.clearTimeout(rollTimer.current); }, []);

  const doRoll = () => {
    if (rolling || candidates.length >= maxTries) return;
    setRolling(true);
    rollTimer.current = window.setTimeout(() => {
      const c = rollDrop({ seriesId, mode, source: 'created', seed: seed.trim() || undefined, sealed: false });
      setCandidates((prev) => {
        const next = [...prev, c];
        setSelectedIdx(next.length - 1);
        return next;
      });
      setRolling(false);
    }, 800);
  };

  useEffect(() => {
    if (step === 'roll' && candidates.length === 0 && !rolling) doRoll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const proceedFromConfig = () => {
    if (plan === 'payg' && !paid) setStep('pay');
    else setStep('roll');
  };

  const keep = () => {
    const chosen = candidates[selectedIdx];
    if (!chosen) return;
    addDrop(chosen);
    const m = RARITY_META[chosen.rarity];
    toast.success(`已收录「${chosen.name}」`, { description: `${m.label}工艺 · ${getSeries(chosen.seriesId).title}` });
    onCreated(chosen.id);
  };

  return (
    <div className="pb-10 min-h-screen">
      <div className="sticky top-0 z-30 backdrop-blur-md bg-scrim border-b border-glass">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => {
              if (step === 'mode') {
                onBack();
              } else if (step === 'roll') {
                onBack();
              } else if (step === 'pay') {
                setStep('config');
              } else {
                setStep('mode');
              }
            }}
            className="text-foreground"
            aria-label="返回"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: DROPS_PRISM }}>
              <Sparkles className="w-3.5 h-3.5 text-[#08110f]" />
            </div>
            <div className="text-base font-semibold tracking-tight text-foreground">制作藏品</div>
          </div>
        </div>
      </div>

      {step === 'mode' && (
        <div className="px-5 pt-5">
          <p className="text-sm text-soft-2 mb-4">两种创作方式，多次抽选保留最喜欢的一张。</p>
          <div className="grid gap-3">
            <ModeCard
              Icon={Dices}
              title="随机灵感"
              desc="选择系列风格，输入灵感词，生成专属墨水屏形象并随机赋予工艺。"
              onClick={() => { setMode('seeded'); setStep('config'); }}
            />
            <ModeCard
              Icon={Wand2}
              title="自由创作"
              desc="输入创意描述并反复调优，由你主导每一张专属藏品。"
              onClick={() => { setMode('artist'); setStep('config'); }}
            />
          </div>
          <div className="mt-5 rounded-xl border border-white/10 bg-glass-1 px-3 py-2.5 flex items-center gap-2">
            <Sparkles className="w-4 h-4 flex-shrink-0" style={{ color: DROPS_MINT }} />
            <div className="text-[11px] text-soft-2">
              {plan === 'premium' ? '尊享特权' : '星点单次创作'} · 每次可抽选 <b className="text-foreground">{maxTries} 张</b>，挑选 1 张收录
            </div>
          </div>
        </div>
      )}

      {step === 'config' && (
        <div className="px-5 pt-5">
          <div className="section-header mb-2">{mode === 'artist' ? '基础画风' : '选择系列'}</div>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {DROP_SERIES.map((s) => {
              const isSel = seriesId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSeriesId(s.id)}
                  className="relative rounded-2xl overflow-hidden text-left transition active:scale-[0.98]"
                  style={{ border: `1.5px solid ${isSel ? DROPS_MINT : 'rgba(255,255,255,0.1)'}` }}
                >
                  <div className={`relative ${CIRCLE_TILE_ASPECT} w-full`}>
                    <ImageWithFallback src={s.pool[0]} alt={s.title} className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.85) 100%)' }} />
                    {isSel && (
                      <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: DROPS_MINT }}>
                        <Check className="w-3 h-3 text-[#08110f]" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-2">
                      <div className="text-[13px] font-bold text-white leading-tight">{s.title}</div>
                      <div className="text-[9px] text-white/70 leading-tight line-clamp-2 mt-0.5">{s.tagline}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="section-header mb-2">{mode === 'artist' ? '创作描述词' : '灵感关键词（选填）'}</div>
          {mode === 'artist' ? (
            <textarea
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="例如：一只披着红灯笼斗篷、眼睛亮晶晶的小狐狸…"
              rows={3}
              className="w-full rounded-xl bg-glass-1 border border-white/12 px-3 py-2.5 text-sm text-foreground placeholder:text-soft-4 outline-none focus:border-white/25 resize-none"
            />
          ) : (
            <input
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder="输入一个词、心情或名字…"
              className="w-full rounded-xl bg-glass-1 border border-white/12 px-3 py-2.5 text-sm text-foreground placeholder:text-soft-4 outline-none focus:border-white/25"
            />
          )}

          <button
            onClick={proceedFromConfig}
            disabled={mode === 'artist' && seed.trim().length === 0}
            className="mt-5 w-full py-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-[#08110f] transition active:scale-[0.98] disabled:opacity-40"
            style={{ background: DROPS_PRISM, boxShadow: '0 8px 24px rgba(0,255,194,0.25)' }}
          >
            {plan === 'payg' && !paid ? `继续 · 需 ${CREATION_PRICE_POINTS} 星点` : '开始生成'}
          </button>
        </div>
      )}

      {step === 'pay' && (
        <PayStep
          seriesTitle={getSeries(seriesId).title}
          onPaid={() => { setPaid(true); setStep('roll'); }}
        />
      )}

      {step === 'roll' && (
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: maxTries }).map((_, i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{ background: i < candidates.length ? DROPS_MINT : 'rgba(255,255,255,0.18)' }}
                />
              ))}
              <span className="ml-1.5 text-[11px] text-soft-3 tabular-nums">
                {Math.min(candidates.length, maxTries)} / {maxTries} 次抽选
              </span>
            </div>
            {mode === 'artist' ? <Wand2 className="w-4 h-4 text-soft-3" /> : <Dices className="w-4 h-4 text-soft-3" />}
          </div>

          <div className="relative mx-auto rounded-2xl overflow-hidden" style={{ maxWidth: 280, aspectRatio: String(EINK_ASPECT_RATIO), background: '#0A0A0A', boxShadow: '0 16px 46px rgba(0,0,0,0.5)' }}>
            <AnimatePresence mode="wait">
              {rolling ? (
                <motion.div key="rolling" className="absolute inset-0 flex flex-col items-center justify-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: DROPS_PRISM_SOFT }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Sparkles className="w-8 h-8" style={{ color: DROPS_MINT }} />
                  </motion.div>
                  <div className="text-xs text-soft-2">正在绘制专属藏品…</div>
                </motion.div>
              ) : candidates[selectedIdx] ? (
                <motion.div key={candidates[selectedIdx].id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <ImageWithFallback src={candidates[selectedIdx].imageUrl} alt={candidates[selectedIdx].name} className="absolute inset-0 w-full h-full object-cover" />
                  <FinishOverlay rarity={candidates[selectedIdx].rarity} animated />
                  <div className="absolute top-3 right-3"><RarityBadge rarity={candidates[selectedIdx].rarity} serial={candidates[selectedIdx].serial} size="md" /></div>
                  <div className="absolute inset-x-0 bottom-0 p-3" style={{ background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.8))' }}>
                    <div className="text-base font-bold text-white">{candidates[selectedIdx].name}</div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {candidates.length > 0 && (
            <div className="flex items-center justify-center gap-2 mt-3">
              {candidates.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedIdx(i)}
                  className={`relative ${CIRCLE_TILE_ASPECT} w-11 rounded-lg overflow-hidden transition active:scale-95`}
                  style={{ border: `2px solid ${i === selectedIdx ? DROPS_MINT : 'transparent'}`, opacity: i === selectedIdx ? 1 : 0.6 }}
                >
                  <ImageWithFallback src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />
                  <FinishOverlay rarity={c.rarity} animated={false} />
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 grid gap-3">
            {candidates.length < maxTries ? (
              <button
                onClick={doRoll}
                disabled={rolling}
                className="w-full h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-foreground border border-white/15 bg-glass-1 transition active:scale-[0.98] disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${rolling ? 'animate-spin' : ''}`} />
                换一张 · 剩余 {maxTries - candidates.length} 次
              </button>
            ) : (
              !extraTriesBought && (
                <button
                  onClick={() => {
                    if (!authenticated) {
                      toast.info('请先登录账号后再追加创作次数');
                      login();
                      return;
                    }
                    if (spendPoints(100, '制作藏品 · 加抽特权', '追加 2 次抽选机会')) {
                      setExtraTriesBought(true);
                      toast.success('已解锁额外 2 次抽选机会', { description: `本次共可抽选 ${maxTries + 2} 次` });
                    } else {
                      toast.error('星点不足', { description: '需要 100 星点即可追加次数' });
                    }
                  }}
                  className="w-full h-11 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition active:scale-[0.98]"
                  style={{ background: DROPS_PRISM_SOFT, color: DROPS_MINT, border: '1px solid rgba(0,255,194,0.3)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {authenticated ? '次数已用完 · 花费 100 星点追加 2 次抽选' : '登录后花费 100 星点追加 2 次抽选'}
                </button>
              )
            )}
            <button
              onClick={keep}
              disabled={rolling || !candidates[selectedIdx]}
              className="w-full h-14 rounded-2xl flex items-center justify-center gap-2 text-base font-bold text-[#08110f] transition active:scale-[0.98] disabled:opacity-40"
              style={{ background: DROPS_PRISM, boxShadow: '0 10px 30px rgba(0,255,194,0.3)' }}
            >
              <Check className="w-5 h-5" />
              收录「{candidates[selectedIdx]?.name ?? '当前藏品'}」
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ModeCard({ Icon, title, desc, onClick }: { Icon: typeof Dices; title: string; desc: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-start gap-3 rounded-2xl border border-white/12 bg-glass-1 p-4 text-left transition active:scale-[0.99] hover:border-white/25">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: DROPS_PRISM_SOFT }}>
        <Icon className="w-5 h-5" style={{ color: DROPS_MINT }} />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold text-foreground">{title}</div>
        <div className="text-[12px] text-soft-3 mt-0.5 leading-snug">{desc}</div>
      </div>
    </button>
  );
}

function PayStep({ seriesTitle, onPaid }: { seriesTitle: string; onPaid: () => void }) {
  const { authenticated, login } = useAuth();
  const { balance } = usePoints();
  const enough = balance >= CREATION_PRICE_POINTS;

  const confirmSpend = () => {
    if (!authenticated) {
      toast.info('请先登录账号后再使用星点制作藏品');
      login();
      return;
    }
    if (!spendPoints(CREATION_PRICE_POINTS, '制作藏品', seriesTitle)) {
      toast.error('星点不足', { description: '可前往「赚取」页参与活动获取星点' });
      return;
    }
    toast.success(`已使用 ${CREATION_PRICE_POINTS} 星点`, { description: '正在进入创作台' });
    onPaid();
  };

  return (
    <div className="px-5 pt-5">
      <div className="rounded-2xl border border-white/10 bg-glass-1 p-4">
        <div className="text-[10px] tracking-[0.16em] text-soft-3 mb-1">星点创作消耗</div>
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-3xl font-bold text-foreground tabular-nums">{CREATION_PRICE_POINTS}</span>
          <span className="text-sm text-soft-2">星点</span>
          <span className="text-sm text-soft-3">· 含 {TRIES_BY_PLAN.payg} 次抽选</span>
        </div>
        <div className="text-xs text-soft-3 mb-4">
          {authenticated ? (
            <>当前可用：<span className="text-foreground font-semibold tabular-nums">{balance.toLocaleString('zh-CN')} 星点</span></>
          ) : (
            '登录后可查看可用星点并开始创作'
          )}
        </div>

        <button
          onClick={confirmSpend}
          disabled={authenticated && !enough}
          className="w-full h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-[#08110f] transition active:scale-[0.98] disabled:opacity-45"
          style={{ background: DROPS_PRISM, boxShadow: '0 8px 22px rgba(0,255,194,0.28)' }}
        >
          <Sparkles className="w-4 h-4" />
          {!authenticated
            ? '登录后使用星点创作'
            : enough
            ? `使用 ${CREATION_PRICE_POINTS} 星点开始创作`
            : '星点不足，请先在赚取页获取'}
        </button>

        <div className="flex items-center gap-1.5 mt-3 text-[11px] text-soft-3">
          <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" style={{ color: DROPS_MINT }} />
          稀有度概率公开透明，选定后再正式收录至藏品库。
        </div>
      </div>
    </div>
  );
}
