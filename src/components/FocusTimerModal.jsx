import { useEffect, useRef, useState } from 'react';

const PRESETS = [
  { label: '2m Tiny', seconds: 2 * 60 },
  { label: '5m Quick', seconds: 5 * 60 },
  { label: '15m Deep', seconds: 15 * 60 },
  { label: '25m Focus', seconds: 25 * 60 },
];

export default function FocusTimerModal({ habit, initialMinutes = 5, onComplete, onClose }) {
  const [totalSeconds, setTotalSeconds] = useState(initialMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60);
  const [running, setRunning] = useState(true);
  const completedRef = useRef(false);

  useEffect(() => {
    completedRef.current = false;
    setTotalSeconds(initialMinutes * 60);
    setSecondsLeft(initialMinutes * 60);
    setRunning(true);
  }, [habit?.id, initialMinutes]);

  useEffect(() => {
    if (!habit || !running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [habit, running]);

  useEffect(() => {
    if (habit && secondsLeft === 0 && !completedRef.current) {
      completedRef.current = true;
      setRunning(false);
      onComplete(habit.id);
    }
  }, [habit, secondsLeft, onComplete]);

  if (!habit) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress =
    totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border border-[#e6dac8] bg-[#faf5ec] p-6 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-3">
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            ⏱️ Focus Mode
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer"
            className="pulse-btn rounded-xl px-2 py-1 text-xs font-bold text-slate-500 hover:bg-[#ede3d4] dark:hover:bg-slate-800 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="text-4xl mb-1 animate-float">{habit.emoji || '✨'}</p>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
          {habit.title}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Stay with it—when the timer ends, it marks done automatically!
        </p>

        <div className="my-5">
          <div className="text-5xl font-black tracking-tight bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 bg-clip-text text-transparent">
            {mins}:{secs}
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#e6dac8] dark:bg-slate-800">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-emerald-500 transition-all duration-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 mb-4">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                completedRef.current = false;
                setTotalSeconds(p.seconds);
                setSecondsLeft(p.seconds);
                setRunning(true);
              }}
              className={`pulse-btn rounded-xl py-1.5 text-[11px] font-bold cursor-pointer ${
                totalSeconds === p.seconds
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#ede3d4] text-slate-700 hover:bg-violet-100 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="pulse-btn flex-1 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-2.5 text-sm font-bold text-white shadow-md cursor-pointer"
          >
            {running ? '⏸ Pause' : '▶ Resume'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!completedRef.current) {
                completedRef.current = true;
                onComplete(habit.id);
              }
            }}
            className="pulse-btn rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-600 cursor-pointer"
          >
            ✓ Finish Now
          </button>
        </div>
      </div>
    </div>
  );
}