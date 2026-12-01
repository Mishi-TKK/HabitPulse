import HabitCard from './HabitCard';

export default function HabitList({ habits, onToggleHabit, onUpdateHabit, onDeleteHabit }) {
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
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Today&apos;s Lineup ({habits.length}) <span className="emoji-hover">🎯</span>
        </h2>
      </div>

      <div className="space-y-3">
        {sortedHabits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onToggle={onToggleHabit}
            onUpdate={onUpdateHabit}
            onDelete={onDeleteHabit}
          />
        ))}
      </div>
    </section>
  );
}