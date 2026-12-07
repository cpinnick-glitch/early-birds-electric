// Holiday decorations and the holiday-services section show only through Jan 2 (Central time).
// Next year: change the dates below.
export const HOLIDAY_SEASON_END = new Date("2027-01-03T06:00:00Z"); // midnight Jan 3, Central

export function isHolidaySeason(now: Date = new Date()): boolean {
  return now < HOLIDAY_SEASON_END;
}
