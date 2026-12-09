import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import api from "../lib/axios";
import useGoals from "../hooks/useGoals";
import { useTimer } from "../context/timerState";
import { addDays, longDate, toDay } from "../lib/dates";
import { goalOptionsForDay, PRIORITIES, PRIORITY_STYLE } from "../lib/goals";
import PeriodNav from "../components/PeriodNav";
import QuickAdd from "../components/QuickAdd";
import TaskRow from "../components/TaskRow";
import TaskModal from "../components/TaskModal";
import TimerPanel from "../components/TimerPanel";
import FrogCard from "../components/FrogCard";
import EmptyDay from "../components/EmptyDay";
import { TaskListSkeleton } from "../components/Skeleton";

const LETTERS = Object.keys(PRIORITIES);
const apiError = (error, fallback) =>
    toast.error(error.response?.status === 429 ? "Too many requests, wait a moment" : fallback);

const greeting = () => {
    const h = new Date().getHours();
    return h < 5 ? "Burning the midnight oil" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

const Group = ({ letter, tasks, dragging, children }) => {
    const { setNodeRef, isOver } = useDroppable({ id: `group-${letter}` });
    const empty = tasks.length === 0;
    if (empty && !dragging && (letter === "D" || letter === "E")) return null;
    return (
        <section aria-label={`${letter} ${PRIORITIES[letter]}`}>
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-base-content/60 mb-2">
                <span className={`rounded px-1.5 py-0.5 ${PRIORITY_STYLE[letter]}`}>{letter}</span>{PRIORITIES[letter]}
            </h3>
            <div ref={setNodeRef} className={`space-y-2 rounded-xl transition-colors ${isOver ? "bg-primary/10" : ""}`}>
                {children}
                {empty && <div className="rounded-xl border border-dashed border-base-content/15 px-3 py-3 text-sm text-base-content/40">{dragging ? "Drop here" : "Nothing here yet"}</div>}
            </div>
        </section>
    );
};

const TodayPage = () => {
    const [params, setParams] = useSearchParams();
    const todayStr = toDay();
    const day = params.get("d") || todayStr;
    const isToday = day === todayStr;
    const setDay = (d) => setParams(d === todayStr ? {} : { d });

    const [tasks, setTasks] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [carryCount, setCarryCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [slow, setSlow] = useState(false);
    const [editing, setEditing] = useState(null);
    const [dragging, setDragging] = useState(false);
    const addRef = useRef(null);
    const { goals } = useGoals();
    const timer = useTimer();

    const load = useCallback(async () => {
        try {
            const [t, p, y] = await Promise.all([
                api.get("/tasks", { params: { date: day } }),
                api.get("/pomodoros", { params: { from: day, to: day } }),
                api.get("/tasks", { params: { date: addDays(day, -1) } }),
            ]);
            setTasks(t.data);
            setSessions(p.data);
            setCarryCount(y.data.filter((x) => x.status === "todo" && ["A", "B", "C"].includes(x.priority)).length);
        } catch (error) {
            apiError(error, "Couldn't load your day. Is the server awake?");
        } finally {
            setLoading(false);
            setSlow(false);
        }
    }, [day]);

    useEffect(() => {
        setLoading(true);
        load();
        const slowTimer = setTimeout(() => setSlow(true), 3000);
        window.addEventListener("pomodoro-logged", load);
        return () => { clearTimeout(slowTimer); window.removeEventListener("pomodoro-logged", load); };
    }, [load]);

    // "n" jumps to the add box from anywhere (unless you're already typing).
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "n" || e.metaKey || e.ctrlKey || e.altKey) return;
            if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
            e.preventDefault();
            addRef.current?.focus();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const groups = useMemo(() => {
        const g = Object.fromEntries(LETTERS.map((l) => [l, []]));
        [...tasks].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)).forEach((t) => g[t.priority].push(t));
        return g;
    }, [tasks]);
    const goalById = useMemo(() => new Map(goals.map((g) => [g._id, g])), [goals]);
    const goalOptions = useMemo(() => goalOptionsForDay(goals, day), [goals, day]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const replace = (updated) => setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));

    const addTask = async (data) => {
        try {
            const res = await api.post("/tasks", { ...data, date: day });
            setTasks((prev) => [...prev, res.data]);
        } catch (error) {
            apiError(error, "Couldn't add the task");
        }
    };
    const toggle = async (task) => {
        const next = task.status === "done" ? "todo" : "done";
        replace({ ...task, status: next });
        try {
            const res = await api.put(`/tasks/${task._id}`, { status: next });
            replace(res.data);
            if (next === "done" && groups.A[0]?._id === task._id) toast.success("You ate the frog! 🐸 The rest of the day is easy.", { duration: 5000 });
        } catch (error) {
            replace(task);
            apiError(error, "Couldn't update the task");
        }
    };
    const changePriority = async (task, priority) => {
        if (priority === task.priority) return;
        const order = groups[priority].length + 1;
        replace({ ...task, priority, order });
        try {
            replace((await api.put(`/tasks/${task._id}`, { priority, order })).data);
        } catch (error) {
            replace(task);
            apiError(error, "Couldn't change priority");
        }
    };
    const saveEdit = async (patch) => {
        const task = editing;
        setEditing(null);
        try {
            const body = { ...patch };
            if (patch.priority) body.order = groups[patch.priority].length + 1;
            const res = await api.put(`/tasks/${task._id}`, body);
            if (res.data.date !== day) {
                setTasks((prev) => prev.filter((t) => t._id !== task._id));
                toast.success(`Moved to ${longDate(res.data.date)}`);
            } else replace(res.data);
        } catch (error) {
            apiError(error, "Couldn't save the task");
        }
    };
    const remove = async (task) => {
        setEditing(null);
        setTasks((prev) => prev.filter((t) => t._id !== task._id));
        try {
            await api.delete(`/tasks/${task._id}`);
        } catch (error) {
            apiError(error, "Couldn't delete the task");
            return load();
        }
        toast((t) => (
            <span className="flex items-center gap-3 text-sm">
                Task deleted
                <button className="btn btn-primary btn-xs" onClick={async () => {
                    toast.dismiss(t.id);
                    const rest = Object.fromEntries(Object.entries(task).filter(([k]) => !(["_id", "createdAt", "updatedAt", "__v", "completedAt"].includes(k))));
                    try { await api.post("/tasks", rest); load(); } catch (e) { apiError(e, "Couldn't restore the task"); }
                }}>Undo</button>
            </span>
        ), { duration: 6000 });
    };
    const carryOver = async () => {
        try {
            const res = await api.post("/tasks/carry-over", { from: addDays(day, -1), to: day });
            toast.success(`Moved ${res.data.moved} task${res.data.moved === 1 ? "" : "s"} here`);
            load();
        } catch (error) {
            apiError(error, "Couldn't move the tasks");
        }
    };

    // Drag within a group to rank it, or onto another group to change its priority.
    const onDragEnd = async ({ active, over }) => {
        setDragging(false);
        if (!over || active.id === over.id) return;
        const moved = tasks.find((t) => t._id === active.id);
        const overTask = tasks.find((t) => t._id === over.id);
        const target = overTask ? overTask.priority : String(over.id).replace("group-", "");
        const overIndex = overTask ? groups[target].findIndex((t) => t._id === over.id) : groups[target].length;

        let lists;
        if (target === moved.priority) {
            const from = groups[target].findIndex((t) => t._id === moved._id);
            lists = { [target]: arrayMove(groups[target], from, overIndex) };
        } else {
            const into = [...groups[target]];
            into.splice(overIndex, 0, { ...moved, priority: target });
            lists = { [moved.priority]: groups[moved.priority].filter((t) => t._id !== moved._id), [target]: into };
        }
        const changed = Object.values(lists).flatMap((list) => list.map((t, i) => ({ ...t, order: i + 1 })))
            .filter((t) => { const old = tasks.find((x) => x._id === t._id); return old.order !== t.order || old.priority !== t.priority; });
        setTasks((prev) => prev.map((t) => changed.find((c) => c._id === t._id) ?? t));
        try {
            await Promise.all(changed.map((t) => api.put(`/tasks/${t._id}`, { priority: t.priority, order: t.order })));
        } catch (error) {
            apiError(error, "Couldn't save the new order");
            load();
        }
    };

    const frog = groups.A[0];
    const openTasks = tasks.filter((t) => t.status === "todo" && t.priority !== "E");
    const real = tasks.filter((t) => ["A", "B", "C"].includes(t.priority));
    const doneCount = real.filter((t) => t.status === "done").length;
    const pct = real.length ? Math.round((doneCount / real.length) * 100) : 0;
    const focusSessions = sessions.filter((s) => s.kind === "focus");
    const pomodorosToday = focusSessions.filter((s) => s.completed).length;
    const focusMinutes = Math.round(focusSessions.reduce((n, s) => n + s.actualSeconds, 0) / 60);

    return (
        <div>
            <PeriodNav title={isToday ? greeting() : longDate(day)} isCurrent={isToday}
                subtitle={isToday ? longDate(day) : "Planning ahead is half the work."}
                onPrev={() => setDay(addDays(day, -1))} onNext={() => setDay(addDays(day, 1))} onToday={() => setDay(todayStr)} />

            {real.length > 0 && (
                <div className="mb-5 flex items-center gap-3" aria-label="Day progress">
                    <progress className="progress progress-primary flex-1 h-2" value={pct} max="100" />
                    <span className="text-xs text-base-content/60 tabular whitespace-nowrap">{doneCount}/{real.length} done</span>
                </div>
            )}

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
                <div className="lg:col-start-1 min-w-0 space-y-4">
                    {!loading && <FrogCard frog={frog} onStart={timer.startForTask} onOpen={setEditing} />}
                </div>

                <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-20 min-w-0">
                    <TimerPanel tasks={openTasks} pomodorosToday={pomodorosToday} focusMinutesToday={focusMinutes} />
                </div>

                <div className="lg:col-start-1 min-w-0 space-y-4">
                    {carryCount > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-box border border-secondary/30 bg-secondary/10 px-4 py-3 text-sm">
                            <span>{carryCount} unfinished task{carryCount === 1 ? "" : "s"} from yesterday</span>
                            <button className="btn btn-sm btn-secondary" onClick={carryOver}>Bring to this day</button>
                        </div>
                    )}

                    <QuickAdd goalOptions={goalOptions} defaultPriority={groups.A.length === 0 ? "A" : "B"} onAdd={addTask} inputRef={addRef} />

                    {loading ? (
                        <>
                            <TaskListSkeleton />
                            {slow && <p className="text-center text-xs text-base-content/50">Still loading. Free hosting can take up to a minute to wake up.</p>}
                        </>
                    ) : tasks.length === 0 ? (
                        <EmptyDay />
                    ) : (
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={() => setDragging(true)} onDragCancel={() => setDragging(false)} onDragEnd={onDragEnd}>
                            <div className="space-y-5">
                                {LETTERS.map((letter) => (
                                    <Group key={letter} letter={letter} tasks={groups[letter]} dragging={dragging}>
                                        <SortableContext items={groups[letter].map((t) => t._id)} strategy={verticalListSortingStrategy}>
                                            {groups[letter].map((task, i) => (
                                                <TaskRow key={task._id} task={task} label={`${letter}-${i + 1}`} goal={goalById.get(task.goal)}
                                                    active={timer.t.taskId === task._id && timer.t.status !== "idle"}
                                                    onToggle={toggle} onOpen={setEditing} onStart={timer.startForTask} onDelete={remove} onPriority={changePriority} />
                                            ))}
                                        </SortableContext>
                                    </Group>
                                ))}
                            </div>
                        </DndContext>
                    )}
                </div>
            </div>

            <TaskModal task={editing} goalOptions={goalOptions} onSave={saveEdit} onDelete={() => remove(editing)} onClose={() => setEditing(null)} />
        </div>
    );
};

export default TodayPage;
