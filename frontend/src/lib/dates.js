// All planner dates are local-time "YYYY-MM-DD" strings so there are no timezone surprises.
const pad = (n) => String(n).padStart(2, "0");

export const toDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
};
export const addDays = (s, n) => {
    const d = parseDay(s);
    d.setDate(d.getDate() + n);
    return toDay(d);
};
export const addMonths = (s, n) => {
    const d = parseDay(s);
    return toDay(new Date(d.getFullYear(), d.getMonth() + n, 1));
};
export const addYears = (s, n) => {
    const d = parseDay(s);
    return toDay(new Date(d.getFullYear() + n, 0, 1));
};

// ISO week (Mon-Sun), identified by the year its Thursday falls in.
export const weekStart = (s) => addDays(s, -((parseDay(s).getDay() + 6) % 7));
export function weekKey(s) {
    const thursday = parseDay(addDays(weekStart(s), 3));
    const year = thursday.getFullYear();
    const jan1 = new Date(year, 0, 1);
    const week = Math.floor((thursday - jan1) / 864e5 / 7) + 1;
    return `${year}-W${pad(week)}`;
}
export const monthKey = (s) => s.slice(0, 7);
export const yearKey = (s) => s.slice(0, 4);
export const daysOfWeek = (s) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(s), i));

// The key of the period that contains a given week's majority of days (its Thursday).
export const weekMonthKey = (s) => monthKey(addDays(weekStart(s), 3));

export const longDate = (s) =>
    parseDay(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
export const shortDate = (s) => parseDay(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
export const monthName = (s) => parseDay(s).toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const weekLabel = (s) => {
    const days = daysOfWeek(s);
    const f = (d) => parseDay(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${f(days[0])} – ${f(days[6])}`;
};
