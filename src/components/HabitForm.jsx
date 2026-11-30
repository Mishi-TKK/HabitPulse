import { useState } from 'react';

const EMOJI_CHOICES = ['💧', '📚', '🏃', '🧘', '💪', '🥗', '🎨', '😴', '🎸', '✨'];

const COLOR_CHOICES = [
  { id: 'violet', bg: 'bg-violet-500', ring: 'ring-violet-400' },
  { id: 'pink', bg: 'bg-pink-500', ring: 'ring-pink-400' },
  { id: 'emerald', bg: 'bg-emerald-500', ring: 'ring-emerald-400' },
  { id: 'amber', bg: 'bg-amber-500', ring: 'ring-amber-400' },
  { id: 'sky', bg: 'bg-sky-500', ring: 'ring-sky-400' },
];

export default function HabitForm({ onAddHabit, notificationPermission, onRequestNotifications }) {
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('💧');
  const [color, setColor] = useState('violet');
  const [scheduledTime, setScheduledTime] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [error, setError] = useState('');

  const handleReminderToggle = () => {
    const nextValue = !reminderEnabled;
    setReminderEnabled(nextValue);
    if (nextValue && notificationPermission === 'default') {
      onRequestNotifications();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Give your habit a fun name first!');
      return;
    }
    if (reminderEnabled && !scheduledTime) {
      setError('Pick a time for your 15-minute reminder!');
      return;
    }

    onAddHabit({
      title: trimmed,
      emoji,
      color,
      scheduledTime: scheduledTime || null,
      reminderEnabled: Boolean(scheduledTime && reminderEnabled),
    });

    setTitle('');
    setScheduledTime('');
    setReminderEnabled(false);
    setError('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-white/80 bg-white/85 p-5 sm:p-6 shadow-xl shadow-violet-500/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85"
    >
      <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
        Create a New Habit ✨
      </h2>

      {/* Emoji + Color Picker Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {EMOJI_CHOICES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEmoji(item)}
              className={`h-9 w-9 rounded-xl text-lg transition-all cursor-pointer ${
                emoji === item
                  ? 'bg-violet-100 ring-2 ring-violet-500 scale-110 dark:bg-violet-900/60'
                  : 'bg-slate-100/80 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {COLOR_CHOICES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setColor(c.id)}
              aria-label={`Choose ${c.id} color`}
              className={`h-6 w-6 rounded-full ${c.bg} transition-transform cursor-pointer ${
                color === c.id ? `ring-2 ring-offset-2 ${c.ring} scale-115 dark:ring-offset-slate-900` : 'opacity-75 hover:opacity-100'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-6">
          <label
            htmlFor="habit-title"
            className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
          >
            Habit Name
          </label>
          <input
            id="habit-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Drink Water, Read 15 mins, Stretch"
            maxLength={80}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
          />
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="habit-time"
            className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1"
          >
            Time <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="habit-time"
            type="time"
            value={scheduledTime}
            onChange={(e) => {
              setScheduledTime(e.target.value);
              if (error) setError('');
            }}
            className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-fuchsia-500/25 hover:from-violet-700 hover:to-fuchsia-700 active:scale-95 transition-all cursor-pointer"
          >
            <span>+ Add Habit</span>
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={reminderEnabled}
            onChange={handleReminderToggle}
            className="h-4 w-4 rounded border-slate-300 text-fuchsia-600 focus:ring-fuchsia-500 dark:border-slate-600 dark:bg-slate-800"
          />
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            ⏰ Remind me 15 minutes before scheduled time
          </span>
        </label>

        {error && (
          <p className="text-xs font-bold text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}