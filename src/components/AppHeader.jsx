export default function AppHeader({
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  notificationPermission,
  onRequestNotifications,
}) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4">
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-amber-500 text-2xl shadow-lg shadow-fuchsia-500/25">
          <span className="animate-float">⚡</span>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 bg-clip-text text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-amber-300">
            HabitPulse
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            {formattedDate} ✨
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {notificationPermission !== 'unsupported' && (
          <button
            type="button"
            onClick={onRequestNotifications}
            disabled={notificationPermission === 'granted'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-xs transition-all ${
              notificationPermission === 'granted'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 cursor-default'
                : notificationPermission === 'denied'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                : 'bg-white/90 text-violet-700 hover:bg-violet-50 border border-violet-200 dark:bg-slate-900 dark:text-violet-300 dark:border-violet-800 cursor-pointer active:scale-95'
            }`}
          >
            <span>🔔</span>
            <span>
              {notificationPermission === 'granted'
                ? 'Alerts On'
                : notificationPermission === 'denied'
                ? 'Blocked'
                : 'Enable Alerts'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute celebration sound' : 'Turn on celebration sound'}
          aria-label="Toggle celebration sound"
          className="inline-flex items-center justify-center rounded-xl border border-white/80 bg-white/85 px-3 py-2 text-sm shadow-xs backdrop-blur-sm hover:bg-white dark:border-slate-800 dark:bg-slate-900/90 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="inline-flex items-center justify-center rounded-xl border border-white/80 bg-white/85 px-3 py-2 text-sm shadow-xs backdrop-blur-sm hover:bg-white dark:border-slate-800 dark:bg-slate-900/90 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}