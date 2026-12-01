export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateRange(startStr, endStr) {
  if (!startStr || !endStr || startStr > endStr) return [];
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  const cursor = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);

  const dates = [];
  let guard = 0;
  while (cursor <= end && guard < 365) {
    dates.push(getLocalDateString(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return dates;
}

export function getLast7Days() {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({
      dateStr: getLocalDateString(d),
      dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }
  return days;
}

export function calculateStreak(
  completedDates = [],
  frozenDates = [],
  isFrozen = false,
  frozenSince = null
) {
  const today = new Date();
  const todayStr = getLocalDateString(today);

  const completedSet = new Set(completedDates);
  const frozenSet = new Set(frozenDates);
  if (isFrozen && frozenSince) {
    for (const d of getDateRange(frozenSince, todayStr)) {
      frozenSet.add(d);
    }
  }

  const aliveSet = new Set([...completedSet, ...frozenSet]);
  if (!aliveSet.size) return 0;

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  let cursor = new Date(today);
  if (aliveSet.has(todayStr)) {
    // Streak includes today
  } else if (aliveSet.has(yesterdayStr)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (aliveSet.has(getLocalDateString(cursor))) {
    const dStr = getLocalDateString(cursor);
    if (completedSet.has(dStr)) {
      streak += 1;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function calculateBestStreak(completedDates = [], frozenDates = []) {
  const completedSet = new Set(completedDates);
  const aliveDates = Array.from(new Set([...completedDates, ...frozenDates])).sort();
  if (!aliveDates.length) return 0;

  let best = 0;
  let current = 0;
  let prevTime = null;

  for (const dateStr of aliveDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const curDate = new Date(y, m - 1, d);
    const curTime = curDate.getTime();

    if (prevTime !== null) {
      const diffDays = Math.round((curTime - prevTime) / (24 * 60 * 60 * 1000));
      if (diffDays !== 1) {
        current = 0;
      }
    }

    if (completedSet.has(dateStr)) {
      current += 1;
      if (current > best) best = current;
    }
    prevTime = curTime;
  }

  return best;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutesStr} ${period}`;
}

export function getTimeOfDayBucket(scheduledTime) {
  if (!scheduledTime) return 'anytime';
  const hour = Number(scheduledTime.split(':')[0]);
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

export function getMonthCalendarCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startWeekday = firstDay.getDay();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, monthIndex, d);
    cells.push({
      dayNum: d,
      dateStr: getLocalDateString(dateObj),
    });
  }
  return cells;
}

export function getReminderTiming(scheduledTime, now = new Date()) {
  if (!scheduledTime) return null;

  const [hours, minutes] = scheduledTime.split(':').map(Number);
  const scheduledDate = new Date(now);
  scheduledDate.setHours(hours, minutes, 0, 0);

  if (hours === 0 && minutes < 15 && now.getHours() === 23 && now.getMinutes() >= 45) {
    scheduledDate.setDate(scheduledDate.getDate() + 1);
  }

  return {
    scheduledDate,
    diffMs: scheduledDate.getTime() - now.getTime(),
  };
}

export function getCoachTip(reasonText = '') {
  const text = reasonText.trim().toLowerCase();
  if (!text) return null;

  if (/wrong time|schedule|morning|evening|night|late|early/i.test(text)) {
    return {
      title: 'Try Habit Stacking + Reschedule!',
      tip: 'Attach this habit right after something you already do daily (like morning coffee or brushing your teeth), and move the time below!',
      suggestTimer: false,
    };
  }
  if (/tired|sleep|exhaust|energy|fatigue|drain/i.test(text)) {
    return {
      title: 'Match Your Energy Peak',
      tip: 'Low energy makes habits feel 10x harder! Try shifting this to the morning or doing a super gentle 2-minute version today.',
      suggestTimer: true,
    };
  }
  if (/sick|ill|pain|hurt|injur|travel|vacation|holiday|away/i.test(text)) {
    return {
      title: 'Rest & Protect Without Guilt',
      tip: 'Life happens! Use a 🧊 Streak Freeze to protect your progress, or pause guilt-free—you can revive it in 1 click when you are back!',
      suggestTimer: false,
    };
  }
  if (/boring|bored|hate|dread|motivat|fun/i.test(text)) {
    return {
      title: 'Try Temptation Bundling!',
      tip: 'Pair this habit with something you genuinely love—listen to your favorite playlist or podcast ONLY while doing this habit!',
      suggestTimer: true,
    };
  }
  if (/busy|time|work|rush|overwhelm|hard|difficult/i.test(text)) {
    return {
      title: 'Use the 2-Minute Rule',
      tip: 'Shrink the habit until it feels effortless—do just 2 minutes or 1 small step today. Keeping the rhythm alive beats intensity!',
      suggestTimer: true,
    };
  }
  if (/forget|remember|distract|phone/i.test(text)) {
    return {
      title: 'Make the Cue Obvious',
      tip: 'Turn on the 15m + 5m Bell & Voice Reminder, and leave your gear (book, mat, shoes) somewhere you will literally trip over it!',
      suggestTimer: false,
    };
  }

  return {
    title: 'Small Steps Beat Big Intentions',
    tip: 'Every obstacle is helpful data! Try shrinking this habit to a 2-minute version, rescheduling to a calmer hour, or pausing guilt-free until ready.',
    suggestTimer: true,
  };
}

const EMOJI_RULES = [
  [/\b(martial|karate|judo|taekwondo|kung\s*fu|jiu|mma|aikido|dojo)/i, '🥋'],
  [/\b(box|kickbox|punch|spar)/i, '🥊'],
  [/\b(danc|ballet|salsa|zumba)/i, '💃'],
  [/\b(soccer|football)/i, '⚽'],
  [/\b(basket)/i, '🏀'],
  [/\b(tennis|badminton|pickleball)/i, '🎾'],
  [/\b(golf)/i, '⛳'],
  [/\b(water|hydrat|drink)/i, '💧'],
  [/\b(read|book|study|learn|chapter|homework)/i, '📚'],
  [/\b(run|jog|sprint|cardio|marathon|treadmill)/i, '🏃'],
  [/\b(walk|hike|steps|stroll)/i, '🚶'],
  [/\b(meditat|mindful|breath|yoga|zen|calm|relax)/i, '🧘'],
  [/\b(gym|workout|lift|weight|exercise|pushup|squat|fitness|train)/i, '💪'],
  [/\b(sleep|bed|nap|rest|wake)/i, '😴'],
  [/\b(eat|salad|veggie|fruit|healthy|meal|diet|cook|breakfast|lunch|dinner)/i, '🥗'],
  [/\b(writ|journal|diary|blog|note)/i, '✍️'],
  [/\b(code|program|dev|laptop|build)/i, '💻'],
  [/\b(music|guitar|piano|sing|drum|violin|practice)/i, '🎸'],
  [/\b(art|draw|paint|sketch|design|craft)/i, '🎨'],
  [/\b(clean|tidy|dish|laundry|vacuum|sweep|declutter)/i, '🧹'],
  [/\b(brush|teeth|floss|skincare|wash|shower)/i, '🪥'],
  [/\b(pill|vitamin|meds|medicine|supplement)/i, '💊'],
  [/\b(money|save|budget|financ|invest)/i, '💰'],
  [/\b(coffee|tea|matcha)/i, '☕'],
  [/\b(pray|gratitude|thank|affirm)/i, '🙏'],
  [/\b(stretch|posture|flex)/i, '🤸'],
  [/\b(bike|cycl)/i, '🚴'],
  [/\b(swim)/i, '🏊'],
  [/\b(dog|cat|pet)/i, '🐾'],
  [/\b(plant|garden)/i, '🪴'],
];

export function suggestEmojiForHabit(title = '') {
  const trimmed = title.trim();
  if (!trimmed) return '✨';
  for (const [pattern, emoji] of EMOJI_RULES) {
    if (pattern.test(trimmed)) return emoji;
  }
  return '✨';
}