import { useState } from 'react';
import {
  calculateBestStreak,
  getCoachTip,
  getLocalDateString,
  getMonthCalendarCells,
  getTimeOfDayBucket,
} from '../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryView({
  habits,
  onToggleDate,
  onReviveHabit,
  onRestartMastered,
  onDeleteForever,
  onOpenTodayTab,
}) {
  const now = new Date();
  const todayStr = getLocalDateString(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [bucketTab, setBucketTab] = useState('mastered');

  const activeHabits = habits.filter((h) => !h.status || h.status === 'active');
  const finishedHistoryHabits = habits.filter(
    (h) => h.status === 'mastered' || h.status === 'archived'
  );
  const pausedHabits = habits.filter((h) => h.status === 'paused');

  const cells = getMonthCalendarCells(viewYear, viewMonth);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const finishedOnSelected = habits.filter((h) => (h.completedDates || []).includes(selectedDate));
  const unfinishedOnSelected = activeHabits.filter(
    (h) =>
      !(h.completedDates || []).includes(selectedDate) &&
      !(h.frozenDates || []).includes(selectedDate) &&
      selectedDate <= todayStr
  );

  const missedCountsByBucket = { morning: 0, afternoon: 0, evening: 0, anytime: 0 };
  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = getLocalDateString(d);
    for (const h of activeHabits) {
      if (h.createdAt && h.createdAt > dStr) continue;
      if (!(h.completedDates || []).includes(dStr) && !(h.frozenDates || []).includes(dStr)) {
        missedCountsByBucket[getTimeOfDayBucket(h.scheduledTime)] += 1;
      }
    }
  }
  const topMissedBucket = Object.entries(missedCountsByBucket).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Monthly Activity Heatmap</span>
              <span className="emoji-hover">🗓️</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap any day to see finished vs. unfinished habits
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="pulse-btn rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              ‹
            </button>
            <span className="min-w-[115px] text-center text-xs font-bold text-slate-800 dark:text-slate-200">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="pulse-btn rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              ›
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
          {WEEKDAYS.map((w) => (
            <span key={w} className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
              {w}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;

            const completedCount = habits.filter((h) =>
              (h.completedDates || []).includes(cell.dateStr)
            ).length;
            const unfinishedCount = activeHabits.filter(
              (h) =>
                !(h.completedDates || []).includes(cell.dateStr) &&
                !(h.frozenDates || []).includes(cell.dateStr)
            ).length;
            const totalForRate = completedCount + unfinishedCount;
            const ratio = totalForRate > 0 ? completedCount / totalForRate : 0;
            const isSelected = selectedDate === cell.dateStr;
            const isToday = cell.dateStr === todayStr;

            let tileStyle =
              'bg-[#efe6d8] text-slate-600 dark:bg-slate-800/70 dark:text-slate-400';
            if (completedCount > 0) {
              if (ratio >= 1) {
                tileStyle =
                  'bg-emerald-500 text-white font-extrabold shadow-xs dark:bg-emerald-500';
              } else if (ratio >= 0.5) {
                tileStyle =
                  'bg-emerald-300/90 text-emerald-950 font-bold dark:bg-emerald-700 dark:text-white';
              } else {
                tileStyle =
                  'bg-emerald-200/80 text-emerald-900 font-bold dark:bg-emerald-900/70 dark:text-emerald-200';
              }
            }

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => setSelectedDate(cell.dateStr)}
                className={`pulse-btn relative flex h-9 sm:h-10 flex-col items-center justify-center rounded-xl text-xs transition-all cursor-pointer ${tileStyle} ${
                  isSelected
                    ? 'ring-2 ring-violet-600 ring-offset-1 dark:ring-amber-300 dark:ring-offset-slate-900'
                    : isToday
                    ? 'border border-slate-700 dark:border-amber-400'
                    : ''
                }`}
              >
                <span>{cell.dayNum}</span>
                {completedCount > 0 && ratio >= 1 && (
                  <span className="text-[9px] leading-none">👑</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-[#e6dac8] bg-[#f4ede2]/80 p-4 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              📅 {selectedDate === todayStr ? 'Today' : selectedDate} Summary
            </h3>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
              {finishedOnSelected.length} finished • {unfinishedOnSelected.length} unfinished
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-1.5">
                ✅ Finished
              </p>
              {finishedOnSelected.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">None logged on this day.</p>
              ) : (
                <div className="space-y-1.5">
                  {finishedOnSelected.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-xl bg-[#faf5ec] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <span className="truncate">
                        {h.emoji || '✨'} {h.title}
                      </span>
                      {selectedDate <= todayStr && (!h.status || h.status === 'active') && (
                        <button
                          type="button"
                          onClick={() => onToggleDate(h.id, selectedDate)}
                          className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer ml-2"
                          title="Undo completion for this date"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400 mb-1.5">
                ⏳ Unfinished
              </p>
              {unfinishedOnSelected.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDate > todayStr ? 'Future date.' : 'Nothing unfinished! 🎉'}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {unfinishedOnSelected.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-xl bg-[#faf5ec] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <span className="truncate">
                        {h.emoji || '✨'} {h.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleDate(h.id, selectedDate)}
                        className="pulse-btn rounded-lg bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 cursor-pointer ml-2"
                      >
                        ✓ Catch Up
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {[
            { id: 'mastered', label: `🏆 Completed History (${finishedHistoryHabits.length})` },
            { id: 'unfinished', label: `⏳ Unfinished Today (${activeHabits.filter((h) => !(h.completedDates || []).includes(todayStr)).length})` },
            { id: 'paused', label: `💤 Abandoned / Paused (${pausedHabits.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBucketTab(tab.id)}
              className={`pulse-btn rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                bucketTab === tab.id
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm'
                  : 'bg-[#ede3d4] text-slate-700 hover:bg-violet-100 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {bucketTab === 'mastered' && (
          <div className="space-y-3">
            {finishedHistoryHabits.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-3xl mb-1">🏆</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  No completed/cleared habits archived yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  When you clear or graduate a finished habit from Today&apos;s list, its full history stays right here!
                </p>
              </div>
            ) : (
              finishedHistoryHabits.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300/80 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{h.status === 'mastered' ? '🏆' : '✅'}</span>
                      <span>{h.emoji || '✨'} {h.title}</span>
                    </p>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                      Best streak: 🔥 {calculateBestStreak(h.completedDates, h.frozenDates)} days • Total wins: {(h.completedDates || []).length}
                      {h.masteredAt ? ` • Mastered ${h.masteredAt}` : h.archivedAt ? ` • Cleared ${h.archivedAt}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRestartMastered(h.id)}
                      className="pulse-btn rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      ♻️ Restore to Today
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteForever(h.id)}
                      title="Delete permanently from History"
                      className="pulse-btn rounded-xl px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {bucketTab === 'unfinished' && (
          <div className="space-y-3">
            {topMissedBucket && topMissedBucket[1] >= 2 && (
              <div className="rounded-2xl border border-amber-300/80 bg-amber-50/90 p-3.5 text-xs dark:border-amber-800 dark:bg-amber-950/35">
                <p className="font-extrabold text-amber-900 dark:text-amber-300">
                  💡 Pattern Insight: Most skipped during {topMissedBucket[0]}
                </p>
                <p className="mt-0.5 text-amber-800/90 dark:text-amber-200/80">
                  You missed {topMissedBucket[0]} habits {topMissedBucket[1]} times over the past week. Try rescheduling one to Morning or using the 2-Minute Focus Timer!
                </p>
              </div>
            )}

            {activeHabits.filter((h) => !(h.completedDates || []).includes(todayStr)).length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-3xl mb-1">👑</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Zero unfinished habits today!
                </p>
              </div>
            ) : (
              activeHabits
                .filter((h) => !(h.completedDates || []).includes(todayStr))
                .map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e6dac8] bg-[#f4ede2]/75 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {h.emoji || '✨'} {h.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Total completions: {(h.completedDates || []).length}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleDate(h.id, todayStr)}
                        className="pulse-btn rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        ✓ Finish Now
                      </button>
                      <button
                        type="button"
                        onClick={onOpenTodayTab}
                        className="pulse-btn rounded-xl bg-[#e6dac8] px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Edit / Reschedule
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {bucketTab === 'paused' && (
          <div className="space-y-3">
            {pausedHabits.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-3xl mb-1">💤</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  No paused or abandoned habits
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  If life gets busy, pause a habit instead of deleting it—your history stays safe here!
                </p>
              </div>
            ) : (
              pausedHabits.map((h) => {
                const tip = getCoachTip(h.pauseReason || 'paused');
                return (
                  <div
                    key={h.id}
                    className="rounded-2xl border border-[#e6dac8] bg-[#f4ede2]/80 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {h.emoji || '✨'} {h.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {h.pauseReason ? `Reason: "${h.pauseReason}"` : 'Paused'}
                          {h.pausedAt ? ` • ${h.pausedAt}` : ''} • Past completions: {(h.completedDates || []).length}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onReviveHabit(h.id)}
                          className="pulse-btn rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          ♻️ Revive Habit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteForever(h.id)}
                          title="Delete permanently from History"
                          className="pulse-btn rounded-xl px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    {tip && (
                      <div className="rounded-xl bg-[#faf5ec] px-3 py-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <span className="font-bold text-violet-700 dark:text-violet-300">
                          💡 {tip.title}:
                        </span>{' '}
                        {tip.tip}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>
    </div>
  );
}