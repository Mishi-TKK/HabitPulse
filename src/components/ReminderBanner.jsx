export default function ReminderBanner({ alert, onDismiss }) {
  if (!alert) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-40 animate-pop-in rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 text-white shadow-2xl shadow-fuchsia-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none animate-dance">{alert.emoji || '⏰'}</span>
          <div>
            <p className="text-sm font-extrabold">Upcoming Habit Reminder!</p>
            <p className="mt-0.5 text-xs font-medium text-white/90">
              <span className="font-bold">{alert.title}</span> starts in{' '}
              {alert.minutesLeft} {alert.minutesLeft === 1 ? 'minute' : 'minutes'}!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss reminder"
          className="rounded-xl p-1 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}