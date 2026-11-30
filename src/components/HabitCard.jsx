import { useState } from 'react';
import { calculateStreak, formatTime12h, getLocalDateString } from '../utils/dateUtils';

const COLOR_STYLES = {
  violet: {
    badge: 'bg-violet-100 dark:bg-violet-950/70',
    ring: 'hover:border-violet-300 dark:hover:border-violet-700',
    check: 'border-violet-400 hover:border-violet-600',
  },
  pink: {
    badge: 'bg-pink-100 dark:bg-pink-950/70',
    ring: 'hover:border-pink-300 dark:hover:border-pink-700',
    check: 'border-pink-400 hover:border-pink-600',
  },
  emerald: {
    badge: 'bg-emerald-100 dark:bg-emerald-950/70',
    ring: 'hover:border-emerald-300 dark:hover:border-emerald-700',
    check: 'border-emerald-400 hover:border-emerald-600',
  },
  amber: {
    badge: 'bg-amber-100 dark:bg-amber-950/70',
    ring: 'hover:border-amber-300 dark:hover:border-amber-700',
    check: 'border-amber-400 hover:border-amber-600',
  },
  sky: {
    badge: 'bg-sky-100 dark:bg-sky-950/70',
    ring: 'hover:border-sky-300 dark:hover:border-sky-700',
    check: 'border-sky-400 hover:border-sky-600',
  },
};

export default function HabitCard({ habit, onToggle, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const todayStr = getLocalDateString();
  const isCompletedToday = habit.completedDates.includes(todayStr);
  const streak = calculateStreak(habit.completedDates);
  const style = COLOR_STYLES[habit.color] || COLOR_STYLES.violet;

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    onDelete(habit.id);
  };

  return (
    <div
      className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 transition-all duration-200 shadow-sm ${
        isCompletedToday
          ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50/70 dark:border-emerald-800/80 dark:from-emerald-950/40 dark:to-teal-950/25'
          : `border-white/90 bg-white/90 ${style.ring} dark:border-slate-800 dark:bg-slate-900/90`
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={() => onToggle(habit.id)}
          aria-pressed={isCompletedToday}
          aria-label={`Mark "${habit.title}" as ${isCompletedToday ? 'incomplete' : 'complete'} for today`}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border-2 transition-all active:scale-90 cursor-pointer ${
            isCompletedToday
              ? 'border-emerald-500 bg-gradient-to-br from-emerald-400 to-teal-500 text-white scale-105 shadow-md shadow-emerald-500/30'
              : `${style.check} bg-white dark:bg-slate-800`
          }`}
        >
          {isCompletedToday ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <span className="text-xs opacity-40 group-hover:opacity-90 transition-opacity">✓</span>
          )}
        </button>

        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl ${style.badge}`}>
          {habit.emoji || '✨'}
        </div>

        <div className="min-w-0">
          <h3
            className={`truncate text-sm sm:text-base font-bold transition-colors ${
              isCompletedToday
                ? 'line-through text-emerald-700/70 dark:text-emerald-400/70'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {habit.title}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            {habit.scheduledTime && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                ⏰ {formatTime12h(habit.scheduledTime)}
                {habit.reminderEnabled && (
                  <span title="15-minute reminder active" className="ml-0.5">
                    🔔
                  </span>
                )}
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-bold ${
                streak > 0
                  ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-orange-800 dark:from-amber-950/80 dark:to-orange-950/60 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              🔥 {streak} {streak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDeleteClick}
        aria-label={`Remove habit "${habit.title}"`}
        className={`shrink-0 rounded-xl px-2.5 py-2 text-xs font-bold transition-all cursor-pointer ${
          confirmDelete
            ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm'
            : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
        }`}
      >
        {confirmDelete ? 'Delete?' : '🗑️'}
      </button>
    </div>
  );
}