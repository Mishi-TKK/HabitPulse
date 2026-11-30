import { useCallback, useEffect, useRef, useState } from 'react';
import AppHeader from './components/AppHeader';
import WeeklyProgressVisualizer from './components/WeeklyProgressVisualizer';
import HabitForm from './components/HabitForm';
import HabitList from './components/HabitList';
import CelebrationOverlay from './components/CelebrationOverlay';
import ReminderBanner from './components/ReminderBanner';
import { getLocalDateString, getReminderMinutesLeft } from './utils/dateUtils';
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

function playCelebrationSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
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
    // Ignore audio errors if blocked by browser
  }
}

export default function App() {
  const [habits, setHabits] = useState(() => loadHabits());
  const [theme, setTheme] = useState(() => loadSettings().theme);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [celebration, setCelebration] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const habitsRef = useRef(habits);
  const celebrationTimerRef = useRef(null);

  useEffect(() => {
    habitsRef.current = habits;
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings({ theme });
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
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
    const todayStr = getLocalDateString(now);
    const currentHabits = habitsRef.current;

    const triggeredIds = new Set();

    for (const habit of currentHabits) {
      if (!habit.reminderEnabled || !habit.scheduledTime) continue;
      if (habit.completedDates.includes(todayStr)) continue;
      if (habit.lastNotifiedDate === todayStr) continue;

      const minutesLeft = getReminderMinutesLeft(habit.scheduledTime, now);
      if (minutesLeft !== null) {
        triggeredIds.add(habit.id);

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`${habit.emoji || '⏰'} Habit Reminder`, {
            body: `"${habit.title}" starts in ${minutesLeft} ${
              minutesLeft === 1 ? 'minute' : 'minutes'
            }!`,
          });
        }

        setActiveAlert({
          habitId: habit.id,
          title: habit.title,
          emoji: habit.emoji || '⏰',
          minutesLeft,
        });
      }
    }

    if (triggeredIds.size > 0) {
      setHabits((prev) =>
        prev.map((h) =>
          triggeredIds.has(h.id) ? { ...h, lastNotifiedDate: todayStr } : h
        )
      );
    }
  }, []);

  useEffect(() => {
    checkReminders();
    const intervalId = setInterval(checkReminders, 30000);
    return () => clearInterval(intervalId);
  }, [checkReminders]);

  const handleAddHabit = ({ title, emoji, color, scheduledTime, reminderEnabled }) => {
    const newHabit = {
      id: crypto.randomUUID(),
      title,
      emoji,
      color,
      scheduledTime,
      reminderEnabled,
      createdAt: getLocalDateString(),
      completedDates: [],
      lastNotifiedDate: null,
    };
    setHabits((prev) => [newHabit, ...prev]);
    setTimeout(checkReminders, 100);
  };

  const handleDeleteHabit = (id) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  };

  const handleToggleHabit = (id) => {
    const todayStr = getLocalDateString();
    const targetHabit = habits.find((h) => h.id === id);
    if (!targetHabit) return;

    const isCheckingOn = !targetHabit.completedDates.includes(todayStr);

    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) return habit;
        const alreadyCompleted = habit.completedDates.includes(todayStr);
        return {
          ...habit,
          completedDates: alreadyCompleted
            ? habit.completedDates.filter((d) => d !== todayStr)
            : [...habit.completedDates, todayStr],
        };
      })
    );

    if (isCheckingOn) {
      if (soundEnabled) {
        playCelebrationSound();
      }
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }
      setCelebration({
        id: Date.now(),
        habitTitle: targetHabit.title,
        emoji: targetHabit.emoji || '🎉',
      });
      celebrationTimerRef.current = setTimeout(() => {
        setCelebration(null);
      }, 3200);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-violet-50 via-rose-50/70 to-amber-50/80 dark:from-slate-950 dark:via-indigo-950/70 dark:to-fuchsia-950/40 transition-colors duration-300">
      {/* Animated Floating Background Layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0" aria-hidden="true">
        {/* Drifting Ambient Color Blobs */}
        <div className="animate-blob absolute -top-24 -left-24 h-96 w-96 rounded-full bg-fuchsia-300/35 blur-3xl dark:bg-fuchsia-700/20" />
        <div className="animate-blob-slow absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-300/35 blur-3xl dark:bg-indigo-600/20" />
        <div className="animate-blob absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl dark:bg-violet-700/20" />

        {/* Rising Playful Emojis & Bubbles */}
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

        {/* Twinkling Stars */}
        {TWINKLE_STARS.map((star, idx) => (
          <span
            key={`star-${idx}`}
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
            }}
            className="animate-twinkle absolute text-xl text-amber-400 dark:text-amber-300"
          >
            ✦
          </span>
        ))}
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
        <AppHeader
          theme={theme}
          onToggleTheme={handleToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          notificationPermission={notificationPermission}
          onRequestNotifications={handleRequestNotifications}
        />

        <WeeklyProgressVisualizer habits={habits} />

        <HabitForm
          onAddHabit={handleAddHabit}
          notificationPermission={notificationPermission}
          onRequestNotifications={handleRequestNotifications}
        />

        <HabitList
          habits={habits}
          onToggleHabit={handleToggleHabit}
          onDeleteHabit={handleDeleteHabit}
        />
      </main>

      <CelebrationOverlay celebration={celebration} />
      <ReminderBanner alert={activeAlert} onDismiss={() => setActiveAlert(null)} />
    </div>
  );
}