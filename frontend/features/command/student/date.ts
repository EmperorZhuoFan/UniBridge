/** Date helpers. The app's "today" is Mon 24 Nov 2025. All dates are ISO yyyy-mm-dd strings. */
export const TODAY = "2025-11-24";

const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const toMs = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
export const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => fromMs(toMs(iso) + n * DAY);
export const diffDays = (a: string, b: string) => Math.round((toMs(a) - toMs(b)) / DAY);
export const daysFromToday = (iso: string) => diffDays(iso, TODAY);
export const weekday = (iso: string) => new Date(toMs(iso)).getUTCDay();

export function short(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}
export function withWeekday(iso: string) {
  return `${WEEKDAYS[weekday(iso)]} ${short(iso)}`;
}
export function monthTitle(year: number, month: number) {
  return `${MONTHS_LONG[month]} ${year}`;
}

/** "Today", "Tomorrow", "Wed 26 Nov". */
export function dayLabel(iso: string) {
  const n = daysFromToday(iso);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return withWeekday(iso);
}

/** Relative due text with urgency tone. */
export function dueInfo(iso: string, done = false) {
  if (!iso) return { text: "No due date", tone: "text-slate-400", overdue: false };
  const n = daysFromToday(iso);
  if (done) return { text: short(iso), tone: "text-slate-400", overdue: false };
  if (n < 0)
    return {
      text: `${-n} ${-n === 1 ? "day" : "days"} overdue`,
      tone: "text-red-600",
      overdue: true,
    };
  if (n === 0) return { text: "Due today", tone: "text-amber-700", overdue: false };
  if (n === 1) return { text: "Due tomorrow", tone: "text-amber-700", overdue: false };
  if (n <= 6) return { text: `Due ${withWeekday(iso)}`, tone: "text-slate-600", overdue: false };
  return { text: `Due ${short(iso)}`, tone: "text-slate-500", overdue: false };
}

export function time12(t: string) {
  const [h, m] = t.split(":").map(Number);
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
export const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const hhmm = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** Weeks start on Monday for the month grid. Returns ISO dates with leading/trailing filler. */
export function monthGrid(year: number, month: number) {
  const first = Date.UTC(year, month, 1);
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(fromMs(Date.UTC(year, month, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}
