import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { motion } from 'motion/react';
import {
  Sparkles,
  ChevronRight,
  LogOut,
  LogIn,
  Check,
  CalendarCheck,
  Users,
  Box,
  Wand2,
  Coins,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../auth';
import { PullToRefresh } from './PullToRefresh';
import { usePoints, claimDailyCheckIn } from '../data/pointsStore';

export type AssetsView = 'main' | 'all-assets' | 'all-activity';

interface AssetsProps {
  view: AssetsView;
  setView: (view: AssetsView) => void;
  onGoToDrops?: () => void;
  onGoToExploreSubs?: () => void;
}

export function Assets({ view, setView, onGoToDrops, onGoToExploreSubs }: AssetsProps) {
  const { authenticated, user, login, logout } = useAuth();
  const points = usePoints();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleRefresh = async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    toast.success('奖励数据已刷新');
  };

  const handleCheckIn = () => {
    if (!authenticated) {
      toast.info('请先登录账号后再签到领星点');
      login();
      return;
    }
    const reward = claimDailyCheckIn();
    if (reward != null) {
      toast.success(`签到成功！获得 +${reward} 星点`, {
        description: `已连续签到 ${points.streakDays + 1} 天`,
      });
    }
  };

  // 全部星点明细视图
  if (view === 'all-activity') {
    return (
      <motion.div
        className="min-h-screen"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
      >
        <div className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setView('main')}
              className="flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: '#BC13FE' }}
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
              <span>返回</span>
            </button>
            <h2 className="text-base font-semibold tracking-tight text-foreground">星点明细</h2>
            <div className="w-12" />
          </div>
        </div>

        <div className="px-4 py-4">
          {!authenticated ? (
            <Card className="bg-card border-soft-3">
              <CardContent className="p-6 text-center space-y-3">
                <p className="text-sm text-soft-3">登录后即可查看并同步你的完整星点收支记录。</p>
                <button
                  onClick={() => login()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0A0A0A]"
                  style={{ background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)' }}
                >
                  <LogIn className="w-4 h-4" />
                  立即登录
                </button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {points.activities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                >
                  <Card className="bg-card border-soft-3">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                            style={
                              activity.type === 'earn'
                                ? { background: 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)', color: '#0A0A0A' }
                                : { background: 'transparent', border: '1px solid rgba(255,255,255,0.18)', color: 'var(--foreground)' }
                            }
                          >
                            {activity.type === 'earn' ? (
                              <Coins className="w-5 h-5" strokeWidth={1.75} />
                            ) : (
                              <ArrowUpRight className="w-5 h-5" strokeWidth={1.75} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm mb-0.5 text-foreground truncate">{activity.title}</div>
                            <div className="text-xs text-soft-3">{activity.subtitle}</div>
                            <div className="text-xs text-soft-4 mt-0.5">{activity.timestamp}</div>
                          </div>
                        </div>
                        <div
                          className={`text-right flex-shrink-0 ml-3 ${
                            activity.type === 'earn' ? 'text-[#00FFC2]' : 'text-foreground'
                          }`}
                        >
                          <div className="font-semibold tabular-nums">
                            {activity.type === 'earn' ? `+${activity.amount}` : `-${activity.amount}`}
                          </div>
                          <div className="text-xs text-soft-3">星点</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  const recentActivities = points.activities.slice(0, 4);
  const streakDays = points.streakDays;
  const cycleDone = streakDays === 0
    ? 0
    : streakDays % 7 === 0
    ? (points.checkedInToday ? 7 : 0)
    : streakDays % 7;

  const playWays = [
    {
      title: '订阅明星与创作者',
      desc: '用星点解锁每日独家海报与私域更新',
      badge: '300 星点起',
      Icon: Users,
      accent: '#f59e0b',
      onClick: () => onGoToExploreSubs?.(),
    },
    {
      title: '制作专属藏品小卡',
      desc: '随机灵感或自由创作你的专属墨水屏形象',
      badge: '200 星点 / 次',
      Icon: Wand2,
      accent: '#00FFC2',
      onClick: () => onGoToDrops?.(),
    },
    {
      title: '开启工作室限定盲盒',
      desc: '投屏到手机壳显影揭晓，稀有款概率公示',
      badge: '300 星点起',
      Icon: Box,
      accent: '#BC13FE',
      onClick: () => onGoToDrops?.(),
    },
  ];

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="pb-6 text-foreground min-h-screen"
        >
          {/* 星点总览头部 */}
          <div className="px-4 pt-5 pb-4 mb-2">
            <div className="flex items-center justify-between mb-1.5">
              <div className="section-header text-soft-3">可用星点</div>
              {authenticated ? (
                <button
                  onClick={() => setShowLogoutConfirm(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-soft-3 hover:text-foreground px-2 py-1 rounded-full hover:bg-soft-3 transition-colors"
                  aria-label="退出登录"
                >
                  <span>{user?.displayName}</span>
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              ) : (
                <button
                  onClick={() => login()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A0A0A] px-3 py-1 rounded-full"
                  style={{ background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)' }}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>立即登录</span>
                </button>
              )}
            </div>

            {authenticated ? (
              <>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">
                    {points.balance.toLocaleString('zh-CN')}
                  </span>
                  <span className="text-sm font-medium text-soft-2">星点</span>
                </div>

                <div className="flex items-center gap-3 text-xs text-soft-3 mb-5">
                  <span className="inline-flex items-center gap-1 text-[#00FFC2]">
                    <TrendingUp className="w-3.5 h-3.5" />
                    今日 +{points.todayEarned}
                  </span>
                  <span>·</span>
                  <span>累计获得 {points.totalEarned.toLocaleString('zh-CN')} 星点</span>
                </div>
              </>
            ) : (
              <div className="mb-5">
                <div className="flex items-baseline gap-2 mb-1.5">
                  <span className="text-3xl font-semibold tracking-tight text-soft-3 tabular-nums">--</span>
                  <span className="text-sm font-medium text-soft-3">星点</span>
                </div>
                <p className="text-xs text-soft-4">
                  登录后可同步星点余额、领取每日签到加成与消费解锁专属内容。
                </p>
              </div>
            )}

            {/* 每日签到卡片 */}
            <div
              className="rounded-2xl p-4 border"
              style={{
                background: 'linear-gradient(135deg, rgba(188,19,254,0.10) 0%, rgba(0,255,194,0.08) 100%)',
                borderColor: 'rgba(188,19,254,0.28)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-[#00FFC2]" />
                  <span className="text-sm font-semibold text-foreground">每日签到领星点</span>
                </div>
                <span className="text-xs text-soft-3">
                  {authenticated ? `已连续 ${streakDays} 天` : '连续签到奖励加成'}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 mb-3.5">
                {Array.from({ length: 7 }).map((_, i) => {
                  const done = authenticated && i < cycleDone;
                  const isToday = authenticated ? !points.checkedInToday && i === cycleDone : i === 0;
                  return (
                    <div
                      key={i}
                      className="rounded-lg py-2 flex flex-col items-center justify-center text-[10px] border transition-colors"
                      style={{
                        background: done
                          ? 'rgba(0,255,194,0.16)'
                          : isToday
                          ? 'rgba(188,19,254,0.18)'
                          : 'rgba(255,255,255,0.04)',
                        borderColor: done
                          ? 'rgba(0,255,194,0.45)'
                          : isToday
                          ? 'rgba(188,19,254,0.55)'
                          : 'rgba(255,255,255,0.08)',
                        color: done ? '#00FFC2' : isToday ? 'var(--foreground)' : 'var(--soft-3)',
                      }}
                    >
                      {done ? <Check className="w-3.5 h-3.5 mb-0.5" /> : <span className="font-semibold mb-0.5">+15</span>}
                      <span>第{i + 1}天</span>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleCheckIn}
                disabled={authenticated && points.checkedInToday}
                className="w-full h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-55"
                style={
                  authenticated && points.checkedInToday
                    ? { background: 'rgba(255,255,255,0.08)', color: 'var(--soft-2)' }
                    : { background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)', color: '#0A0A0A' }
                }
              >
                {authenticated && points.checkedInToday ? (
                  <>
                    <Check className="w-4 h-4" />
                    今日已签到（+15 星点）
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {authenticated ? '今日签到 +15 星点' : '登录后今日签到 +15 星点'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 星点玩法（暂不支持外部礼券兑换） */}
          <div className="px-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold tracking-tight text-foreground">星点使用场景</h3>
              <span className="text-[11px] text-soft-3">星点闭环权益</span>
            </div>
            <div className="space-y-2">
              {playWays.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card
                    onClick={item.onClick}
                    className="bg-card border-soft-3 hover:border-soft-1 hover:bg-accent transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: `${item.accent}1f`, border: `1px solid ${item.accent}44` }}
                          >
                            <item.Icon className="w-5 h-5" style={{ color: item.accent }} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-foreground mb-0.5 truncate">{item.title}</div>
                            <div className="text-xs text-soft-3 truncate">{item.desc}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="text-xs font-medium text-soft-2">{item.badge}</span>
                          <ChevronRight className="w-4 h-4 text-soft-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* 最近星点明细 */}
          <div className="px-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold tracking-tight text-foreground">星点明细</h3>
              {authenticated && (
                <button
                  className="flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-80"
                  style={{ color: '#BC13FE' }}
                  onClick={() => setView('all-activity')}
                >
                  <span>查看全部</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            {!authenticated ? (
              <Card className="bg-card border-soft-3">
                <CardContent className="p-5 text-center space-y-3">
                  <p className="text-xs text-soft-3 leading-relaxed">
                    登录后即可同步并查看你的星点获取、签到及消费记录。
                  </p>
                  <button
                    onClick={() => login()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#0A0A0A]"
                    style={{ background: 'linear-gradient(90deg, #00FFC2 0%, #BC13FE 100%)' }}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    登录查看星点明细
                  </button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="bg-card border-soft-3 hover:border-soft-1 hover:bg-accent transition-all">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                              style={
                                activity.type === 'earn'
                                  ? { background: 'linear-gradient(135deg, #00FFC2 0%, #BC13FE 100%)', color: '#0A0A0A' }
                                  : { background: 'transparent', border: '1px solid rgba(255,255,255,0.18)', color: 'var(--foreground)' }
                              }
                            >
                              {activity.type === 'earn' ? (
                                <Coins className="w-5 h-5" strokeWidth={1.75} />
                              ) : (
                                <ArrowUpRight className="w-5 h-5" strokeWidth={1.75} />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm mb-0.5 text-foreground truncate">{activity.title}</div>
                              <div className="text-xs text-soft-3">{activity.subtitle}</div>
                              <div className="text-xs text-soft-5 mt-0.5">{activity.timestamp}</div>
                            </div>
                          </div>
                          <div className={`text-right flex-shrink-0 ml-3 ${activity.type === 'earn' ? 'text-[#00FFC2]' : 'text-foreground'}`}>
                            <div className="tracking-tight tabular-nums font-medium">
                              {activity.type === 'earn' ? `+${activity.amount}` : `-${activity.amount}`}
                            </div>
                            <div className="text-xs text-soft-3">星点</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </PullToRefresh>

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>退出当前账号？</AlertDialogTitle>
            <AlertDialogDescription>
              退出后，你将需要重新登录才能同步星点余额和订阅状态。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                logout();
                setShowLogoutConfirm(false);
                toast.success('已退出登录');
              }}
            >
              确认退出
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
