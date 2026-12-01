import { useEffect, useRef, useState } from 'react';

function isNaturalVoice(voice) {
  return /natural|online|google|neural|samantha|aria|jenny|libby|sonia|serena|ava|daniel/i.test(
    voice.name
  );
}

export default function AppHeader({
  userName,
  onSaveUserName,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  voiceEnabled,
  onToggleVoice,
  speechSupported,
  availableVoices,
  selectedVoiceName,
  onSelectVoice,
  voiceStyle,
  onChangeVoiceStyle,
  onPreviewVoice,
  notificationPermission,
  onRequestNotifications,
}) {
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(userName);
  const menuRef = useRef(null);

  useEffect(() => {
    setNameDraft(userName);
  }, [userName]);

  useEffect(() => {
    if (!voiceMenuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setVoiceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [voiceMenuOpen]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    onSaveUserName(nameDraft.trim());
    setEditingName(false);
  };

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const naturalVoices = availableVoices.filter(isNaturalVoice);
  const otherVoices = availableVoices.filter((v) => !isNaturalVoice(v));

  return (
    <header className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
      <div className="flex items-center gap-3.5 group">
        <div className="animate-pulse-ring flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-amber-500 text-2xl shadow-lg shadow-fuchsia-500/25 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
          <span className="animate-float emoji-hover">⚡</span>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-fuchsia-400 dark:to-amber-300">
            HabitPulse
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            {userName ? `Hey ${userName}! • ` : ''}
            {formattedDate} <span className="emoji-hover">✨</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {editingName ? (
          <form onSubmit={handleNameSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Your name..."
              maxLength={30}
              autoFocus
              className="w-28 rounded-xl border border-violet-300 bg-[#faf5ec] px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-violet-500 focus:outline-none dark:border-violet-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="pulse-btn rounded-xl bg-violet-600 px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Save
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setNameDraft(userName);
              setEditingName(true);
            }}
            title="Click to change what we call you"
            className="pulse-btn group inline-flex items-center gap-1 rounded-xl border border-[#e6dac8] bg-[#faf5ec]/90 px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-[#fffcf7] dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 cursor-pointer"
          >
            <span className="emoji-hover-group">👋</span>
            <span>{userName ? userName : 'Set Name'}</span>
          </button>
        )}

        {notificationPermission !== 'unsupported' && (
          <button
            type="button"
            onClick={onRequestNotifications}
            disabled={notificationPermission === 'granted'}
            title={
              notificationPermission === 'granted'
                ? 'Desktop notifications enabled'
                : notificationPermission === 'denied'
                ? 'Browser desktop alerts are off — in-app popups & bell chimes still work!'
                : 'Enable desktop notifications for reminders'
            }
            className={`pulse-btn group inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shadow-xs ${
              notificationPermission === 'granted'
                ? 'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 cursor-default'
                : notificationPermission === 'denied'
                ? 'border border-[#e6dac8] bg-[#faf5ec]/90 text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 cursor-default'
                : 'bg-[#faf5ec]/90 text-violet-700 hover:bg-[#fffcf7] border border-[#e6dac8] dark:bg-slate-900 dark:text-violet-300 dark:border-violet-800 cursor-pointer'
            }`}
          >
            <span className="emoji-hover-group">🔔</span>
            <span>
              {notificationPermission === 'granted'
                ? 'Alerts On'
                : notificationPermission === 'denied'
                ? 'In-App Alerts'
                : 'Enable Alerts'}
            </span>
          </button>
        )}

        {speechSupported ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setVoiceMenuOpen((open) => !open)}
              aria-expanded={voiceMenuOpen}
              className={`pulse-btn group inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shadow-xs cursor-pointer ${
                soundEnabled && voiceEnabled
                  ? 'bg-fuchsia-100/90 text-fuchsia-800 border border-fuchsia-200 hover:bg-fuchsia-200/70 dark:bg-fuchsia-950/70 dark:text-fuchsia-200 dark:border-fuchsia-800'
                  : 'border border-[#e6dac8] bg-[#faf5ec]/90 text-slate-700 hover:bg-[#fffcf7] dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300'
              }`}
            >
              <span className="emoji-hover-group">
                {soundEnabled && voiceEnabled ? '🗣️' : '🔔'}
              </span>
              <span>{soundEnabled && voiceEnabled ? 'Voice + Bells' : 'Bells Only'}</span>
              <span className="text-[10px] opacity-75">▾</span>
            </button>

            {voiceMenuOpen && (
              <div className="animate-pop-in fixed left-4 right-4 mt-2 sm:absolute sm:left-auto sm:right-0 sm:w-80 rounded-2xl border border-[#e6dac8] bg-[#faf5ec] p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Reminder Audio
                  </span>
                  <button
                    type="button"
                    onClick={onToggleVoice}
                    className={`pulse-btn rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      soundEnabled && voiceEnabled
                        ? 'bg-fuchsia-600 text-white'
                        : 'bg-stone-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {soundEnabled && voiceEnabled ? '🗣️ Voice On' : '🔔 Bells Only'}
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="voice-select"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Choose Natural Voice ({availableVoices.length} available)
                  </label>
                  <select
                    id="voice-select"
                    value={selectedVoiceName}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      onSelectVoice(nextName);
                      onPreviewVoice(nextName, voiceStyle);
                    }}
                    className="w-full rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-2 text-xs font-medium text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">✨ Auto (Best Natural Voice)</option>
                    {naturalVoices.length > 0 && (
                      <optgroup label="⭐ Best Natural / Online Voices">
                        {naturalVoices.map((v) => (
                          <option key={v.name} value={v.name}>
                            ⭐ {v.name} ({v.lang})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {otherVoices.length > 0 && (
                      <optgroup label="Standard Device Voices">
                        {otherVoices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Voice Vibe
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'energetic', label: '⚡ Energetic' },
                      { id: 'warm', label: '😊 Warm' },
                      { id: 'calm', label: '🧘 Calm' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onChangeVoiceStyle(opt.id);
                          onPreviewVoice(selectedVoiceName, opt.id);
                        }}
                        className={`pulse-btn rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
                          voiceStyle === opt.id
                            ? 'bg-violet-600 text-white shadow-xs'
                            : 'bg-[#efe6d8] text-slate-700 hover:bg-violet-100 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onPreviewVoice(selectedVoiceName, voiceStyle)}
                  className="pulse-btn w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:from-violet-700 hover:to-fuchsia-700 cursor-pointer"
                >
                  ▶ Preview Voice Now
                </button>

                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  💡 Tip: Microsoft Edge includes free ultra-realistic <strong>Online (Natural)</strong> human voices (like Sonia, Libby &amp; Aria), and Chrome includes <strong>Google</strong> voices!
                </p>
              </div>
            )}
          </div>
        ) : (
          <span
            title="Privacy browsers disable spoken voice; Bell chimes are active!"
            className="inline-flex items-center gap-1 rounded-xl border border-[#e6dac8] bg-[#faf5ec]/90 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300"
          >
            <span>🔔</span>
            <span>Bells Mode</span>
          </span>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute all sounds' : 'Unmute sounds'}
          aria-label="Toggle all sound effects"
          className="pulse-btn group inline-flex items-center justify-center rounded-xl border border-[#e6dac8] bg-[#faf5ec]/90 px-3 py-2 text-sm shadow-xs backdrop-blur-sm hover:bg-[#fffcf7] dark:border-slate-800 dark:bg-slate-900/90 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="emoji-hover-group">{soundEnabled ? '🔊' : '🔇'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="pulse-btn group inline-flex items-center justify-center rounded-xl border border-[#e6dac8] bg-[#faf5ec]/90 px-3 py-2 text-sm shadow-xs backdrop-blur-sm hover:bg-[#fffcf7] dark:border-slate-800 dark:bg-slate-900/90 dark:hover:bg-slate-800 cursor-pointer"
        >
          <span className="emoji-hover-group">{theme === 'dark' ? '☀️' : '🌙'}</span>
        </button>
      </div>
    </header>
  );
}