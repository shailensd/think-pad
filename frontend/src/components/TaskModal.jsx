import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { PERIOD_LABEL, PRIORITIES, PRIORITY_STYLE } from "../lib/goals";
import { addDays, toDay } from "../lib/dates";

const Form = ({ task, goalOptions, onSave, onDelete, onClose }) => {
    const [f, setF] = useState({ title: task.title, notes: task.notes || "", date: task.date, priority: task.priority, estimate: task.estimate, goal: task.goal || "" });
    const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
    const options = goalOptions;

    const submit = (e) => {
        e.preventDefault();
        if (!f.title.trim()) return;
        const patch = { title: f.title.trim(), notes: f.notes.trim(), date: f.date, estimate: Number(f.estimate) || 0, goal: f.goal || null };
        if (f.priority !== task.priority) patch.priority = f.priority;
        onSave(patch);
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <h3 className="font-semibold text-lg">Edit task</h3>
            <input autoFocus className="input input-bordered w-full" value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={300} aria-label="Title" />
            <textarea className="textarea textarea-bordered w-full" rows={3} placeholder="Notes (optional)" value={f.notes}
                onChange={(e) => set("notes", e.target.value)} maxLength={2000} aria-label="Notes" />

            <div className="flex gap-1" role="radiogroup" aria-label="Priority">
                {Object.entries(PRIORITIES).map(([k, v]) => (
                    <button type="button" key={k} role="radio" aria-checked={f.priority === k} onClick={() => set("priority", k)}
                        className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition ${f.priority === k ? `${PRIORITY_STYLE[k]} ring-2 ring-current` : "bg-base-200 text-base-content/50"}`} title={v}>{k}</button>
                ))}
            </div>
            <p className="text-xs text-base-content/50 -mt-2">{PRIORITIES[f.priority]}</p>

            <div className="grid grid-cols-2 gap-3">
                <label className="text-xs text-base-content/60">Day
                    <div className="flex gap-1 mt-1">
                        <input type="date" className="input input-bordered input-sm w-full" value={f.date} onChange={(e) => e.target.value && set("date", e.target.value)} />
                    </div>
                    <button type="button" className="link link-primary text-xs mt-1" onClick={() => set("date", addDays(f.date === task.date ? toDay() : f.date, 1))}>Move to tomorrow</button>
                </label>
                <label className="text-xs text-base-content/60">Pomodoros planned
                    <input type="number" min="0" max="50" className="input input-bordered input-sm w-full mt-1" value={f.estimate} onChange={(e) => set("estimate", e.target.value)} />
                    <span className="text-xs text-base-content/50 mt-1 block">🍅 {task.pomodorosDone} done so far</span>
                </label>
            </div>

            <label className="block text-xs text-base-content/60">Serves goal
                <select className="select select-bordered select-sm w-full mt-1" value={f.goal} onChange={(e) => set("goal", e.target.value)}>
                    <option value="">No goal</option>
                    {options.map((g) => <option key={g._id} value={g._id}>{PERIOD_LABEL[g.period]} · {g.title}</option>)}
                    {task.goal && !options.some((g) => g._id === task.goal) && <option value={task.goal}>(current goal)</option>}
                </select>
            </label>

            <div className="modal-action justify-between">
                <button type="button" className="btn btn-ghost text-error btn-sm" onClick={onDelete}><Trash2 className="size-4" />Delete</button>
                <div className="flex gap-2">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn btn-primary btn-sm">Save</button>
                </div>
            </div>
        </form>
    );
};

// Native <dialog>: focus trap, Esc to close and backdrop come for free.
const TaskModal = ({ task, goalOptions, onSave, onDelete, onClose }) => {
    const ref = useRef(null);
    useEffect(() => {
        const dlg = ref.current;
        if (task && !dlg.open) dlg.showModal();
        if (!task && dlg.open) dlg.close();
    }, [task]);

    return (
        <dialog ref={ref} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
            <div className="modal-box">
                {task && <Form key={task._id} task={task} goalOptions={goalOptions} onSave={onSave} onDelete={onDelete} onClose={onClose} />}
            </div>
            <form method="dialog" className="modal-backdrop"><button aria-label="Close">close</button></form>
        </dialog>
    );
};

export default TaskModal;
