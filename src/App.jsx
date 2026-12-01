import { useCallback, useEffect, useRef, useState } from 'react';
import AppHeader from './components/AppHeader';
import WeeklyProgressVisualizer from './components/WeeklyProgressVisualizer';
import HabitForm from './components/HabitForm';
import HabitList from './components/HabitList';
import HistoryView from './components/HistoryView';
import BadgesView from './components/BadgesView';
import FocusTimerModal from './components/FocusTimerModal';
import CelebrationOverlay from './components/CelebrationOverlay';
import ReminderBanner from './components/ReminderBanner';
import { getDateRange, getLocalDateString, getReminderTiming } from './utils/dateUtils';
import { loadHabits, loadSettings, saveHabits, saveSettings } from './utils/storage';

const FLOATING_BG_ITEMS = [
  { icon: '✨', left: '6%', duration: '18s', delay: '-2s', size: 'text-2xl' },
  { icon: '🫧', left: '14%', duration: '23s', delay: '-11s', size: 'text-3xl' },
  { icon: '🌟', left: '22%', duration: '16s', delay: '-6s', size: 'text-xl' },
  { icon: '🎈', left: '31%', duration: '25s', delay: '-14s', size: 'text-3xl' },
  { icon: '🦋', left: '42%', duration: '20s', delay: '-4s', size: 'text-2xl' },
  { icon: '💫', left: '53%', duration: '17s', delay: '-9s', size: 'text-2xl' },
  { icon: '🌸', left: '64%', duration: '22s', delay: '-15s', size: 'text-2xl' },
  { icon: '🫧', left: '73%', duration: '19s', delay: '-3s', size: 'text-3xl' },
  { icon: '⚡', left: '83%', duration: '15s', delay: '-10s', size: 'text-xl' },
  { icon: '💎', left: '91%', duration: '24s', delay: '-7s', size: 'text-2xl' },
  { icon: '🍀', left: '27%', duration: '27s', delay: '-19s', size: 'text-2xl' },
  { icon: '🌈', left: '78%', duration: '26s', delay: '-17s', size: 'text-3xl' },
];

const TWINKLE_STARS = [
  { top: '12%', left: '10%', delay: '0s' },
  { top: '24%', left: '88%', delay: '1.1s' },
  { top: '58%', left: '7%', delay: '2.2s' },
  { top: '72%', left: '92%', delay: '0.7s' },
  { top: '42%', left: '94%', delay: '1.8s' },
];

const ENCOURAGING_PHRASES = [
  (title, name) =>
    name
      ? `Hey ${name}! It's time for ${title}! Yay, let's do this!`
      : `Hey! It's time for ${title}! Yay, let's do this!`,
  (title, name) =>
    name
      ? `Yay ${name}! It's time for ${title}! Let's crush it today!`
      : `Yay! It's time for ${title}! Let's crush it today!`,
  (title, name) =>
    name
      ? `Woohoo ${name}! Time for ${title}! Let's go, you've got this!`
      : `Woohoo! Time for ${title}! Let's go, you've got this!`,
];

const STYLE_CONFIG = {
  energetic: { rate: 1.06, pitch: 1.05 },
  warm: { rate: 0.98, pitch: 1.02 },
  calm: { rate: 0.9, pitch: 0.98 },
};

function playCelebrationSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.32);
    });
  } catch {
    // Ignore audio errors
  }
}

function playReminderBell(isFinal = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const rings = isFinal ? [0, 0.28, 0.56] : [0, 0.3];
    rings.forEach((delay) => {
      [880, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(idx === 0 ? 0.18 : 0.09, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.48);
      });
    });
  } catch {
    // Ignore audio errors
  }
}

function pickBestVoice(voices, preferredName) {
  if (!voices.length) return null;
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }

  const english = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
  const pool = english.length ? english : voices;

  const preferredKeywords = [
    'Natural',
    'Online',
    'Sonia',
    'Libby',
    'Aria',
    'Jenny',
    'Google UK English Female',
    'Google US English',
    'Samantha',
    'Ava',
    'Serena',
    'Karen',
    'Daniel',
  ];

  for (const kw of preferredKeywords) {
    const match = pool.find((v) => v.name.includes(kw));
    if (match) return match;
  }

  return pool.find((v) => !v.name.toLowerCase().includes('espeak')) || pool[0];
}

function speakReminder(text, voices, preferredName, voiceStyle = 'energetic') {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const currentVoices = voices.length ? voices : window.speechSynthesis.getVoices();
    const chosenVoice = pickBestVoice(currentVoices, preferredName);

    const utterance = new SpeechSynthesisUtterance(text);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    const cfg = STYLE_CONFIG[voiceStyle] || STYLE_CONFIG.energetic;
    const isNeural = chosenVoice && /natural|online|google|neural/i.test(chosenVoice.name);
    utterance.rate = cfg.rate;
    utterance.pitch = isNeural ? 1.0 : cfg.pitch;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech errors
  }
}

function stopSpeech() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
}

function buildUnfrozenUpdates(habit) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);
  const bridged = habit.frozenSince ? getDateRange(habit.frozenSince, yesterdayStr) : [];
  const mergedFrozen = Array.from(new Set([...(habit.frozenDates || []), ...bridged]));

  return {
    isFrozen: false,
    frozenSince: null,
    frozenDates: mergedFrozen,
    reminderProgress: null,
  };
}

export default function App() {
  const initialSettings = useRef(loadSettings());
  const [habits, setHabits] = useState(() => loadHabits());
  const [theme, setTheme] = useState(() => initialSettings.current.theme);
  const [soundEnabled, setSoundEnabled] = useState(() => initialSettings.current.soundEnabled);
  const [voiceEnabled, setVoiceEnabled] = useState(() => initialSettings.current.voiceEnabled);
  const [voiceName, setVoiceName] = useState(() => initialSettings.current.voiceName);
  const [voiceStyle, setVoiceStyle] = useState(() => initialSettings.current.voiceStyle);
  const [userName, setUserName] = useState(() => initialSettings.current.userName);
  const [focusSessionsCompleted, setFocusSessionsCompleted] = useState(
    () => initialSettings.current.focusSessionsCompleted
  );
  const [revivedCount, setRevivedCount] = useState(() => initialSettings.current.revivedCount);
  const [freezesUsedCount, setFreezesUsedCount] = useState(
    () => initialSettings.current.freezesUsedCount
  );

  const [activeTab, setActiveTab] = useState('today');
  const [timerSession, setTimerSession] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [hideNamePrompt, setHideNamePrompt] = useState(false);

  const [availableVoices, setAvailableVoices] = useState([]);
  const [celebration, setCelebration] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const habitsRef = useRef(habits);
  const activeAlertRef = useRef(activeAlert);
  const soundEnabledRef = useRef(soundEnabled);
  const voiceEnabledRef = useRef(voiceEnabled);
  const voiceNameRef = useRef(voiceName);
  const voiceStyleRef = useRef(voiceStyle);
  const userNameRef = useRef(userName);
  const availableVoicesRef = useRef(availableVoices);
  const celebrationTimerRef = useRef(null);

  const totalCompletions = habits.reduce((sum, h) => sum + (h.completedDates?.length || 0), 0);
  const availableFreezes = Math.max(0, 3 + Math.floor(totalCompletions / 7) - freezesUsedCount);

  useEffect(() => {
    activeAlertRef.current = activeAlert;
  }, [activeAlert]);

  useEffect(() => {
    if (!speechSupported) return;

    const updateVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const english = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      const list = english.length ? english : all;
      setAvailableVoices(list);
      availableVoicesRef.current = list;
    };

    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, [speechSupported]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    voiceEnabledRef.current = voiceEnabled;
    voiceNameRef.current = voiceName;
    voiceStyleRef.current = voiceStyle;
    userNameRef.current = userName;

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings({
      theme,
      soundEnabled,
      voiceEnabled,
      voiceName,
      voiceStyle,
      userName,
      focusSessionsCompleted,
      revivedCount,
      freezesUsedCount,
    });
  }, [
    theme,
    soundEnabled,
    voiceEnabled,
    voiceName,
    voiceStyle,
    userName,
    focusSessionsCompleted,
    revivedCount,
    freezesUsedCount,
  ]);

  const triggerCelebration = useCallback((title, emoji = '🎉') => {
    if (soundEnabledRef.current) {
      playCelebrationSound();
    }
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebration({
      id: Date.now(),
      habitTitle: title,
      emoji,
    });
    celebrationTimerRef.current = setTimeout(() => {
      setCelebration(null);
    }, 3200);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) stopSpeech();
      return next;
    });
  };

  const handleToggleVoice = () => {
    const nameGreeting = userNameRef.current ? ` ${userNameRef.current}` : '';
    if (!soundEnabled) {
      setSoundEnabled(true);
      setVoiceEnabled(true);
      speakReminder(
        `Hey${nameGreeting}! Voice reminders are on! Yay, let's do this!`,
        availableVoicesRef.current,
        voiceNameRef.current,
        voiceStyleRef.current
      );
      return;
    }
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (next) {
        speakReminder(
          `Hey${nameGreeting}! Voice reminders are on! Yay, let's do this!`,
          availableVoicesRef.current,
          voiceNameRef.current,
          voiceStyleRef.current
        );
      } else {
        stopSpeech();
      }
      return next;
    });
  };

  const handlePreviewVoice = (chosenName, chosenStyle) => {
    if (!soundEnabled) setSoundEnabled(true);
    if (!voiceEnabled) setVoiceEnabled(true);
    const todayStr = getLocalDateString();
    const unfinishedHabit = habits.find(
      (h) => (!h.status || h.status === 'active') && !(h.completedDates || []).includes(todayStr)
    );
    const namePart = userName ? ` ${userName}` : '';

    let previewText;
    if (unfinishedHabit) {
      previewText = `Hey${namePart}! It's time for ${unfinishedHabit.title}! Yay, let's do this!`;
    } else if (habits.length > 0) {
      previewText = `Hey${namePart}! All your habits are done for today! Yay, way to go!`;
    } else {
      previewText = `Hey${namePart}! This is how your habit reminder will sound! Yay, let's do this!`;
    }

    speakReminder(
      previewText,
      availableVoicesRef.current,
      chosenName,
      chosenStyle
    );
  };

  const handleSaveNamePrompt = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    setNameInput('');
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch (err) {
      console.error('Notification permission request failed:', err);
    }
  };

  const checkReminders = useCallback(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const todayStr = getLocalDateString(now);
    const currentHabits = habitsRef.current;
    const currentName = userNameRef.current;

    const updatesById = new Map();

    for (const habit of currentHabits) {
      if (habit.status && habit.status !== 'active') continue;
      if (habit.isFrozen) continue;
      if (!habit.reminderEnabled || !habit.scheduledTime) continue;
      if ((habit.completedDates || []).includes(todayStr)) continue;

      const timing = getReminderTiming(habit.scheduledTime, now);
      if (!timing) continue;
      const { diffMs } = timing;

      const prevProgress =
        habit.reminderProgress?.date === todayStr
          ? habit.reminderProgress
          : { date: todayStr, sent15: false, sent5: false, sentNow: false, snoozeUntil: null };

      let stage = null;
      let nextProgress = { ...prevProgress };

      const fiveMinMs = 5 * 60 * 1000;
      const fifteenMinMs = 15 * 60 * 1000;
      const finalGraceMs = -2 * 60 * 1000;

      if (diffMs <= 0 && diffMs >= finalGraceMs && !prevProgress.sentNow) {
        stage = 'final';
        nextProgress.sentNow = true;
        nextProgress.snoozeUntil = null;
      } else if (diffMs > 0 && diffMs <= fiveMinMs && !prevProgress.sent5) {
        stage = '5m';
        nextProgress.sent5 = true;
        nextProgress.snoozeUntil = null;
      } else if (
        diffMs > 0 &&
        prevProgress.snoozeUntil &&
        nowMs >= prevProgress.snoozeUntil
      ) {
        stage = 'snooze';
        nextProgress.snoozeUntil = null;
      } else if (diffMs > fiveMinMs && diffMs <= fifteenMinMs && !prevProgress.sent15) {
        stage = '15m';
        nextProgress.sent15 = true;
      }

      if (stage) {
        updatesById.set(habit.id, nextProgress);

        const minutesLeft = Math.max(1, Math.ceil(diffMs / 60000));
        const isFinal = stage === 'final';

        if (soundEnabledRef.current) {
          playReminderBell(isFinal);
          if (isFinal && voiceEnabledRef.current) {
            const pickPhrase =
              ENCOURAGING_PHRASES[Math.floor(Math.random() * ENCOURAGING_PHRASES.length)];
            setTimeout(() => {
              speakReminder(
                pickPhrase(habit.title, currentName),
                availableVoicesRef.current,
                voiceNameRef.current,
                voiceStyleRef.current
              );
            }, 700);
          }
        }

        try {
          if ('Notification' in window && Notification.permission === 'granted') {
            const greet = currentName ? `Hey ${currentName}! ` : 'Hey! ';
            const notifTitle = isFinal
              ? `🎉 ${greet}It's time for ${habit.title}!`
              : `${habit.emoji || '⏰'} ${
                  stage === '5m' ? `${greet}5-Minute Warning!` : `${greet}Habit Reminder`
                }`;
            const notifBody = isFinal
              ? `Yay, let's do this! Time to start "${habit.title}"!`
              : `"${habit.title}" starts in ${minutesLeft} ${
                  minutesLeft === 1 ? 'minute' : 'minutes'
                }!`;

            new Notification(notifTitle, { body: notifBody });
          }
        } catch {
          // Safe fallback
        }

        setActiveAlert({
          habitId: habit.id,
          title: habit.title,
          emoji: habit.emoji || '⏰',
          minutesLeft,
          stage,
        });
      }
    }

    if (updatesById.size > 0) {
      setHabits((prev) =>
        prev.map((h) =>
          updatesById.has(h.id)
            ? { ...h, reminderProgress: updatesById.get(h.id) }
            : h
        )
      );
    }
  }, []);

  useEffect(() => {
    habitsRef.current = habits;
    saveHabits(habits);
    checkReminders();
  }, [habits, checkReminders]);

  useEffect(() => {
    const intervalId = setInterval(checkReminders, 10000);
    return () => clearInterval(intervalId);
  }, [checkReminders]);

  const handleSnoozeReminder = (habitId) => {
    stopSpeech();
    const todayStr = getLocalDateString();
    const snoozeUntil = Date.now() + 5 * 60 * 1000;

    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const baseProgress =
          habit.reminderProgress?.date === todayStr
            ? habit.reminderProgress
            : { date: todayStr, sent15: true, sent5: false, sentNow: false, snoozeUntil: null };
        return {
          ...habit,
          reminderProgress: { ...baseProgress, snoozeUntil },
        };
      })
    );
    setActiveAlert(null);
  };

  const handleAddHabit = ({ title, emoji, color, scheduledTime, reminderEnabled }) => {
    const newHabit = {
      id: crypto.randomUUID(),
      title,
      emoji,
      color,
      scheduledTime,
      reminderEnabled,
      status: 'active',
      isFrozen: false,
      frozenSince: null,
      createdAt: getLocalDateString(),
      completedDates: [],
      frozenDates: [],
      reminderProgress: null,
    };
    setHabits((prev) => [newHabit, ...prev]);
  };

  const handleUpdateHabit = (id, updates) => {
    setHabits((prev) =>
      prev.map((habit) => (habit.id === id ? { ...habit, ...updates } : habit))
    );
  };

  const handleDeleteHabit = (id) => {
    const todayStr = getLocalDateString();
    setHabits((prev) =>
      prev.flatMap((habit) => {
        if (habit.id !== id) return [habit];
        if ((habit.completedDates || []).length > 0) {
          return [{ ...habit, status: 'archived', isFrozen: false, archivedAt: todayStr }];
        }
        return [];
      })
    );
    if (activeAlert?.habitId === id) {
      stopSpeech();
      setActiveAlert(null);
    }
  };

  const handleClearCompletedToday = () => {
    const todayStr = getLocalDateString();
    setHabits((prev) =>
      prev.map((h) => {
        const isActive = !h.status || h.status === 'active';
        const doneToday = (h.completedDates || []).includes(todayStr);
        if (isActive && doneToday) {
          return { ...h, status: 'archived', isFrozen: false, archivedAt: todayStr };
        }
        return h;
      })
    );
  };

  const handlePermanentDeleteHabit = (id) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
    if (activeAlert?.habitId === id) {
      stopSpeech();
      setActiveAlert(null);
    }
  };

  const markHabitCompletedForDate = useCallback(
    (id, dateStr) => {
      const todayStr = getLocalDateString();
      const targetHabit = habitsRef.current.find((h) => h.id === id);
      if (!targetHabit) return;

      if (targetHabit.isFrozen && targetHabit.frozenSince === todayStr && dateStr === todayStr) {
        setFreezesUsedCount((c) => Math.max(0, c - 1));
      }

      setHabits((prev) =>
        prev.map((habit) => {
          if (habit.id !== id) return habit;
          const completed = habit.completedDates || [];
          const nextCompleted = completed.includes(dateStr) ? completed : [...completed, dateStr];
          const unfrozenFields = habit.isFrozen ? buildUnfrozenUpdates(habit) : {};
          return {
            ...habit,
            ...unfrozenFields,
            completedDates: nextCompleted,
          };
        })
      );

      if (dateStr === todayStr) {
        if (activeAlertRef.current?.habitId === id) {
          stopSpeech();
          setActiveAlert(null);
        }
        triggerCelebration(targetHabit.title, targetHabit.emoji || '🎉');
      }
    },
    [triggerCelebration]
  );

  const handleToggleDate = useCallback(
    (id, dateStr) => {
      const targetHabit = habitsRef.current.find((h) => h.id === id);
      if (!targetHabit) return;

      const isCheckingOn = !(targetHabit.completedDates || []).includes(dateStr);
      if (isCheckingOn) {
        markHabitCompletedForDate(id, dateStr);
        return;
      }

      setHabits((prev) =>
        prev.map((habit) => {
          if (habit.id !== id) return habit;
          return {
            ...habit,
            completedDates: (habit.completedDates || []).filter((d) => d !== dateStr),
          };
        })
      );
    },
    [markHabitCompletedForDate]
  );

  const handleToggleHabit = useCallback(
    (id) => {
      handleToggleDate(id, getLocalDateString());
    },
    [handleToggleDate]
  );

  const handleFreezeHabit = (id) => {
    if (availableFreezes <= 0) return;
    const todayStr = getLocalDateString();
    setFreezesUsedCount((c) => c + 1);
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, isFrozen: true, frozenSince: todayStr } : h
      )
    );
  };

  const handleUnfreezeHabit = (id, markDone = false) => {
    const target = habitsRef.current.find((h) => h.id === id);
    if (!target) return;

    const todayStr = getLocalDateString();
    if (markDone) {
      markHabitCompletedForDate(id, todayStr);
      return;
    }

    if (target.frozenSince === todayStr) {
      setFreezesUsedCount((c) => Math.max(0, c - 1));
    }

    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...buildUnfrozenUpdates(h) } : h))
    );

    if (soundEnabledRef.current) {
      playCelebrationSound();
    }
    setActiveAlert({
      habitId: id,
      title: target.title,
      emoji: target.emoji || '🔥',
      minutesLeft: 0,
      stage: 'unfrozen',
    });
  };

  const handlePauseHabit = (id, reason) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, status: 'paused', isFrozen: false, pauseReason: reason, pausedAt: getLocalDateString() }
          : h
      )
    );
  };

  const handleMasterHabit = (id) => {
    const target = habits.find((h) => h.id === id);
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, status: 'mastered', isFrozen: false, masteredAt: getLocalDateString() }
          : h
      )
    );
    if (target) {
      triggerCelebration(`Mastered: ${target.title}!`, '🏆');
    }
  };

  const handleReviveHabit = (id) => {
    setRevivedCount((c) => c + 1);
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: 'active', isFrozen: false, reminderProgress: null } : h
      )
    );
    setActiveTab('today');
  };

  const handleRestartMastered = (id) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: 'active', isFrozen: false, reminderProgress: null } : h
      )
    );
    setActiveTab('today');
  };

  const handleCompleteFocusTimer = useCallback(
    (habitId) => {
      setFocusSessionsCompleted((c) => c + 1);
      setTimerSession(null);
      markHabitCompletedForDate(habitId, getLocalDateString());
    },
    [markHabitCompletedForDate]
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#efe5d8] via-[#f1e4dc] to-[#e8dfee] dark:from-slate-950 dark:via-indigo-950/70 dark:to-fuchsia-950/40 transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0" aria-hidden="true">
        <div className="animate-blob absolute -top-24 -left-24 h-96 w-96 rounded-full bg-rose-300/30 blur-3xl dark:bg-fuchsia-700/20" />
        <div className="animate-blob-slow absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-300/30 blur-3xl dark:bg-indigo-600/20" />
        <div className="animate-blob absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-700/20" />

        {FLOATING_BG_ITEMS.map((item, idx) => (
          <span
            key={idx}
            style={{
              left: item.left,
              animationDuration: item.duration,
              animationDelay: item.delay,
            }}
            className={`animate-rise absolute top-0 ${item.size} opacity-40 dark:opacity-30`}
          >
            {item.icon}
          </span>
        ))}

        {TWINKLE_STARS.map((star, idx) => (
          <span
            key={`star-${idx}`}
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
            }}
            className="animate-twinkle absolute text-xl text-amber-500/80 dark:text-amber-300"
          >
            ✦
          </span>
        ))}
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-5">
        <AppHeader
          userName={userName}
          onSaveUserName={setUserName}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          voiceEnabled={voiceEnabled}
          onToggleVoice={handleToggleVoice}
          speechSupported={speechSupported}
          availableVoices={availableVoices}
          selectedVoiceName={voiceName}
          onSelectVoice={setVoiceName}
          voiceStyle={voiceStyle}
          onChangeVoiceStyle={setVoiceStyle}
          onPreviewVoice={handlePreviewVoice}
          notificationPermission={notificationPermission}
          onRequestNotifications={handleRequestNotifications}
        />

        {!userName && !hideNamePrompt && (
          <form
            onSubmit={handleSaveNamePrompt}
            className="animate-pop-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#e6dac8] bg-[#faf5ec]/90 px-4 py-3 shadow-md backdrop-blur-md dark:border-violet-800 dark:bg-slate-900/90"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-2xl emoji-hover">👋</span>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  What would you like to be called?
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  We&apos;ll cheer you on by name when your habit reminders ring!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g., Mishi"
                maxLength={30}
                className="w-36 sm:w-40 rounded-xl border border-[#dfd2be] bg-[#f4ede2] px-3 py-1.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-violet-500 focus:bg-[#fffcf7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
              />
              <button
                type="submit"
                className="pulse-btn rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setHideNamePrompt(true)}
                aria-label="Skip name setup"
                className="pulse-btn rounded-xl px-2 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </form>
        )}

        <nav
          aria-label="HabitPulse sections"
          className="grid grid-cols-3 gap-2 rounded-2xl border border-[#e6dac8] bg-[#faf5ec]/85 p-1.5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85"
        >
          {[
            { id: 'today', emoji: '🎯', label: 'Today' },
            { id: 'history', emoji: '📜', label: 'History' },
            { id: 'badges', emoji: '🏅', label: 'Trophies' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pulse-btn group flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-fuchsia-500/20'
                  : 'text-slate-700 hover:bg-[#efe6d8] dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="emoji-hover-group">{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {activeTab === 'today' && (
          <div className="space-y-6">
            <WeeklyProgressVisualizer habits={habits} userName={userName} />

            <HabitForm
              onAddHabit={handleAddHabit}
              notificationPermission={notificationPermission}
              onRequestNotifications={handleRequestNotifications}
            />

            <HabitList
              habits={habits}
              availableFreezes={availableFreezes}
              onToggleHabit={handleToggleHabit}
              onUpdateHabit={handleUpdateHabit}
              onDeleteHabit={handleDeleteHabit}
              onClearCompleted={handleClearCompletedToday}
              onStartTimer={(habit, minutes) => setTimerSession({ habit, minutes })}
              onFreezeHabit={handleFreezeHabit}
              onUnfreezeHabit={handleUnfreezeHabit}
              onPauseHabit={handlePauseHabit}
              onMasterHabit={handleMasterHabit}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            habits={habits}
            onToggleDate={handleToggleDate}
            onReviveHabit={handleReviveHabit}
            onRestartMastered={handleRestartMastered}
            onDeleteForever={handlePermanentDeleteHabit}
            onOpenTodayTab={() => setActiveTab('today')}
          />
        )}

        {activeTab === 'badges' && (
          <BadgesView
            habits={habits}
            availableFreezes={availableFreezes}
            totalCompletions={totalCompletions}
            focusSessionsCompleted={focusSessionsCompleted}
            revivedCount={revivedCount}
          />
        )}
      </main>

      <FocusTimerModal
        habit={timerSession?.habit}
        initialMinutes={timerSession?.minutes || 5}
        onComplete={handleCompleteFocusTimer}
        onClose={() => setTimerSession(null)}
      />

      <CelebrationOverlay celebration={celebration} userName={userName} />
      <ReminderBanner
        alert={activeAlert}
        userName={userName}
        onSnooze={handleSnoozeReminder}
        onComplete={handleToggleHabit}
        onDismiss={() => {
          stopSpeech();
          setActiveAlert(null);
        }}
      />
    </div>
  );
}