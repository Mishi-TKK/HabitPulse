import HabitCard from './HabitCard';

export default function HabitList({ habits, onToggleHabit, onDeleteHabit }) {
  const sortedHabits = [...habits].sort((a, b) => {
    if (a.scheduledTime && b.scheduledTime) {
      return a.scheduledTime.localeCompare(b.scheduledTime);
    }
    if (a.scheduledTime) return -1;
    if (b.scheduledTime) return 1;
    return 0;
  });

  if (habits.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-violet-200 bg-white/70 p-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
        <p className="text-4xl mb-2 animate-float">🌈</p>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
          Your habit board is ready!
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          Pick an emoji and add your first habit above to kick off your streak!
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Today&apos;s Lineup ({habits.length}) 🎯
        </h2>
      </div>

      <div className="space-y-3">
        {sortedHabits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onToggle={onToggleHabit}
            onDelete={onDeleteHabit}
          />
        ))}
      </div>
    </section>
  );
}