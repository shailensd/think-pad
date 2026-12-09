import { monthKey, weekKey, yearKey } from "./dates";

export const PERIOD_LABEL = { year: "Year", month: "Month", week: "Week" };

// Goals a task on `day` can serve: this week's, this month's and this year's active goals.
export function goalOptionsForDay(goals, day) {
    const keys = { week: weekKey(day), month: monthKey(day), year: yearKey(day) };
    return ["week", "month", "year"].flatMap((p) =>
        goals.filter((g) => g.period === p && g.periodKey === keys[p] && g.status === "active"));
}

export const PRIORITIES = {
    A: "Must do",
    B: "Should do",
    C: "Nice to do",
    D: "Delegate",
    E: "Eliminate",
};
