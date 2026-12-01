const HABITS_KEY = 'habit_tracker_habits';
const SETTINGS_KEY = 'habit_tracker_settings';

export function loadHabits() {
  try {
    const raw = localStorage.getItem(HABITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load habits from localStorage:', err);
    return [];
  }
}

export function saveHabits(habits) {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch (err) {
    console.error('Failed to save habits to localStorage:', err);
  }
}

export function loadSettings() {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const defaults = {
    theme: prefersDark ? 'dark' : 'light',
    soundEnabled: true,
    voiceEnabled: true,
    voiceName: '',
    voiceStyle: 'energetic',
    userName: '',
    focusSessionsCompleted: 0,
    revivedCount: 0,
    freezesUsedCount: 0,
  };

  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : defaults.theme,
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
        voiceEnabled:
          typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : defaults.voiceEnabled,
        voiceName: typeof parsed.voiceName === 'string' ? parsed.voiceName : defaults.voiceName,
        voiceStyle: ['energetic', 'warm', 'calm'].includes(parsed.voiceStyle)
          ? parsed.voiceStyle
          : defaults.voiceStyle,
        userName: typeof parsed.userName === 'string' ? parsed.userName : defaults.userName,
        focusSessionsCompleted:
          typeof parsed.focusSessionsCompleted === 'number' ? parsed.focusSessionsCompleted : 0,
        revivedCount: typeof parsed.revivedCount === 'number' ? parsed.revivedCount : 0,
        freezesUsedCount:
          typeof parsed.freezesUsedCount === 'number' ? parsed.freezesUsedCount : 0,
      };
    }
  } catch (err) {
    console.error('Failed to load settings from localStorage:', err);
  }

  return defaults;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage:', err);
  }
}