import { getLast7Days, getLocalDateString } from '../utils/dateUtils';

function getDailyMood(percentage, totalHabits, userName) {
  const namePart = userName ? `, ${userName}` : '';
  if (totalHabits === 0) {
    return {
      emoji: '🌱',
      label: userName
        ? `Welcome ${userName}! Add a habit below to start your streak!`
        : 'Add a habit below to start your adventure!',
    };
  }
  if (percentage === 100) return { emoji: '👑', label: `CRUSHED IT${namePart}! Every habit done today!` };
  if (percentage >= 60) return { emoji: '🚀', label: `You are flying${namePart}! Keep that momentum going!` };
  if (percentage > 0) return { emoji: '🔥', label: `Awesome start${namePart}! Keep knocking them out!` };
  return { emoji: '☀️', label: `Fresh day${namePart}! Ready to score your first win?` };
}

export default function WeeklyProgressVisualizer({ habits, userName }) {
  const activeHabits = habits.filter((h) => !h.status || h.status === 'active');
  const days = getLast7Days();
  const todayStr = getLocalDateString();

  const dailyStats = days.map((day) => {
    const completedCount = habits.reduce((acc, habit) => {
      return acc + ((habit.completedDates || []).includes(day.dateStr) ? 1 : 0);
    }, 0);
    const unfinishedActiveCount = activeHabits.filter(
      (h) => !(h.completedDates || []).includes(day.dateStr)
    ).length;
    const totalForDay = completedCount + unfinishedActiveCount;
    const percentage = totalForDay > 0 ? Math.round((completedCount / totalForDay) * 100) : 0;
    return { ...day, completedCount, totalForDay, percentage };
  });

  const totalPossible = dailyStats.reduce((sum, d) => sum + d.totalForDay, 0);
  const totalCompletedWeek = dailyStats.reduce((sum, d) => sum + d.completedCount, 0);
  const weeklyRate = totalPossible > 0 ? Math.round((totalCompletedWeek / totalPossible) * 100) : 0;

  const todayStat = dailyStats.find((d) => d.dateStr === todayStr) || {
    completedCount: 0,
    totalForDay: 0,
    percentage: 0,
  };

  const mood = getDailyMood(todayStat.percentage, todayStat.totalForDay, userName);

  return (
    <section className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-6 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 p-4 text-white shadow-md shadow-fuchsia-500/20 transition-transform duration-300 hover:scale-[1.01]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl sm:text-4xl animate-float emoji-hover cursor-default">{mood.emoji}</span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                Today&apos;s Quest
              </p>
              <p className="text-sm sm:text-base font-bold">{mood.label}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-2xl font-black">{todayStat.percentage}%</span>
            <p className="text-[11px] font-semibold text-white/85">
              {todayStat.completedCount}/{todayStat.totalForDay} done
            </p>
          </div>
        </div>

        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-black/20">
          <div
            style={{ width: `${todayStat.percentage}%` }}
            className="h-full rounded-full bg-gradient-to-r from-amber-200 via-white to-emerald-200 transition-all duration-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>7-Day Victory Chart</span>
            <span className="emoji-hover">📊</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Hit 100% to earn a crown!
          </p>
        </div>

        <div className="rounded-xl bg-violet-100/90 px-3 py-1.5 text-right dark:bg-violet-950/70 transition-transform hover:scale-105">
          <span className="block text-[10px] font-bold uppercase text-violet-600 dark:text-violet-300">
            Weekly Score
          </span>
          <span className="text-base font-extrabold text-violet-700 dark:text-violet-200">
            {weeklyRate}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-36 pt-2">
        {dailyStats.map((day) => {
          const badge =
            day.totalForDay === 0
              ? ''
              : day.percentage === 100
              ? '👑'
              : day.percentage >= 50
              ? '🔥'
              : day.percentage > 0
              ? '⭐'
              : '';

          return (
            <div key={day.dateStr} className="group flex flex-col items-center gap-1 h-full justify-end">
              <span className="h-4 text-xs leading-none emoji-hover-group">{badge}</span>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                {day.totalForDay > 0 ? `${day.percentage}%` : '—'}
              </span>
              <div
                className={`relative w-full max-w-[40px] flex-1 rounded-xl overflow-hidden flex items-end p-0.5 shadow-sm transition-transform duration-200 group-hover:scale-105 border ${
                  day.isToday
                    ? 'border-slate-800 bg-[#ede3d4] dark:border-amber-300 dark:bg-slate-800'
                    : 'border-slate-400 bg-[#ede3d4] dark:border-amber-400/80 dark:bg-slate-800'
                }`}
              >
                <div
                  style={{ height: `${day.percentage}%` }}
                  title={`${day.dayShort}: ${day.completedCount}/${day.totalForDay} completed`}
                  className={`w-full rounded-lg transition-all duration-500 ${
                    day.percentage === 100 && day.totalForDay > 0
                      ? 'bg-gradient-to-t from-emerald-500 to-teal-400 shadow-sm'
                      : day.isToday
                      ? 'bg-gradient-to-t from-violet-600 to-fuchsia-500'
                      : 'bg-gradient-to-t from-indigo-400 to-violet-400 dark:from-indigo-600 dark:to-fuchsia-500/70'
                  }`}
                />
              </div>
              <div className="flex flex-col items-center leading-tight">
                <span
                  className={`text-xs font-bold ${
                    day.isToday
                      ? 'text-fuchsia-600 dark:text-amber-300'
                      : 'text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {day.dayShort}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-500">
                  {day.dayNum}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}