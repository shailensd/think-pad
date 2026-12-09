import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import useGoals from "../hooks/useGoals";
import {
    addDays, addMonths, addYears, daysOfWeek, monthKey, monthName, parseDay, shortDate,
    toDay, weekKey, weekLabel, weekMonthKey, weekStart, yearKey,
} from "../lib/dates";
import { PRIORITY_STYLE } from "../lib/goals";
import PeriodNav from "../components/PeriodNav";
import GoalSection from "../components/GoalSection";

const CONFIG = {
    week: { key: weekKey, title: (d) => `Week of ${weekLabel(d)}`, step: (d, n) => addDays(d, n * 7), parent: "month", parentKey: weekMonthKey },
    month: { key: monthKey, title: monthName, step: addMonths, parent: "year", parentKey: yearKey },
    year: { key: yearKey, title: yearKey, step: addYears, parent: null },
};
const rangeFor = {
    week: (d) => [weekStart(d), addDays(weekStart(d), 6)],
    month: (d) => {
        const first = `${monthKey(d)}-01`;
        const last = toDay(new Date(parseDay(first).getFullYear(), parseDay(first).getMonth() + 1, 0));
        return [weekStart(first), addDays(weekStart(last), 6)];
    },
};

const DayLink = ({ day, children, className }) => <Link to={`/?d=${day}`} className={className}>{children}</Link>;

const DayQuickAdd = ({ onAdd }) => {
    const [title, setTitle] = useState("");
    return (
        <form className="mt-2" onSubmit={(e) => { e.preventDefault(); if (title.trim()) { onAdd(title.trim()); setTitle(""); } }}>
            <input className="input input-xs input-bordered w-full" placeholder="+ add task" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} aria-label="Add task to this day" />
        </form>
    );
};

const WeekView = ({ day, tasks, onAddTask }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
        {daysOfWeek(day).map((d) => {
            const list = tasks.filter((t) => t.date === d).sort((a, b) => a.priority.localeCompare(b.priority) || a.order - b.order);
            const today = d === toDay();
            return (
                <div key={d} className={`surface p-2.5 min-h-32 flex flex-col ${today ? "!border-primary/60 bg-primary/5" : ""}`}>
                    <DayLink day={d} className={`text-sm font-semibold hover:text-primary ${today ? "text-primary" : ""}`}>{shortDate(d)}</DayLink>
                    <ul className="mt-2 space-y-1 flex-1">
                        {list.map((t) => (
                            <li key={t._id} className={`text-xs flex gap-1.5 ${t.status === "done" ? "line-through opacity-50" : ""}`}>
                                <span className={`font-semibold rounded px-1 ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span><span className="truncate">{t.title}</span>
                            </li>
                        ))}
                        {list.length === 0 && <li className="text-xs text-base-content/40">Nothing planned</li>}
                    </ul>
                    <DayQuickAdd onAdd={(title) => onAddTask(d, title, list.some((t) => t.priority === "A") ? "B" : "A")} />
                </div>
            );
        })}
    </div>
);

const MonthView = ({ day, tasks }) => {
    const [from, to] = rangeFor.month(day);
    const cells = [];
    for (let d = from; d <= to; d = addDays(d, 1)) cells.push(d);
    return (
        <div>
            <div className="grid grid-cols-7 gap-1 text-xs text-base-content/60 mb-1">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n) => <div key={n} className="text-center">{n}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {cells.map((d) => {
                    const list = tasks.filter((t) => t.date === d);
                    const done = list.filter((t) => t.status === "done").length;
                    const inMonth = monthKey(d) === monthKey(day);
                    const frog = list.filter((t) => t.priority === "A").sort((a, b) => a.order - b.order)[0];
                    return (
                        <DayLink key={d} day={d}
                            className={`rounded-lg border p-1 sm:p-1.5 min-h-14 sm:min-h-20 bg-base-100 hover:border-primary text-[11px] sm:text-xs transition-colors ${d === toDay() ? "!border-primary bg-primary/10" : "border-base-content/10"} ${inMonth ? "" : "opacity-40"}`}>
                            <div className={`font-semibold ${d === toDay() ? "text-primary" : ""}`}>{parseDay(d).getDate()}</div>
                            {list.length > 0 && <div className="text-base-content/60 tabular">{done}/{list.length}<span className="hidden sm:inline"> done</span></div>}
                            {frog && <div className={`truncate hidden sm:block ${frog.status === "done" ? "line-through opacity-50" : ""}`}>🐸 {frog.title}</div>}
                        </DayLink>
                    );
                })}
            </div>
        </div>
    );
};

const YearView = ({ day, goals }) => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 12 }, (_, m) => {
            const first = `${yearKey(day)}-${String(m + 1).padStart(2, "0")}-01`;
            const list = goals.filter((g) => g.period === "month" && g.periodKey === monthKey(first));
            return (
                <Link key={first} to={`/month?d=${first}`} className="surface hover:!border-primary transition-colors">
                    <div className="p-4 space-y-1">
                        <h4 className="font-semibold">{parseDay(first).toLocaleDateString("en-US", { month: "long" })}</h4>
                        {list.length === 0 && <p className="text-xs text-base-content/40">No goals set</p>}
                        {list.map((g) => (
                            <div key={g._id} className="text-xs flex justify-between gap-2">
                                <span className={`truncate ${g.status === "done" ? "line-through opacity-60" : ""}`}>{g.title}</span>
                                {g.total > 0 && <span className="text-base-content/60">{g.done}/{g.total}</span>}
                            </div>
                        ))}
                    </div>
                </Link>
            );
        })}
    </div>
);

const PlanPage = ({ period }) => {
    const cfg = CONFIG[period];
    const [params, setParams] = useSearchParams();
    const todayStr = toDay();
    const day = params.get("d") || todayStr;
    const setDay = (d) => setParams(d === todayStr ? {} : { d });
    const key = cfg.key(day);

    const { goals, addGoal, updateGoal, deleteGoal } = useGoals();
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (period === "year") return;
        const [from, to] = rangeFor[period](day);
        api.get("/tasks", { params: { from, to } }).then((r) => setTasks(r.data)).catch(() => toast.error("Failed to load tasks"));
    }, [period, day]);

    const addTask = async (date, title, priority) => {
        try {
            const res = await api.post("/tasks", { title, date, priority });
            setTasks((prev) => [...prev, res.data]);
        } catch {
            toast.error("Couldn't add the task");
        }
    };

    const here = useMemo(() => goals.filter((g) => g.period === period && g.periodKey === key), [goals, period, key]);
    const parentOptions = useMemo(
        () => (cfg.parent ? goals.filter((g) => g.period === cfg.parent && g.periodKey === cfg.parentKey(day) && g.status === "active") : []),
        [goals, cfg, day]
    );

    return (
        <div>
            <PeriodNav title={cfg.title(day)} isCurrent={key === cfg.key(todayStr)}
                onPrev={() => setDay(cfg.step(day, -1))} onNext={() => setDay(cfg.step(day, 1))} onToday={() => setDay(todayStr)}
                subtitle={{ year: "Set the table: clear, written goals for the year.", month: "Break each year goal into this month's targets.", week: "Plan the week before it starts." }[period]} />
            <div className="space-y-8">
                <GoalSection period={period} periodKey={key} goals={here} allGoals={goals} parentOptions={parentOptions}
                    onAdd={addGoal} onUpdate={updateGoal} onDelete={deleteGoal} />
                <section>
                    <h3 className="text-lg font-semibold mb-3">{period === "year" ? "Month by month" : "Calendar"}</h3>
                    {period === "week" && <WeekView day={day} tasks={tasks} onAddTask={addTask} />}
                    {period === "month" && <MonthView day={day} tasks={tasks} />}
                    {period === "year" && <YearView day={day} goals={goals} />}
                </section>
            </div>
        </div>
    );
};

export default PlanPage;
