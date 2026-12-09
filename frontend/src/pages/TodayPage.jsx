import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import useGoals from "../hooks/useGoals";
import { useTimer } from "../context/timerState";
import { addDays, longDate, toDay } from "../lib/dates";
import { goalOptionsForDay, PRIORITIES } from "../lib/goals";
import PeriodNav from "../components/PeriodNav";
import TaskForm from "../components/TaskForm";
import TaskRow from "../components/TaskRow";
import TimerPanel from "../components/TimerPanel";

const LETTERS = Object.keys(PRIORITIES);
const apiError = (error, fallback) =>
    toast.error(error.response?.status === 429 ? "Too many requests, wait a moment" : fallback);

const TodayPage = () => {
    const [params, setParams] = useSearchParams();
    const todayStr = toDay();
    const day = params.get("d") || todayStr;
    const setDay = (d) => setParams(d === todayStr ? {} : { d });

    const [tasks, setTasks] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [carryCount, setCarryCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const { goals } = useGoals();
    const timer = useTimer();

    const load = useCallback(async () => {
        try {
            const prev = addDays(day, -1);
            const [t, p, y] = await Promise.all([
                api.get("/tasks", { params: { date: day } }),
                api.get("/pomodoros", { params: { from: day, to: day } }),
                api.get("/tasks", { params: { date: prev } }),
            ]);
            setTasks(t.data);
            setSessions(p.data);
            setCarryCount(y.data.filter((x) => x.status === "todo" && ["A", "B", "C"].includes(x.priority)).length);
        } catch (error) {
            apiError(error, "Failed to load your day");
        } finally {
            setLoading(false);
        }
    }, [day]);

    useEffect(() => {
        setLoading(true);
        load();
        window.addEventListener("pomodoro-logged", load);
        return () => window.removeEventListener("pomodoro-logged", load);
    }, [load]);

    const groups = useMemo(() => {
        const g = Object.fromEntries(LETTERS.map((l) => [l, []]));
        [...tasks].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)).forEach((t) => g[t.priority].push(t));
        return g;
    }, [tasks]);
    const goalById = useMemo(() => new Map(goals.map((g) => [g._id, g])), [goals]);
    const goalOptions = useMemo(() => goalOptionsForDay(goals, day), [goals, day]);

    const replace = (updated) => setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));

    const addTask = async (data) => {
        try {
            const res = await api.post("/tasks", { ...data, date: day });
            setTasks((prev) => [...prev, res.data]);
        } catch (error) {
            apiError(error, "Failed to add task");
        }
    };
    const toggle = async (task) => {
        try {
            const res = await api.put(`/tasks/${task._id}`, { status: task.status === "done" ? "todo" : "done" });
            replace(res.data);
            if (res.data.status === "done" && groups.A[0]?._id === task._id) toast.success("You ate the frog! 🐸 The rest of the day is easy.", { duration: 5000 });
        } catch (error) {
            apiError(error, "Failed to update task");
        }
    };
    const changePriority = async (task, priority) => {
        try {
            const order = groups[priority].length + 1;
            const res = await api.put(`/tasks/${task._id}`, { priority, order });
            replace(res.data);
        } catch (error) {
            apiError(error, "Failed to change priority");
        }
    };
    // Renumber the group so A-1, A-2... are unambiguous, then persist the changed ones.
    const move = async (task, dir) => {
        const list = [...groups[task.priority]];
        const i = list.findIndex((t) => t._id === task._id);
        const j = i + dir;
        if (j < 0 || j >= list.length) return;
        [list[i], list[j]] = [list[j], list[i]];
        const renumbered = list.map((t, idx) => ({ ...t, order: idx + 1 }));
        setTasks((prev) => prev.map((t) => renumbered.find((r) => r._id === t._id) ?? t));
        try {
            await Promise.all(renumbered.map((r) => api.put(`/tasks/${r._id}`, { order: r.order })));
        } catch (error) {
            apiError(error, "Failed to reorder");
            load();
        }
    };
    const remove = async (task) => {
        if (!window.confirm(`Delete "${task.title}"?`)) return;
        try {
            await api.delete(`/tasks/${task._id}`);
            setTasks((prev) => prev.filter((t) => t._id !== task._id));
        } catch (error) {
            apiError(error, "Failed to delete task");
        }
    };
    const carryOver = async () => {
        try {
            const res = await api.post("/tasks/carry-over", { from: addDays(day, -1), to: day });
            toast.success(`Moved ${res.data.moved} task${res.data.moved === 1 ? "" : "s"} to this day`);
            load();
        } catch (error) {
            apiError(error, "Failed to move tasks");
        }
    };

    const frog = groups.A[0];
    const openTasks = tasks.filter((t) => t.status === "todo" && t.priority !== "E");
    const real = tasks.filter((t) => ["A", "B", "C"].includes(t.priority));
    const doneCount = real.filter((t) => t.status === "done").length;
    const focusSessions = sessions.filter((s) => s.kind === "focus");
    const pomodorosToday = focusSessions.filter((s) => s.completed).length;
    const focusMinutes = Math.round(focusSessions.reduce((n, s) => n + s.actualSeconds, 0) / 60);

    return (
        <div>
            <PeriodNav title={longDate(day)} isCurrent={day === todayStr}
                subtitle={real.length ? `${doneCount}/${real.length} of your A–C tasks done` : "Plan tomorrow tonight: write your list before the day starts."}
                onPrev={() => setDay(addDays(day, -1))} onNext={() => setDay(addDays(day, 1))} onToday={() => setDay(todayStr)} />

            <div className="grid lg:grid-cols-[1fr_22rem] gap-6 items-start">
                <div className="space-y-4">
                    {frog ? (
                        <div className={`rounded-xl border-2 p-4 ${frog.status === "done" ? "border-success/50 bg-success/10" : "border-primary bg-primary/10"}`}>
                            <div className="text-sm uppercase tracking-wide text-base-content/60">
                                {frog.status === "done" ? "Frog eaten 🎉" : "Your frog (A-1): do this first"}
                            </div>
                            <div className="text-xl font-semibold mt-1">🐸 {frog.title}</div>
                            {frog.status !== "done" && (
                                <button className="btn btn-primary btn-sm mt-3" onClick={() => timer.startForTask(frog)}>
                                    Eat it now: start a pomodoro
                                </button>
                            )}
                        </div>
                    ) : !loading && (
                        <div className="rounded-xl border-2 border-dashed border-base-content/20 p-4 text-base-content/70">
                            🐸 No frog yet. Add your most important task as <b>A</b> and move it to A-1: the one with the biggest payoff, and the one you most want to put off.
                        </div>
                    )}

                    {carryCount > 0 && (
                        <div className="alert">
                            <span>{carryCount} unfinished task{carryCount === 1 ? "" : "s"} from yesterday.</span>
                            <button className="btn btn-sm" onClick={carryOver}>Move to this day</button>
                        </div>
                    )}

                    <TaskForm goalOptions={goalOptions} onAdd={addTask} />

                    {loading && <div className="text-center text-primary py-6">Loading…</div>}

                    {LETTERS.map((letter) => groups[letter].length > 0 && (
                        <section key={letter}>
                            <h3 className="text-sm font-semibold mb-2 text-base-content/70">
                                {letter} · {PRIORITIES[letter]}
                            </h3>
                            <div className="space-y-2">
                                {groups[letter].map((task, i) => (
                                    <TaskRow key={task._id} task={task} label={`${letter}-${i + 1}`}
                                        goal={goalById.get(task.goal)} isFirst={i === 0} isLast={i === groups[letter].length - 1}
                                        active={timer.t.taskId === task._id && timer.t.status !== "idle"}
                                        onToggle={toggle} onPriority={changePriority} onMove={move} onDelete={remove}
                                        onStart={timer.startForTask} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <div className="lg:sticky lg:top-24">
                    <TimerPanel tasks={openTasks} pomodorosToday={pomodorosToday} focusMinutesToday={focusMinutes} />
                </div>
            </div>
        </div>
    );
};

export default TodayPage;
