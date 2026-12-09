import { useState } from "react";
import { Pause, Play, Square, SkipForward, Settings } from "lucide-react";
import { useTimer } from "../context/timerState";

const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

const MODES = [["focus", "Focus"], ["short", "Short break"], ["long", "Long break"]];

// tasks: today's open tasks, used to link a pomodoro to what you're working on.
const TimerPanel = ({ tasks, pomodorosToday, focusMinutesToday }) => {
    const timer = useTimer();
    const { t, settings, remainingMs, progress } = timer;
    const [showSettings, setShowSettings] = useState(false);
    const idle = t.status === "idle";
    const running = t.status === "running";
    const isFocus = t.mode === "focus";

    return (
        <div className="card bg-base-100 border border-base-content/10">
            <div className="card-body items-center text-center gap-3">
                <div role="tablist" className="tabs tabs-boxed bg-base-200 w-full">
                    {MODES.map(([key, label]) => (
                        <button key={key} role="tab" disabled={!idle && t.mode !== key}
                            className={`tab flex-1 whitespace-nowrap px-1 text-xs ${t.mode === key ? "tab-active" : ""}`}
                            onClick={() => timer.setMode(key)}>{label}</button>
                    ))}
                </div>

                <div className="radial-progress text-primary" role="timer"
                    style={{ "--value": Math.round(progress * 100), "--size": "12rem", "--thickness": "0.5rem" }}>
                    <span className="text-5xl font-mono text-base-content">{fmt(remainingMs)}</span>
                </div>

                {isFocus && (
                    <select className="select select-bordered select-sm w-full" value={t.taskId ?? ""}
                        disabled={!idle}
                        onChange={(e) => timer.setTask(tasks.find((x) => x._id === e.target.value))}>
                        <option value="">No task (free focus)</option>
                        {tasks.map((x) => <option key={x._id} value={x._id}>{x.priority} · {x.title}</option>)}
                    </select>
                )}
                {!isFocus && <p className="text-sm text-base-content/60">Step away from the screen.</p>}

                <div className="flex gap-2">
                    {idle && <button className="btn btn-primary" onClick={timer.start}><Play className="size-4" />Start</button>}
                    {running && <button className="btn btn-primary" onClick={timer.pause}><Pause className="size-4" />Pause</button>}
                    {t.status === "paused" && <button className="btn btn-primary" onClick={timer.resume}><Play className="size-4" />Resume</button>}
                    {!idle && <button className="btn btn-outline" onClick={timer.stop}><Square className="size-4" />Stop</button>}
                    {idle && !isFocus && <button className="btn btn-ghost" onClick={timer.skipBreak}><SkipForward className="size-4" />Skip</button>}
                </div>

                <div className="text-sm text-base-content/70">
                    🍅 {pomodorosToday} today · {focusMinutesToday} min focused
                    <span className="ml-2 opacity-60">({t.cycle % 4}/4 to long break)</span>
                </div>

                <button className="btn btn-ghost btn-xs" onClick={() => setShowSettings((v) => !v)}>
                    <Settings className="size-3" />Durations
                </button>
                {showSettings && (
                    <div className="flex gap-3">
                        {MODES.map(([key, label]) => (
                            <label key={key} className="form-control text-xs">
                                <span className="label-text text-xs">{label}</span>
                                <input type="number" min="1" max="180" className="input input-bordered input-xs w-16"
                                    value={settings[key]} disabled={!idle}
                                    onChange={(e) => timer.setDuration(key, e.target.value)} />
                            </label>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TimerPanel;
