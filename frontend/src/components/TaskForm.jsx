import { useState } from "react";
import { Plus } from "lucide-react";
import { PERIOD_LABEL, PRIORITIES } from "../lib/goals";

const TaskForm = ({ goalOptions, onAdd }) => {
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState("A");
    const [estimate, setEstimate] = useState(1);
    const [goal, setGoal] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        await onAdd({ title: title.trim(), priority, estimate: Number(estimate) || 0, goal: goal || null });
        setTitle("");
    };

    return (
        <form onSubmit={submit} className="card bg-base-100 border border-base-content/10">
            <div className="card-body p-4 gap-3">
                <input className="input input-bordered" placeholder="Add a task for this day…" value={title}
                    onChange={(e) => setTitle(e.target.value)} maxLength={300} />
                <div className="flex flex-wrap gap-2 items-end">
                    <label className="form-control">
                        <span className="label-text text-xs">Priority</span>
                        <select className="select select-bordered select-sm" value={priority} onChange={(e) => setPriority(e.target.value)}>
                            {Object.entries(PRIORITIES).map(([k, v]) => <option key={k} value={k}>{k} – {v}</option>)}
                        </select>
                    </label>
                    <label className="form-control">
                        <span className="label-text text-xs">Pomodoros</span>
                        <input type="number" min="0" max="50" className="input input-bordered input-sm w-20"
                            value={estimate} onChange={(e) => setEstimate(e.target.value)} />
                    </label>
                    <label className="form-control flex-1 min-w-40">
                        <span className="label-text text-xs">Serves goal</span>
                        <select className="select select-bordered select-sm" value={goal} onChange={(e) => setGoal(e.target.value)}>
                            <option value="">No goal</option>
                            {goalOptions.map((g) => <option key={g._id} value={g._id}>{PERIOD_LABEL[g.period]} · {g.title}</option>)}
                        </select>
                    </label>
                    <button className="btn btn-primary btn-sm" type="submit"><Plus className="size-4" />Add</button>
                </div>
            </div>
        </form>
    );
};

export default TaskForm;
