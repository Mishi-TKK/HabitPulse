import { useState } from 'react';
import EmojiPicker from './EmojiPicker';
import { suggestEmojiForHabit } from '../utils/dateUtils';

const EMOJI_CHOICES = ['💧', '📚', '🏃', '🧘', '💪', '🥗', '🎨', '😴', '🎸', '✨'];

const COLOR_CHOICES = [
  { id: 'violet', bg: 'bg-violet-500', ring: 'ring-violet-400' },
  { id: 'pink', bg: 'bg-pink-500', ring: 'ring-pink-400' },
  { id: 'emerald', bg: 'bg-emerald-500', ring: 'ring-emerald-400' },
  { id: 'amber', bg: 'bg-amber-500', ring: 'ring-amber-400' },
  { id: 'sky', bg: 'bg-sky-500', ring: 'ring-sky-400' },
];

export default function HabitForm({
  onAddHabit,
  notificationPermission,
  onRequestNotifications,
}) {
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [isAutoEmoji, setIsAutoEmoji] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [color, setColor] = useState('violet');
  const [scheduledTime, setScheduledTime] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [error, setError] = useState('');

  const handleTitleChange = (e) => {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    if (isAutoEmoji) {
      setEmoji(suggestEmojiForHabit(nextTitle));
    }
    if (error) setError('');
  };

  const handleTimeChange = (e) => {
    setScheduledTime(e.target.value);
    if (error) setError('');
  };

  const handleSelectEmoji = (item) => {
    setEmoji(item);
    setIsAutoEmoji(false);
  };

  const handleEnableAutoEmoji = () => {
    setIsAutoEmoji(true);
    setEmoji(suggestEmojiForHabit(title));
  };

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

    onAddHabit({
      title: trimmed,
      emoji: emoji || suggestEmojiForHabit(trimmed),
      color,
      scheduledTime: scheduledTime || null,
      reminderEnabled: Boolean(scheduledTime && reminderEnabled),
    });

    setTitle('');
    setEmoji('✨');
    setIsAutoEmoji(true);
    setShowEmojiPicker(false);
    setScheduledTime('');
    setReminderEnabled(true);
    setError('');
  };

  const isCustomSelected = !EMOJI_CHOICES.includes(emoji);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#e6dac8] bg-[#faf5ec]/85 p-5 sm:p-6 shadow-xl shadow-amber-900/5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          <span>Create a New Habit</span>
          <span className="emoji-hover text-xl">{emoji}</span>
        </h2>

        <button
          type="button"
          onClick={handleEnableAutoEmoji}
          className={`pulse-btn rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
            isAutoEmoji
              ? 'bg-violet-600 text-white shadow-xs'
              : 'bg-[#ede3d4] text-slate-700 hover:bg-violet-100 hover:text-violet-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {isAutoEmoji ? '✨ Auto-Emoji On' : '↺ Switch to Auto-Emoji'}
        </button>
      </div>

      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {isCustomSelected && (
              <span
                title="Currently selected emoji"
                className="emoji-hover flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-lg ring-2 ring-violet-500 scale-105 dark:bg-violet-900/60"
              >
                {emoji}
              </span>
            )}

            {EMOJI_CHOICES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleSelectEmoji(item)}
                className={`pulse-btn group h-9 w-9 rounded-xl text-lg cursor-pointer ${
                  emoji === item
                    ? 'bg-violet-100 ring-2 ring-violet-500 scale-110 dark:bg-violet-900/60'
                    : 'bg-[#efe6d8] hover:bg-violet-100/80 dark:bg-slate-800 dark:hover:bg-slate-700'
                }`}
              >
                <span className="emoji-hover-group">{item}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowEmojiPicker((s) => !s)}
              className={`pulse-btn group inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                showEmojiPicker
                  ? 'border-violet-500 bg-violet-600 text-white'
                  : 'border-dashed border-violet-300 bg-violet-100/60 text-violet-700 hover:bg-violet-100 dark:border-violet-700 dark:bg-violet-950/40 dark:text-violet-300'
              }`}
            >
              <span className="emoji-hover-group">🔍</span>
              <span>Search Emojis</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {COLOR_CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                aria-label={`Choose ${c.id} color`}
                className={`pulse-btn h-6 w-6 rounded-full ${c.bg} cursor-pointer ${
                  color === c.id ? `ring-2 ring-offset-2 ring-offset-[#faf5ec] ${c.ring} scale-115 dark:ring-offset-slate-900` : 'opacity-75 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        {showEmojiPicker && (
          <EmojiPicker
            selectedEmoji={emoji}
            onSelect={handleSelectEmoji}
            onClose={() => setShowEmojiPicker(false)}
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-6">
          <label
            htmlFor="habit-title"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
          >
            Habit Name
          </label>
          <input
            id="habit-title"
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Try: Martial Arts, Reading, Morning Run..."
            maxLength={80}
            className="w-full rounded-2xl border border-[#dfd2be] bg-[#f4ede2] px-4 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-fuchsia-500 focus:bg-[#fffcf7] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800 dark:placeholder-slate-500"
          />
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="habit-time"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
          >
            Time <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="habit-time"
            type="time"
            value={scheduledTime}
            onChange={handleTimeChange}
            className="w-full rounded-2xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-fuchsia-500 focus:bg-[#fffcf7] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            className="pulse-btn animate-pulse-ring w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-fuchsia-500/25 hover:from-violet-700 hover:to-fuchsia-700 hover:shadow-lg hover:shadow-fuchsia-500/40 cursor-pointer"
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
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            ⏰ Remind me when a time is set (15m, 5m &amp; start time)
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