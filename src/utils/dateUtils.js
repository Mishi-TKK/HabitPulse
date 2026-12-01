export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

export function calculateStreak(completedDates = []) {
  if (!completedDates.length) return 0;

  const dateSet = new Set(completedDates);
  const today = new Date();
  const todayStr = getLocalDateString(today);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  let cursor = new Date(today);

  if (dateSet.has(todayStr)) {
    // Streak includes today
  } else if (dateSet.has(yesterdayStr)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (dateSet.has(getLocalDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutesStr} ${period}`;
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