/**
 * Formats a Date object as a local "YYYY-MM-DD" string (avoids UTC midnight bugs).
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns an array of the last 7 days ending today.
 */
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

/**
 * Dynamically calculates the current active streak from completedDates.
 * Counts backwards from today, or from yesterday if today isn't completed yet.
 */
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
    // Streak is still alive from yesterday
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

/**
 * Formats "HH:mm" (24h) into readable "h:mm AM/PM".
 */
export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutesStr} ${period}`;
}

/**
 * Checks if `now` is within the 15-minute window prior to `scheduledTime` ("HH:mm").
 * Returns minutes remaining (1..15) if inside window, otherwise null.
 */
export function getReminderMinutesLeft(scheduledTime, now = new Date()) {
  if (!scheduledTime) return null;

  const [hours, minutes] = scheduledTime.split(':').map(Number);
  const scheduledDate = new Date(now);
  scheduledDate.setHours(hours, minutes, 0, 0);

  // Handle early morning habits (e.g., 00:05) checked at 23:55 the night before
  if (scheduledDate < now && hours === 0 && minutes < 15 && now.getHours() === 23) {
    scheduledDate.setDate(scheduledDate.getDate() + 1);
  }

  const diffMs = scheduledDate.getTime() - now.getTime();
  const fifteenMinsMs = 15 * 60 * 1000;

  if (diffMs > 0 && diffMs <= fifteenMinsMs) {
    return Math.max(1, Math.ceil(diffMs / 60000));
  }

  return null;
}