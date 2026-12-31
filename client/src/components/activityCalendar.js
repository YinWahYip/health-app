import { shiftDate } from './calendarDate.js';

// One highlight track per activity. Each track draws a band under the day
// number, and consecutive active days join into one unbroken strip.
export const ACTIVITY_TRACKS = [
  {
    key: 'logged',
    label: 'Logged',
    color: '#38bdf8',
    isActive: (log) => Boolean(
      log.weight || log.sleep_hours || (log.steps != null && log.steps !== '') ||
      log.minutes_walked || log.screen_time || log.water_cups || log.worked_out
    ),
  },
  {
    key: 'walk',
    label: 'Walked',
    color: '#f87171',
    isActive: (log) => parseInt(log.minutes_walked, 10) > 0,
  },
  {
    key: 'workout',
    label: 'Worked out',
    color: '#4ade80',
    isActive: (log) => Boolean(log.worked_out),
  },
];

// Map of track key -> Set of YYYY-MM-DD dates where that activity was logged.
export function activeDatesByTrack(logs) {
  const sets = Object.fromEntries(ACTIVITY_TRACKS.map((t) => [t.key, new Set()]));
  for (const log of logs) {
    const date = log.log_date.slice(0, 10);
    for (const track of ACTIVITY_TRACKS) {
      if (track.isActive(log)) sets[track.key].add(date);
    }
  }
  return sets;
}

// Sunday-first weeks covering the month of `date`, padded with the adjacent
// months' days so bands can run across the month edge.
export function monthGrid(date) {
  const first = `${date.slice(0, 7)}-01`;
  const firstWeekday = new Date(`${first}T00:00:00Z`).getUTCDay();
  let cursor = shiftDate(first, -firstWeekday);
  const month = date.slice(0, 7);
  const weeks = [];
  do {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push({ date: cursor, inMonth: cursor.slice(0, 7) === month });
      cursor = shiftDate(cursor, 1);
    }
    weeks.push(week);
  } while (cursor.slice(0, 7) === month);
  return weeks;
}

// How a band should be drawn in one cell: joined to its neighbours inside the
// same week row, rounded where a run starts or ends.
export function bandShape(activeDates, date, column) {
  if (!activeDates.has(date)) return null;
  return {
    joinLeft: column > 0 && activeDates.has(shiftDate(date, -1)),
    joinRight: column < 6 && activeDates.has(shiftDate(date, 1)),
  };
}

export function shiftMonth(date, months) {
  const [y, m] = date.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return d.toISOString().slice(0, 10);
}
