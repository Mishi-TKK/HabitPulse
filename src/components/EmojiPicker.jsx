import { useState } from 'react';

const EMOJI_CATALOG = [
  { emoji: '🥋', label: 'Martial Arts', keywords: 'martial arts karate judo taekwondo kung fu aikido dojo' },
  { emoji: '🥊', label: 'Boxing', keywords: 'boxing kickboxing mma punch fight workout' },
  { emoji: '🏃', label: 'Running', keywords: 'run running jog jogging sprint cardio marathon' },
  { emoji: '🚶', label: 'Walking', keywords: 'walk walking steps stroll hike' },
  { emoji: '💪', label: 'Workout / Gym', keywords: 'gym workout strength lift weights fitness pushup muscle' },
  { emoji: '🧘', label: 'Yoga / Meditation', keywords: 'yoga meditate meditation mindfulness breathe zen calm' },
  { emoji: '🤸', label: 'Stretching', keywords: 'stretch stretching gymnastics flexibility posture' },
  { emoji: '🚴', label: 'Cycling', keywords: 'bike cycling bicycle spin ride' },
  { emoji: '🏊', label: 'Swimming', keywords: 'swim swimming pool laps water' },
  { emoji: '💃', label: 'Dancing', keywords: 'dance dancing salsa ballet zumba cardio' },
  { emoji: '⚽', label: 'Soccer / Football', keywords: 'soccer football sport match' },
  { emoji: '🏀', label: 'Basketball', keywords: 'basketball hoops sport' },
  { emoji: '🎾', label: 'Tennis', keywords: 'tennis badminton pickleball racket sport' },
  { emoji: '⛳', label: 'Golf', keywords: 'golf putting sport' },
  { emoji: '🧗', label: 'Climbing', keywords: 'climb bouldering rock climbing' },
  { emoji: '💧', label: 'Water', keywords: 'water hydrate hydration drink' },
  { emoji: '🥗', label: 'Healthy Food', keywords: 'salad eat healthy food veggies nutrition diet meal' },
  { emoji: '🍎', label: 'Fruit', keywords: 'apple fruit snack healthy' },
  { emoji: '🥑', label: 'Clean Eating', keywords: 'avocado keto meal prep breakfast' },
  { emoji: '🍳', label: 'Cooking / Breakfast', keywords: 'cook cooking breakfast eggs meal' },
  { emoji: '☕', label: 'Coffee / Tea', keywords: 'coffee tea matcha morning caffeine' },
  { emoji: '🍵', label: 'Green Tea', keywords: 'tea herbal matcha calm' },
  { emoji: '💊', label: 'Vitamins / Meds', keywords: 'pill vitamin medicine supplement health' },
  { emoji: '🪥', label: 'Dental / Hygiene', keywords: 'brush teeth floss skincare wash hygiene' },
  { emoji: '😴', label: 'Sleep', keywords: 'sleep bed bedtime rest nap wake' },
  { emoji: '📚', label: 'Reading / Study', keywords: 'read reading books study learn chapter homework' },
  { emoji: '✍️', label: 'Writing / Journal', keywords: 'write writing journal diary notes blog' },
  { emoji: '💻', label: 'Coding / Work', keywords: 'code coding programming dev laptop work build' },
  { emoji: '🧠', label: 'Brain / Focus', keywords: 'brain focus learn memory chess puzzle' },
  { emoji: '🗣️', label: 'Language / Speaking', keywords: 'language speak spanish french practice voice' },
  { emoji: '🎨', label: 'Art / Drawing', keywords: 'art draw drawing paint sketch design craft' },
  { emoji: '📸', label: 'Photography', keywords: 'photo camera photography picture' },
  { emoji: '🎸', label: 'Guitar / Music', keywords: 'guitar music instrument practice band' },
  { emoji: '🎹', label: 'Piano / Keyboard', keywords: 'piano keyboard music practice' },
  { emoji: '🎧', label: 'Podcast / Audio', keywords: 'podcast audiobook listen music' },
  { emoji: '🧹', label: 'Cleaning', keywords: 'clean cleaning tidy chores sweep declutter' },
  { emoji: '🧺', label: 'Laundry', keywords: 'laundry clothes fold wash' },
  { emoji: '🛏️', label: 'Make Bed', keywords: 'bed room morning routine tidy' },
  { emoji: '🪴', label: 'Plants / Garden', keywords: 'plant plants garden water flowers' },
  { emoji: '🐾', label: 'Pet Care', keywords: 'pet dog cat walk feed' },
  { emoji: '💰', label: 'Save Money', keywords: 'money save budget finance invest cash' },
  { emoji: '📅', label: 'Plan Day', keywords: 'plan calendar schedule organize goals' },
  { emoji: '📵', label: 'No Phone / Detox', keywords: 'phone screen detox social media offline' },
  { emoji: '🙏', label: 'Gratitude / Prayer', keywords: 'pray prayer gratitude thankfulness mindfulness' },
  { emoji: '☀️', label: 'Morning Sunlight', keywords: 'sun morning sunlight outside outdoors' },
  { emoji: '✨', label: 'General / Sparkle', keywords: 'sparkle magic star habit custom' },
  { emoji: '🔥', label: 'Fire / Hustle', keywords: 'fire streak energy grind' },
  { emoji: '🚀', label: 'Launch / Goal', keywords: 'rocket goal launch boost' },
  { emoji: '🎯', label: 'Target / Focus', keywords: 'target focus goal aim' },
  { emoji: '🏆', label: 'Trophy / Win', keywords: 'trophy win champion award' },
  { emoji: '💎', label: 'Gem / Value', keywords: 'gem diamond jewel' },
  { emoji: '🌈', label: 'Rainbow / Mood', keywords: 'rainbow mood happy positivity' },
];

export default function EmojiPicker({ selectedEmoji, onSelect, onClose }) {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const filtered = query
    ? EMOJI_CATALOG.filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          item.keywords.toLowerCase().includes(query) ||
          item.emoji.includes(query)
      )
    : EMOJI_CATALOG;

  const hasPastedEmoji = /\p{Extended_Pictographic}/u.test(search.trim());

  return (
    <div className="mt-3 rounded-2xl border border-[#e2d4c0] bg-[#faf5ec] p-3.5 shadow-lg dark:border-violet-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search emoji (e.g., martial arts, music, sleep)..."
            autoFocus
            className="w-full rounded-xl border border-[#dfd2be] bg-[#f4ede2] pl-9 pr-3 py-2 text-xs sm:text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-violet-500 focus:bg-[#fffcf7] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close emoji picker"
          className="pulse-btn rounded-xl px-2.5 py-2 text-xs font-bold text-slate-500 hover:bg-[#ede3d4] dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
        >
          ✕
        </button>
      </div>

      {hasPastedEmoji && (
        <button
          type="button"
          onClick={() => {
            onSelect(search.trim());
            onClose();
          }}
          className="pulse-btn mb-2.5 w-full rounded-xl bg-violet-100 px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-200 dark:bg-violet-950 dark:text-violet-200 cursor-pointer"
        >
          Use custom emoji: {search.trim()}
        </button>
      )}

      {filtered.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-600 dark:text-slate-400">
          No matches for &ldquo;{search}&rdquo; — try another word (like <em>sport</em>, <em>food</em>, <em>study</em>) or paste an emoji directly above!
        </p>
      ) : (
        <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-h-44 overflow-y-auto pr-1">
          {filtered.map((item) => (
            <button
              key={item.emoji + item.label}
              type="button"
              title={item.label}
              onClick={() => {
                onSelect(item.emoji);
                onClose();
              }}
              className={`pulse-btn group flex h-9 w-full items-center justify-center rounded-xl text-xl cursor-pointer ${
                selectedEmoji === item.emoji
                  ? 'bg-violet-200 ring-2 ring-violet-500 dark:bg-violet-900'
                  : 'bg-[#f1e9dc] hover:bg-violet-100 dark:bg-slate-800 dark:hover:bg-violet-950'
              }`}
            >
              <span className="emoji-hover-group">{item.emoji}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}