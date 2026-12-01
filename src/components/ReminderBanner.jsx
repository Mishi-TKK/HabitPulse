export default function ReminderBanner({ alert, userName, onSnooze, onComplete, onDismiss }) {
  if (!alert) return null;

  const isFinal = alert.stage === 'final';
  const isFiveMin = alert.stage === '5m';
  const isSnoozed = alert.stage === 'snooze';
  const isUnfrozen = alert.stage === 'unfrozen';
  const greet = userName ? `Hey ${userName}! ` : 'Hey! ';

  const heading = isUnfrozen
    ? `🔥 ${greet}Your streak is back on!`
    : isFinal
    ? `${greet}It's time for ${alert.title}!`
    : isFiveMin
    ? `${userName ? `Hey ${userName}, ` : ''}5-Minute Warning!`
    : isSnoozed
    ? `${userName ? `Hey ${userName}, ` : ''}Snoozed Reminder!`
    : `${userName ? `Hey ${userName}, ` : ''}Upcoming Habit Reminder`;

  const subtext = isUnfrozen
    ? `${alert.title} is unfrozen and ready—want to mark today complete?`
    : isFinal
    ? `Yay! Let's do this — you've got this! 💪`
    : `${alert.title} starts in ${alert.minutesLeft} ${
        alert.minutesLeft === 1 ? 'minute' : 'minutes'
      }!`;

  return (
    <div
      role="alert"
      className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[420px] z-40 animate-pop-in rounded-2xl p-4 text-white shadow-2xl ${
        isUnfrozen
          ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/35 ring-2 ring-white/40'
          : isFinal
          ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 shadow-emerald-500/35 ring-2 ring-white/40'
          : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-fuchsia-500/35'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none animate-dance">
            {isUnfrozen ? '🔥' : isFinal ? '🎉' : alert.emoji || '⏰'}
          </span>
          <div>
            <p className="text-sm font-extrabold">{heading}</p>
            <p className="mt-0.5 text-xs font-medium text-white/95">{subtext}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss reminder"
          className="pulse-btn rounded-xl p-1 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        {!isFinal && !isUnfrozen && (
          <button
            type="button"
            onClick={() => onSnooze(alert.habitId)}
            className="pulse-btn group rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/30 cursor-pointer"
          >
            <span className="emoji-hover-group">💤</span> Snooze 5m
          </button>
        )}

        {(isFinal || isUnfrozen) && (
          <button
            type="button"
            onClick={() => {
              onComplete(alert.habitId);
              onDismiss();
            }}
            className="pulse-btn rounded-xl bg-white px-3.5 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-50 cursor-pointer shadow-xs"
          >
            ✓ Mark Complete
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          className="pulse-btn rounded-xl bg-black/20 px-3 py-1.5 text-xs font-bold text-white/90 hover:bg-black/30 cursor-pointer"
        >
          {isUnfrozen ? 'Later' : 'Dismiss'}
        </button>
      </div>
    </div>
  );
}