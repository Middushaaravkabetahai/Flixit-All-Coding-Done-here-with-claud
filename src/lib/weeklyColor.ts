export type WeeklyColor = { name: string; page: string; frame: string };

// Light enough that the ink text and the muted labels both stay readable.
export const WEEKLY_COLORS: WeeklyColor[] = [
  { name: 'Cream', page: '#f3ede3', frame: '#ddd6c9' },
  { name: 'Sage', page: '#e2eadb', frame: '#c2d0b6' },
  { name: 'Sky', page: '#dfe8f1', frame: '#bccddd' },
  { name: 'Blush', page: '#f4e2dc', frame: '#e0c1b7' },
  { name: 'Butter', page: '#f5ebcd', frame: '#e0cf9c' },
  { name: 'Lilac', page: '#e9e3f1', frame: '#cdc2dd' },
];

/** The Today screen's colour. Changes every Monday, on the phone's own calendar. */
export function weeklyColor(now: Date = new Date()): WeeklyColor {
  // Date.UTC on the local date, so clock changes can't shift the week.
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  // Day 0 was a Thursday; +3 lines the weeks up to start on Mondays.
  return WEEKLY_COLORS[Math.floor((day + 3) / 7) % WEEKLY_COLORS.length];
}
