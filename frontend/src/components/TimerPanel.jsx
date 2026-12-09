import { useState } from "react";
import { Pause, Play, Square, SkipForward, Settings2 } from "lucide-react";
import { useTimer } from "../context/timerState";

const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const MODES = [["focus", "Focus"], ["short", "Short break"], ["long", "Long break"]];
const R = 52;
const C = 2 * Math.PI * R;

const Ring = ({ progress, mode, children }) => (
    <div className="relative aspect-square w-full max-w-[13rem] mx-auto">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="7" className="stroke-base-content/10" />
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="7" strokeLinecap="round"
                className={`transition-[stroke-dashoffset] duration-300 ${mode === "focus" ? "stroke-primary" : "stroke-info"}`}
                strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        </svg>
        <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
);

// tasks: open tasks to link a pomodoro to.
const TimerPanel = ({ tasks, pomodorosToday, focusMinutesToday }) => {
    const timer = useTimer();
    const { t, settings, remainingMs, progress } = timer;
    const [showSettings, setShowSettings] = useState(false);
    const idle = t.status === "idle";
    const isFocus = t.mode === "focus";
    const linked = tasks.find((x) => x._id === t.taskId);

    return (
        <section className="surface p-4 sm:p-5" aria-label="Pomodoro timer">
            <div role="tablist" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-base-200 mb-4">
                {MODES.map(([key, label]) => (
                    <button key={key} role="tab" aria-selected={t.mode === key} disabled={!idle && t.mode !== key}
                        className={`rounded-lg py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${t.mode === key ? "bg-base-100 shadow text-base-content" : "text-base-content/60 hover:text-base-content"}`}
                        onClick={() => timer.setMode(key)}>{label}</button>
                ))}
            </div>

            <div className="flex items-center gap-4 lg:flex-col lg:gap-4">
                <div className="w-32 shrink-0 lg:w-full">
                    <Ring progress={progress} mode={t.mode}>
                        <div className="text-center" role="timer" aria-live="off">
                            <div className="tabular text-3xl lg:text-5xl font-semibold tracking-tight">{fmt(remainingMs)}</div>
                            <div className="hidden lg:block text-xs text-base-content/50 mt-1">
                                {idle ? (isFocus ? "ready to focus" : "time to rest") : t.status === "paused" ? "paused" : isFocus ? "focusing" : "resting"}
                            </div>
                        </div>
                    </Ring>
                </div>

                <div className="flex-1 min-w-0 w-full space-y-3">
                    {isFocus ? (
                        <label className="block">
                            <span className="text-xs text-base-content/60">Working on</span>
                            <select className="select select-bordered select-sm w-full mt-1" value={t.taskId ?? ""} disabled={!idle}
                                onChange={(e) => timer.setTask(tasks.find((x) => x._id === e.target.value))}>
                                <option value="">Nothing specific</option>
                                {tasks.map((x) => <option key={x._id} value={x._id}>{x.priority} · {x.title}</option>)}
                                {t.taskId && !linked && <option value={t.taskId}>{t.taskTitle}</option>}
                            </select>
                        </label>
                    ) : (
                        <p className="text-sm text-base-content/60">Stand up, stretch, look away from the screen.</p>
                    )}

                    <div className="flex gap-2">
                        {idle && <button className="btn btn-primary flex-1" onClick={timer.start}><Play className="size-4" />Start</button>}
                        {t.status === "running" && <button className="btn btn-primary flex-1" onClick={timer.pause}><Pause className="size-4" />Pause</button>}
                        {t.status === "paused" && <button className="btn btn-primary flex-1" onClick={timer.resume}><Play className="size-4" />Resume</button>}
                        {!idle && <button className="btn btn-outline" onClick={timer.stop} aria-label="Stop timer"><Square className="size-4" /></button>}
                        {idle && !isFocus && <button className="btn btn-ghost" onClick={timer.skipBreak}><SkipForward className="size-4" />Skip</button>}
                    </div>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-base-content/60">
                <span>🍅 <b className="text-base-content">{pomodorosToday}</b> today · {focusMinutesToday} min</span>
                <span className="flex items-center gap-1.5" title={`${t.cycle % 4} of 4 until a long break`}>
                    {[0, 1, 2, 3].map((i) => <span key={i} className={`size-2 rounded-full ${i < t.cycle % 4 ? "bg-primary" : "bg-base-content/15"}`} />)}
                </span>
                <button className="btn btn-ghost btn-xs gap-1" onClick={() => setShowSettings((v) => !v)} aria-expanded={showSettings}>
                    <Settings2 className="size-3" />Durations
                </button>
            </div>

            {showSettings && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                    {MODES.map(([key, label]) => (
                        <label key={key} className="text-xs text-base-content/60">
                            {label}
                            <div className="join w-full mt-1">
                                <input type="number" min="1" max="180" className="input input-bordered input-sm join-item w-full"
                                    value={settings[key]} disabled={!idle} onChange={(e) => timer.setDuration(key, e.target.value)} />
                                <span className="join-item btn btn-sm btn-disabled no-animation">min</span>
                            </div>
                        </label>
                    ))}
                </div>
            )}
        </section>
    );
};

export default TimerPanel;
