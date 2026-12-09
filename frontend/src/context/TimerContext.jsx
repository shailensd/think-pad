import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { toDay } from "../lib/dates";
import { TimerContext } from "./timerState";

const STATE_KEY = "thinkpad.timer";
const SETTINGS_KEY = "thinkpad.timerSettings";
const DEFAULT_SETTINGS = { focus: 25, short: 5, long: 15 };
const INITIAL = { mode: "focus", status: "idle", taskId: null, taskTitle: "", plannedSeconds: 0, endsAt: 0, remainingMs: 0, startedAt: 0, cycle: 0 };

const DAY_KEY = "thinkpad.timerDay";

// An idle timer left over from a previous day (e.g. sitting on "short break") starts fresh.
const loadTimer = () => {
    const stored = load(STATE_KEY, INITIAL);
    return stored.status === "idle" && localStorage.getItem(DAY_KEY) !== toDay() ? INITIAL : stored;
};

const load = (key, fallback) => {
    try {
        return { ...fallback, ...JSON.parse(localStorage.getItem(key)) };
    } catch {
        return fallback;
    }
};

function beep() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.25, 0.5].forEach((delay) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.value = 880;
            gain.gain.value = 0.15;
            osc.connect(gain).connect(ctx.destination);
            osc.start(ctx.currentTime + delay);
            osc.stop(ctx.currentTime + delay + 0.15);
        });
    } catch {
        /* audio unavailable */
    }
}

export function TimerProvider({ children }) {
    const [settings, setSettings] = useState(() => load(SETTINGS_KEY, DEFAULT_SETTINGS));
    const [t, setT] = useState(loadTimer);
    const [now, setNow] = useState(() => Date.now());
    const tRef = useRef(t);
    const busy = useRef(false);
    useEffect(() => { tRef.current = t; });

    useEffect(() => {
        localStorage.setItem(STATE_KEY, JSON.stringify(t));
        localStorage.setItem(DAY_KEY, toDay());
    }, [t]);
    useEffect(() => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)), [settings]);

    useEffect(() => {
        if (t.status !== "running") return;
        const id = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(id);
    }, [t.status]);

    const remainingMs =
        t.status === "running" ? Math.max(0, t.endsAt - now)
            : t.status === "paused" ? t.remainingMs
                : settings[t.mode] * 60 * 1000;

    // Stop the timer. completed=true logs a full pomodoro; false logs a partial one if >= 1 minute of focus.
    const finish = useCallback(async (completed) => {
        const cur = tRef.current;
        if (busy.current || cur.status === "idle") return;
        busy.current = true;
        const left = cur.status === "running" ? Math.max(0, cur.endsAt - Date.now()) : cur.remainingMs;
        const actualSeconds = completed ? cur.plannedSeconds : Math.round(cur.plannedSeconds - left / 1000);

        const wasFocus = cur.mode === "focus";
        const cycle = completed && wasFocus ? cur.cycle + 1 : cur.cycle;
        const nextMode = !wasFocus ? "focus" : completed ? (cycle % 4 === 0 ? "long" : "short") : "focus";
        setT({ ...INITIAL, mode: nextMode, taskId: cur.taskId, taskTitle: cur.taskTitle, cycle });

        if (completed) {
            beep();
            const msg = wasFocus ? `Pomodoro done${cur.taskTitle ? `: ${cur.taskTitle}` : ""}. Take a break.` : "Break over. Ready to focus?";
            toast.success(msg, { duration: 6000, icon: wasFocus ? "🍅" : "⏰" });
            if ("Notification" in window && Notification.permission === "granted") new Notification("ThinkPad", { body: msg });
        }
        if (wasFocus && (completed || actualSeconds >= 60)) {
            try {
                await api.post("/pomodoros", {
                    task: cur.taskId,
                    kind: "focus",
                    plannedSeconds: cur.plannedSeconds,
                    actualSeconds,
                    completed,
                    date: toDay(new Date(cur.startedAt)),
                    startedAt: new Date(cur.startedAt).toISOString(),
                });
                window.dispatchEvent(new Event("pomodoro-logged"));
            } catch (error) {
                console.error("Failed to log pomodoro:", error);
                toast.error("Couldn't save that pomodoro");
            }
        }
        busy.current = false;
    }, []);

    useEffect(() => {
        if (t.status === "running" && remainingMs === 0) finish(true);
    }, [t.status, remainingMs, finish]);

    // Show the countdown in the browser tab title.
    useEffect(() => {
        const mm = String(Math.floor(remainingMs / 60000)).padStart(2, "0");
        const ss = String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, "0");
        document.title = t.status === "idle" ? "ThinkPad" : `${mm}:${ss} ${t.mode === "focus" ? "🍅" : "☕"} ThinkPad`;
    }, [remainingMs, t.status, t.mode]);

    const value = useMemo(() => {
        const start = () => {
            if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
            const plannedSeconds = settings[tRef.current.mode] * 60;
            const startedAt = Date.now();
            setT((s) => ({ ...s, status: "running", plannedSeconds, startedAt, endsAt: startedAt + plannedSeconds * 1000 }));
        };
        return {
            t, settings, remainingMs,
            progress: t.status === "idle" ? 0 : 1 - remainingMs / (t.plannedSeconds * 1000),
            start,
            pause: () => setT((s) => ({ ...s, status: "paused", remainingMs: Math.max(0, s.endsAt - Date.now()) })),
            resume: () => setT((s) => ({ ...s, status: "running", endsAt: Date.now() + s.remainingMs })),
            stop: () => finish(false),
            skipBreak: () => setT((s) => ({ ...INITIAL, cycle: s.cycle, taskId: s.taskId, taskTitle: s.taskTitle })),
            setMode: (mode) => tRef.current.status === "idle" && setT((s) => ({ ...s, mode })),
            setTask: (task) => setT((s) => ({ ...s, taskId: task?._id ?? null, taskTitle: task?.title ?? "" })),
            // One click from a task row: link it and start a focus session.
            startForTask: (task) => {
                if (tRef.current.status !== "idle") return toast("Finish or stop the current timer first", { icon: "⏱️" });
                const plannedSeconds = settings.focus * 60;
                const startedAt = Date.now();
                if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
                setT((s) => ({ ...s, mode: "focus", taskId: task._id, taskTitle: task.title, status: "running", plannedSeconds, startedAt, endsAt: startedAt + plannedSeconds * 1000 }));
            },
            setDuration: (key, minutes) => setSettings((s) => ({ ...s, [key]: Math.min(180, Math.max(1, Number(minutes) || 1)) })),
        };
    }, [t, settings, remainingMs, finish]);

    return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}
