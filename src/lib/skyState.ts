"use client";

import { useEffect, useState } from "react";

/** What the sky looks like right now in Oklahoma, and what that means for the visitor. */
export type Sky = "dawn" | "day" | "dusk" | "night";

export type SkyState = {
  sky: Sky;
  open: boolean;
  /** Short status, e.g. "Open now · until 6 PM" */
  status: string;
  /** One line telling the visitor what to do at this hour */
  advice: string;
};

// Office hours: Mon–Fri 7:00 AM – 6:00 PM Central. Weekends and after hours: emergency text or call.
const OPEN_HOUR = 7;
const CLOSE_HOUR = 18;

// Closed days, matching the special hours on the Google Business Profile.
const HOLIDAYS = new Set(["2026-11-26", "2026-12-25", "2027-01-01", "2027-05-31", "2027-07-05", "2027-09-06"]);

function oklahomaNow(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { weekday: get("weekday"), hour: Number(get("hour")), minute: Number(get("minute")), date: `${get("year")}-${get("month")}-${get("day")}` };
}

export function skyStateAt(now: Date): SkyState {
  const { weekday, hour, date } = oklahomaNow(now);
  const holiday = HOLIDAYS.has(date);
  const weekend = weekday === "Sat" || weekday === "Sun";
  const sky: Sky = hour >= 5 && hour < 8 ? "dawn" : hour >= 8 && hour < 17 ? "day" : hour >= 17 && hour < 20 ? "dusk" : "night";

  if (holiday) {
    return { sky, open: false, status: "Closed today for the holiday", advice: "Electrical emergency? Text or call us. Book online for another day." };
  }
  if (!weekend && hour >= OPEN_HOUR && hour < CLOSE_HOUR) {
    return { sky, open: true, status: "Open now · until 6 PM", advice: "Book a time online, or call and talk to us." };
  }
  if (!weekend && hour < OPEN_HOUR) {
    return { sky, open: false, status: "Opening at 7 AM", advice: "Book online now and we'll confirm your time this morning." };
  }
  if (weekend) {
    return { sky, open: false, status: "Weekend · emergencies only", advice: "Electrical emergency? Text or call us. Book online for the week ahead." };
  }
  return { sky, open: false, status: "Closed · back at 7 AM", advice: "Book online tonight. Emergency? Text or call us." };
}

/** Day sky on the server and first paint; switches to the visitor's real Oklahoma hour after load. */
export function useSkyState(): SkyState | null {
  const [state, setState] = useState<SkyState | null>(null);
  useEffect(() => {
    const update = () => setState(skyStateAt(new Date()));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}
