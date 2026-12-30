import type { JobTime, Meal } from "./rules";

/** What a tech's phone gets about their own time clock. */
export type ClockView = {
  on: boolean;
  version: { who: string; week: string; rev: number }; // lets the phone ignore an older copy
  now: number; // server time, so a phone with the wrong time still shows the right numbers
  today: string;
  status: "out" | "in" | "meal";
  shiftIn: number | null;
  mealStart: number | null;
  meals: Meal[];
  paidSoFar: number; // minutes
  earlierToday: { in: number; out: number; paid: number }[];
  weekPaid: number; // minutes, including now
  job: JobTime | null;
  jobsDone: (JobTime & { minutes: number })[];
  forgotten: { date: string; in: number; asked: boolean }[];
  flags: string[];
};
