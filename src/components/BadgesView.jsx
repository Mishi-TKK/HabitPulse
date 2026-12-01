import { calculateBestStreak, getLocalDateString } from '../utils/dateUtils';

export default function BadgesView({
  habits,
  availableFreezes,
  totalCompletions,
  focusSessionsCompleted,
  revivedCount,
}) {
  const activeHabits = habits.filter((h) => !h.status || h.status === 'active');
  const masteredCount = habits.filter((h) => h.status === 'mastered').length;
  const maxBestStreak = habits.reduce(
    (max, h) => Math.max(max, calculateBestStreak(h.completedDates, h.frozenDates)),
    0
  );

  const todayStr = getLocalDateString();
  const todayDone = habits.filter((h) => (h.completedDates || []).includes(todayStr)).length;
  const todayUnfinished = activeHabits.filter(
    (h) => !(h.completedDates || []).includes(todayStr)
  ).length;
  const hadPerfectDay = todayDone > 0 && todayUnfinished === 0;

  const progressToNextFreeze = totalCompletions % 7;

  const badges = [
    {
      id: 'first-step',
      emoji: '🌱',
      title: 'First Step',
      desc: 'Complete your very first habit check-in.',
      unlocked: totalCompletions >= 1,
    },
    {
      id: 'streak-7',
      emoji: '🔥',
      title: '7-Day Fire',
      desc: 'Build a 7-day streak on any habit.',
      unlocked: maxBestStreak >= 7,
    },
    {
      id: 'perfect-day',
      emoji: '👑',
      title: 'Daily Royalty',
      desc: 'Complete 100% of your habits in one day.',
      unlocked: hadPerfectDay,
    },
    {
      id: 'mastery',
      emoji: '🏆',
      title: 'Habit Master',
      desc: 'Graduate a habit to Finished / Mastered.',
      unlocked: masteredCount >= 1,
    },
    {
      id: 'comeback',
      emoji: '♻️',
      title: 'Comeback Kid',
      desc: 'Revive a paused habit from your History.',
      unlocked: revivedCount >= 1,
    },
    {
      id: 'focus-pro',
      emoji: '⏱️',
      title: 'Focus Hero',
      desc: 'Finish a habit using the Mini Focus Timer.',
      unlocked: focusSessionsCompleted >= 1,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-2xl dark:bg-sky-950">
              <span className="animate-float emoji-hover">🧊</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Streak Freeze Vault
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Earn 1 free shield every 7 completions to rescue a missed day!
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-sky-100 px-4 py-2 text-center dark:bg-sky-950/70">
            <span className="text-xl font-black text-sky-700 dark:text-sky-300">
              {availableFreezes} 🧊
            </span>
            <span className="block text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">
              Available
            </span>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
            <span>Next Streak Freeze</span>
            <span>{progressToNextFreeze} / 7 completions</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e6dac8] dark:bg-slate-800">
            <div
              style={{ width: `${Math.round((progressToNextFreeze / 7) * 100)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-500"
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Trophy Shelf</span>
              <span className="emoji-hover">🏅</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {unlockedCount} of {badges.length} badges unlocked • {totalCompletions} total check-ins
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`group flex items-center gap-3.5 rounded-2xl border p-4 transition-all ${
                badge.unlocked
                  ? 'border-amber-300 bg-gradient-to-r from-amber-50/90 to-orange-50/60 shadow-sm dark:border-amber-600/60 dark:from-amber-950/35 dark:to-orange-950/20'
                  : 'border-[#e6dac8] bg-[#f4ede2]/60 opacity-65 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${
                  badge.unlocked
                    ? 'bg-amber-100 dark:bg-amber-900/60'
                    : 'bg-[#e6dac8] grayscale dark:bg-slate-800'
                }`}
              >
                <span className="emoji-hover-group">{badge.emoji}</span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{badge.title}</span>
                  {badge.unlocked && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">✓</span>
                  )}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}