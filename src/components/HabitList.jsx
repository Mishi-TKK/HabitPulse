import HabitCard from './HabitCard';
import { getLocalDateString, getTimeOfDayBucket } from '../utils/dateUtils';

const GROUPS = [
  { id: 'morning', label: '🌅 Morning' },
  { id: 'afternoon', label: '☀️ Afternoon' },
  { id: 'evening', label: '🌙 Evening' },
  { id: 'anytime', label: '✨ Anytime' },
];

export default function HabitList({
  habits,
  availableFreezes,
  onToggleHabit,
  onUpdateHabit,
  onDeleteHabit,
  onClearCompleted,
  onStartTimer,
  onFreezeHabit,
  onUnfreezeHabit,
  onPauseHabit,
  onMasterHabit,
}) {
  const todayStr = getLocalDateString();
  const activeHabits = habits.filter((h) => !h.status || h.status === 'active');
  const completedTodayCount = activeHabits.filter((h) =>
    (h.completedDates || []).includes(todayStr)
  ).length;

  if (activeHabits.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-[#dacbb5] bg-[#faf5ec]/75 p-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
        <p className="text-4xl mb-2 animate-float emoji-hover">✨</p>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
          Your habit board is ready!
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
          Start typing a habit above—we&apos;ll even auto-pick a matching emoji for you!
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Today&apos;s Lineup ({activeHabits.length}) <span className="emoji-hover">🎯</span>
        </h2>

        <div className="flex items-center gap-2">
          {completedTodayCount > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              title="Clear completed habits from Today (keeps them in History!)"
              className="pulse-btn rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 cursor-pointer"
            >
              🧹 Clear Done ({completedTodayCount})
            </button>
          )}
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800 dark:bg-sky-950/80 dark:text-sky-300">
            🧊 {availableFreezes} Freeze{availableFreezes === 1 ? '' : 's'} Ready
          </span>
        </div>
      </div>

      {GROUPS.map((group) => {
        const items = activeHabits
          .filter((h) => getTimeOfDayBucket(h.scheduledTime) === group.id)
          .sort((a, b) => (a.scheduledTime || '').localeCompare(b.scheduledTime || ''));

        if (items.length === 0) return null;

        return (
          <div key={group.id} className="space-y-2.5">
            <h3 className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {group.label}
            </h3>
            <div className="space-y-3">
              {items.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  availableFreezes={availableFreezes}
                  onToggle={onToggleHabit}
                  onUpdate={onUpdateHabit}
                  onDelete={onDeleteHabit}
                  onStartTimer={onStartTimer}
                  onFreeze={onFreezeHabit}
                  onUnfreeze={onUnfreezeHabit}
                  onPause={onPauseHabit}
                  onMaster={onMasterHabit}
                />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}