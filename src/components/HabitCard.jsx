import { useState } from 'react';
import EmojiPicker from './EmojiPicker';
import {
  calculateStreak,
  formatTime12h,
  getCoachTip,
  getLocalDateString,
  suggestEmojiForHabit,
} from '../utils/dateUtils';

const EMOJI_CHOICES = ['💧', '📚', '🏃', '🧘', '💪', '🥗', '🎨', '😴', '🎸', '✨'];

const CHALLENGE_REASONS = [
  'Wrong time',
  'Too busy',
  'Too hard',
  'Keep forgetting',
];

const COLOR_STYLES = {
  violet: {
    badge: 'bg-violet-100/90 dark:bg-violet-950/70',
    ring: 'hover:border-violet-300 dark:hover:border-violet-700',
    check: 'border-violet-400 hover:border-violet-600',
  },
  pink: {
    badge: 'bg-pink-100/90 dark:bg-pink-950/70',
    ring: 'hover:border-pink-300 dark:hover:border-pink-700',
    check: 'border-pink-400 hover:border-pink-600',
  },
  emerald: {
    badge: 'bg-emerald-100/90 dark:bg-emerald-950/70',
    ring: 'hover:border-emerald-300 dark:hover:border-emerald-700',
    check: 'border-emerald-400 hover:border-emerald-600',
  },
  amber: {
    badge: 'bg-amber-100/90 dark:bg-amber-950/70',
    ring: 'hover:border-amber-300 dark:hover:border-amber-700',
    check: 'border-amber-400 hover:border-amber-600',
  },
  sky: {
    badge: 'bg-sky-100/90 dark:bg-sky-950/70',
    ring: 'hover:border-sky-300 dark:hover:border-sky-700',
    check: 'border-sky-400 hover:border-sky-600',
  },
};

export default function HabitCard({
  habit,
  availableFreezes,
  onToggle,
  onUpdate,
  onDelete,
  onStartTimer,
  onFreeze,
  onUnfreeze,
  onPause,
  onMaster,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showChallengePanel, setShowChallengePanel] = useState(false);
  const [showFreezePrompt, setShowFreezePrompt] = useState(false);
  const [showEditPicker, setShowEditPicker] = useState(false);

  const [editTitle, setEditTitle] = useState(habit.title);
  const [editEmoji, setEditEmoji] = useState(habit.emoji || '✨');
  const [editColor, setEditColor] = useState(habit.color || 'violet');
  const [editTime, setEditTime] = useState(habit.scheduledTime || '');
  const [editReminder, setEditReminder] = useState(Boolean(habit.reminderEnabled));

  const [rescheduleTime, setRescheduleTime] = useState(habit.scheduledTime || '');
  const [reasonText, setReasonText] = useState('');

  const todayStr = getLocalDateString();
  const isCompletedToday = (habit.completedDates || []).includes(todayStr);
  const isFrozen = Boolean(habit.isFrozen);
  const streak = calculateStreak(
    habit.completedDates,
    habit.frozenDates,
    isFrozen,
    habit.frozenSince
  );
  const style = COLOR_STYLES[habit.color] || COLOR_STYLES.violet;
  const coachTip = getCoachTip(reasonText);

  const openEditor = () => {
    setEditTitle(habit.title);
    setEditEmoji(habit.emoji || '✨');
    setEditColor(habit.color || 'violet');
    setEditTime(habit.scheduledTime || '');
    setEditReminder(Boolean(habit.reminderEnabled));
    setShowEditPicker(false);
    setShowChallengePanel(false);
    setShowFreezePrompt(false);
    setIsEditing(true);
  };

  const openChallengePanel = () => {
    setRescheduleTime(habit.scheduledTime || '');
    setReasonText('');
    setIsEditing(false);
    setShowFreezePrompt(false);
    setShowChallengePanel((s) => !s);
  };

  const toggleFreezePrompt = () => {
    setIsEditing(false);
    setShowChallengePanel(false);
    setShowFreezePrompt((s) => !s);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;

    const timeChanged = (editTime || null) !== habit.scheduledTime;
    onUpdate(habit.id, {
      title: trimmed,
      emoji: editEmoji || suggestEmojiForHabit(trimmed),
      color: editColor,
      scheduledTime: editTime || null,
      reminderEnabled: Boolean(editTime && editReminder),
      reminderProgress: timeChanged ? null : habit.reminderProgress,
    });
    setIsEditing(false);
    setShowEditPicker(false);
  };

  const handleSaveReschedule = () => {
    onUpdate(habit.id, {
      scheduledTime: rescheduleTime || null,
      reminderEnabled: Boolean(rescheduleTime),
      reminderProgress: null,
    });
    setShowChallengePanel(false);
  };

  const handleQuickBellToggle = () => {
    onUpdate(habit.id, {
      reminderEnabled: !habit.reminderEnabled,
      reminderProgress: null,
    });
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    onDelete(habit.id);
  };

  if (isEditing) {
    const isCustomSelected = !EMOJI_CHOICES.includes(editEmoji);

    return (
      <form
        onSubmit={handleSaveEdit}
        className="rounded-2xl border-2 border-violet-300 bg-[#faf5ec] p-4 shadow-md dark:border-violet-700 dark:bg-slate-900 space-y-3"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {isCustomSelected && (
            <span className="emoji-hover flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-base ring-2 ring-violet-500 dark:bg-violet-900/60">
              {editEmoji}
            </span>
          )}

          {EMOJI_CHOICES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEditEmoji(item)}
              className={`pulse-btn group h-8 w-8 rounded-lg text-base cursor-pointer ${
                editEmoji === item
                  ? 'bg-violet-100 ring-2 ring-violet-500 scale-110 dark:bg-violet-900/60'
                  : 'bg-[#ede3d4] hover:bg-violet-100 dark:bg-slate-800'
              }`}
            >
              <span className="emoji-hover-group">{item}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowEditPicker((s) => !s)}
            className="pulse-btn group rounded-lg border border-dashed border-violet-300 bg-violet-100/60 px-2.5 py-1 text-xs font-bold text-violet-700 hover:bg-violet-100 dark:border-violet-700 dark:bg-violet-950/40 dark:text-violet-300 cursor-pointer"
          >
            <span className="emoji-hover-group">🔍</span> Search
          </button>

          <button
            type="button"
            onClick={() => setEditEmoji(suggestEmojiForHabit(editTitle))}
            className="pulse-btn group rounded-lg bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700 hover:bg-violet-200 dark:bg-violet-950 dark:text-violet-300 cursor-pointer"
          >
            <span className="emoji-hover-group">✨</span> Auto
          </button>
        </div>

        {showEditPicker && (
          <EmojiPicker
            selectedEmoji={editEmoji}
            onSelect={(picked) => setEditEmoji(picked)}
            onClose={() => setShowEditPicker(false)}
          />
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            maxLength={80}
            className="sm:col-span-6 rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-2 text-sm font-semibold text-slate-900 focus:border-violet-500 focus:bg-[#fffcf7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
          <input
            type="time"
            value={editTime}
            onChange={(e) => setEditTime(e.target.value)}
            className="sm:col-span-3 rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:bg-[#fffcf7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
          <div className="sm:col-span-3 flex items-center gap-1.5">
            {Object.keys(COLOR_STYLES).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setEditColor(c)}
                aria-label={`Color ${c}`}
                className={`pulse-btn h-5 w-5 rounded-full cursor-pointer ${
                  c === 'violet'
                    ? 'bg-violet-500'
                    : c === 'pink'
                    ? 'bg-pink-500'
                    : c === 'emerald'
                    ? 'bg-emerald-500'
                    : c === 'amber'
                    ? 'bg-amber-500'
                    : 'bg-sky-500'
                } ${editColor === c ? 'ring-2 ring-offset-1 ring-slate-500 scale-110' : 'opacity-70'}`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={editReminder}
              onChange={() => setEditReminder((r) => !r)}
              className="h-4 w-4 rounded border-slate-300 text-violet-600"
            />
            <span>15-min, 5-min &amp; start-time bell</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setShowEditPicker(false);
              }}
              className="pulse-btn rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-[#ede3d4] dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pulse-btn rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-700 cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div
      className={`group rounded-2xl border p-4 transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:shadow-md ${
        isFrozen
          ? 'border-sky-300 bg-gradient-to-r from-sky-50/90 to-cyan-50/75 dark:border-sky-700 dark:from-sky-950/45 dark:to-cyan-950/25'
          : isCompletedToday
          ? 'border-emerald-300/90 bg-gradient-to-r from-[#e8f5ee] to-[#ebf6f2] dark:border-emerald-800/80 dark:from-emerald-950/40 dark:to-teal-950/25'
          : `border-[#e6dac8] bg-[#faf5ec]/90 ${style.ring} dark:border-slate-800 dark:bg-slate-900/90`
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onToggle(habit.id)}
            aria-pressed={isCompletedToday}
            aria-label={`Mark "${habit.title}" as ${isCompletedToday ? 'incomplete' : 'complete'} for today`}
            className={`pulse-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border-2 cursor-pointer ${
              isCompletedToday
                ? 'border-emerald-500 bg-gradient-to-br from-emerald-400 to-teal-500 text-white scale-105 shadow-md shadow-emerald-500/30'
                : `${style.check} bg-[#fffcf7] dark:bg-slate-800`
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

          <button
            type="button"
            onClick={openEditor}
            title="Click to change emoji or edit habit"
            className={`pulse-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl cursor-pointer ${style.badge}`}
          >
            <span className="emoji-hover">{habit.emoji || '✨'}</span>
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`truncate text-sm sm:text-base font-bold transition-colors ${
                isCompletedToday
                  ? 'line-through text-emerald-700/75 dark:text-emerald-400/70'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {habit.title}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
              {habit.scheduledTime && (
                <button
                  type="button"
                  onClick={handleQuickBellToggle}
                  title={
                    habit.reminderEnabled
                      ? 'Reminders ON (click to turn off)'
                      : 'Reminders OFF (click to turn on)'
                  }
                  className={`pulse-btn whitespace-nowrap inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-semibold cursor-pointer ${
                    habit.reminderEnabled
                      ? 'bg-violet-100/90 text-violet-800 hover:bg-violet-200 dark:bg-violet-950/70 dark:text-violet-200'
                      : 'bg-[#ede3d4] text-slate-600 hover:bg-[#e4d7c4] dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span>⏰ {formatTime12h(habit.scheduledTime)}</span>
                  <span className="emoji-hover">{habit.reminderEnabled ? '🔔' : '🔕'}</span>
                </button>
              )}

              <span
                className={`whitespace-nowrap inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-bold transition-transform hover:scale-105 ${
                  streak > 0
                    ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-orange-800 dark:from-amber-950/80 dark:to-orange-950/60 dark:text-amber-300'
                    : 'bg-[#ede3d4] text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <span className="emoji-hover">🔥</span> {streak} {streak === 1 ? 'day' : 'days'}
              </span>

              {isFrozen && (
                <button
                  type="button"
                  onClick={toggleFreezePrompt}
                  title="Streak is frozen! Click to unfreeze"
                  className="pulse-btn whitespace-nowrap inline-flex items-center gap-1 rounded-lg bg-sky-200/80 px-2 py-0.5 font-bold text-sky-900 hover:bg-sky-300/80 dark:bg-sky-900/70 dark:text-sky-200 cursor-pointer"
                >
                  <span className="emoji-hover">🧊</span> Frozen
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons: Clean bottom row on mobile, right-aligned on desktop */}
        <div className="flex items-center justify-end gap-2 sm:gap-1 shrink-0 border-t border-[#e6dac8]/70 pt-2.5 sm:border-t-0 sm:pt-0 dark:border-slate-800/80">
          {!isCompletedToday && (
            <button
              type="button"
              onClick={() => onStartTimer(habit, 5)}
              title="Start Mini Focus Timer"
              className="pulse-btn rounded-xl px-2.5 py-1.5 sm:px-2 sm:py-2 text-xs font-bold text-slate-500 hover:bg-violet-100/70 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-violet-950/50 dark:hover:text-violet-300 cursor-pointer"
            >
              <span className="emoji-hover">⏱️</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleFreezePrompt}
            title={isFrozen ? 'Unfreeze streak' : 'Freeze streak while away'}
            className={`pulse-btn rounded-xl px-2.5 py-1.5 sm:px-2 sm:py-2 text-xs font-bold cursor-pointer ${
              isFrozen || showFreezePrompt
                ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                : 'text-slate-500 hover:bg-sky-100/70 hover:text-sky-700 dark:text-slate-400 dark:hover:bg-sky-950/40'
            }`}
          >
            <span className="emoji-hover">🧊</span>
          </button>

          <button
            type="button"
            onClick={openChallengePanel}
            title="Reschedule, Pause, Graduate, or Get Tips"
            className={`pulse-btn rounded-xl px-2.5 py-1.5 sm:px-2 sm:py-2 text-xs font-bold cursor-pointer ${
              showChallengePanel
                ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                : 'text-slate-500 hover:bg-amber-100/70 hover:text-amber-700 dark:text-slate-400 dark:hover:bg-amber-950/40'
            }`}
          >
            <span className="emoji-hover">💤</span>
          </button>

          <button
            type="button"
            onClick={openEditor}
            aria-label={`Edit habit "${habit.title}"`}
            title="Edit habit & emoji"
            className="pulse-btn rounded-xl px-2.5 py-1.5 sm:px-2 sm:py-2 text-xs font-bold text-slate-500 hover:bg-violet-100/70 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-violet-950/50 dark:hover:text-violet-300 cursor-pointer"
          >
            <span className="emoji-hover">✏️</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteClick}
            aria-label={`Remove habit "${habit.title}"`}
            className={`pulse-btn rounded-xl px-2.5 py-1.5 sm:px-2 sm:py-2 text-xs font-bold cursor-pointer ${
              confirmDelete
                ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm'
                : 'text-slate-500 hover:bg-rose-100/70 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
            }`}
          >
            {confirmDelete ? 'Delete?' : <span className="emoji-hover">🗑️</span>}
          </button>
        </div>
      </div>

      {/* Freeze / Unfreeze Prompt */}
      {showFreezePrompt && (
        <div className="animate-pop-in mt-3.5 rounded-xl border border-sky-300 bg-sky-50/90 p-3.5 dark:border-sky-800 dark:bg-sky-950/50 space-y-2.5">
          {isFrozen ? (
            <>
              <div>
                <p className="text-xs font-extrabold text-sky-900 dark:text-sky-200">
                  🧊 This habit streak is frozen (since {habit.frozenSince})
                </p>
                <p className="text-xs text-sky-800/90 dark:text-sky-300/80 mt-0.5">
                  Welcome back! Unfreeze your streak or mark today complete right now:
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFreezePrompt(false)}
                  className="pulse-btn rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-sky-100 dark:text-slate-300 dark:hover:bg-sky-900 cursor-pointer"
                >
                  Keep Frozen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFreezePrompt(false);
                    onUnfreeze(habit.id, false);
                  }}
                  className="pulse-btn rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-xs cursor-pointer"
                >
                  🔥 Unfreeze Only
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFreezePrompt(false);
                    onUnfreeze(habit.id, true);
                  }}
                  className="pulse-btn rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 shadow-xs cursor-pointer"
                >
                  ✓ Unfreeze &amp; Mark Complete
                </button>
              </div>
            </>
          ) : availableFreezes > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-sky-900 dark:text-sky-200">
                  🧊 Freeze &ldquo;{habit.title}&rdquo;? ({availableFreezes} left)
                </p>
                <p className="text-xs text-sky-800/90 dark:text-sky-300/80 mt-0.5">
                  Protects your streak while you are away or resting until you return to unfreeze it.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFreezePrompt(false)}
                  className="pulse-btn rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-sky-100 dark:text-slate-300 dark:hover:bg-sky-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFreezePrompt(false);
                    onFreeze(habit.id);
                  }}
                  className="pulse-btn rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  🧊 Freeze Streak
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-sky-900 dark:text-sky-200">
                🧊 No Streak Freezes left! Complete 7 more habit check-ins to earn your next shield.
              </p>
              <button
                type="button"
                onClick={() => setShowFreezePrompt(false)}
                className="pulse-btn rounded-lg px-2.5 py-1 text-xs font-bold text-sky-700 dark:text-sky-300 cursor-pointer"
              >
                OK
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reschedule / Challenge / Coach Tip / Pause / Mastered Drawer */}
      {showChallengePanel && (
        <div className="animate-pop-in mt-3.5 border-t border-[#e6dac8] pt-3.5 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4ede2]/90 p-2.5 dark:bg-slate-800/70">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              ⏰ Reschedule Time:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={rescheduleTime}
                onChange={(e) => setRescheduleTime(e.target.value)}
                className="rounded-lg border border-[#dfd2be] bg-[#fffcf7] px-2.5 py-1 text-xs font-semibold text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleSaveReschedule}
                className="pulse-btn rounded-lg bg-violet-600 px-3 py-1 text-xs font-bold text-white cursor-pointer"
              >
                Update Time
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Having a challenge? Tell us why for a quick tip (or before pausing):
            </p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {CHALLENGE_REASONS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setReasonText(chip)}
                  className={`pulse-btn rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    reasonText === chip
                      ? 'bg-fuchsia-600 text-white'
                      : 'bg-[#ede3d4] text-slate-700 hover:bg-violet-100 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="💬 Or write your own reason (e.g., too tired after work)..."
              maxLength={120}
              className="w-full rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-violet-500 focus:bg-[#fffcf7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
            />
          </div>

          {coachTip && (
            <div className="rounded-xl border border-amber-300/80 bg-amber-50/90 p-3 text-xs dark:border-amber-700/70 dark:bg-amber-950/35 space-y-2">
              <p className="font-extrabold text-amber-900 dark:text-amber-300">
                💡 {coachTip.title}
              </p>
              <p className="text-amber-800 dark:text-amber-200/90">{coachTip.tip}</p>
              {coachTip.suggestTimer && !isCompletedToday && (
                <button
                  type="button"
                  onClick={() => {
                    setShowChallengePanel(false);
                    onStartTimer(habit, 2);
                  }}
                  className="pulse-btn rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-600 cursor-pointer"
                >
                  ⏱️ Try 2-Min Mini Timer Now
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowChallengePanel(false);
                onMaster(habit.id);
              }}
              className="pulse-btn rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 cursor-pointer"
            >
              🏆 Mark Finished / Mastered
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowChallengePanel(false)}
                className="pulse-btn rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-[#ede3d4] dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep Going ✨
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowChallengePanel(false);
                  onPause(habit.id, reasonText.trim());
                }}
                className="pulse-btn rounded-xl bg-slate-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700 cursor-pointer"
              >
                💤 Pause / Abandon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}