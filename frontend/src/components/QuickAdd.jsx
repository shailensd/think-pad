import { useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { PERIOD_LABEL, PRIORITIES, PRIORITY_STYLE } from "../lib/goals";

// One-line add: type, pick a priority chip, press Enter. Pomodoro estimate and goal are optional extras.
const QuickAdd = ({ goalOptions, defaultPriority, onAdd, inputRef }) => {
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState(null);
    const [open, setOpen] = useState(false);
    const [estimate, setEstimate] = useState(1);
    const [goal, setGoal] = useState("");
    const current = priority ?? defaultPriority;

    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        await onAdd({ title: title.trim(), priority: current, estimate: Number(estimate) || 0, goal: goal || null });
        setTitle("");
        setPriority(null);
        inputRef?.current?.focus();
    };

    return (
        <form onSubmit={submit} className="surface p-3 space-y-3">
            <div className="flex gap-2">
                <input ref={inputRef} className="input input-bordered flex-1 min-w-0" placeholder="What needs doing today?  (press N)"
                    value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} aria-label="New task"
                    onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()} />
                <button className="btn btn-primary" type="submit" disabled={!title.trim()} aria-label="Add task"><Plus className="size-5" /><span className="hidden sm:inline">Add</span></button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="flex gap-1" role="radiogroup" aria-label="Priority">
                    {Object.entries(PRIORITIES).map(([k, v]) => (
                        <button type="button" key={k} role="radio" aria-checked={current === k} title={`${k}: ${v}`}
                            onClick={() => setPriority(k)}
                            className={`h-8 min-w-8 px-2 rounded-lg text-sm font-semibold transition ${current === k ? `${PRIORITY_STYLE[k]} ring-2 ring-current` : "bg-base-200 text-base-content/50 hover:text-base-content"}`}>
                            {k}
                        </button>
                    ))}
                </div>
                <span className="text-xs text-base-content/50 hidden sm:inline">{PRIORITIES[current]}</span>
                <button type="button" className="btn btn-ghost btn-xs ml-auto gap-1" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
                    <SlidersHorizontal className="size-3" />Options
                </button>
            </div>
            {open && (
                <div className="grid sm:grid-cols-[8rem_1fr] gap-3">
                    <label className="text-xs text-base-content/60">Pomodoros planned
                        <input type="number" min="0" max="50" className="input input-bordered input-sm w-full mt-1" value={estimate} onChange={(e) => setEstimate(e.target.value)} />
                    </label>
                    <label className="text-xs text-base-content/60">Serves goal
                        <select className="select select-bordered select-sm w-full mt-1" value={goal} onChange={(e) => setGoal(e.target.value)}>
                            <option value="">No goal</option>
                            {goalOptions.map((g) => <option key={g._id} value={g._id}>{PERIOD_LABEL[g.period]} · {g.title}</option>)}
                        </select>
                    </label>
                </div>
            )}
        </form>
    );
};

export default QuickAdd;
