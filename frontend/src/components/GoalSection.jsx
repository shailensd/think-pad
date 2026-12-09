import { useEffect, useRef, useState } from "react";
import { Check, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { PERIOD_LABEL } from "../lib/goals";

const PROMPT = {
    year: { title: "e.g. Run a half marathon in under 2 hours", why: "Why does this matter? What will you gain? Write down every benefit." },
    month: { title: "e.g. Run 3x a week, build up to 15 km", why: "How does this move the year goal forward?" },
    week: { title: "e.g. Three runs: Mon, Wed, Sat", why: "What does done look like this week?" },
};

const GoalForm = ({ period, initial, parentOptions, onSubmit, onCancel, submitLabel }) => {
    const [title, setTitle] = useState(initial?.title ?? "");
    const [why, setWhy] = useState(initial?.why ?? "");
    const [parent, setParent] = useState(initial?.parent ?? "");
    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        await onSubmit({ title: title.trim(), why: why.trim(), parent: parent || null });
    };
    return (
        <form onSubmit={submit} className="space-y-3">
            <input autoFocus className="input input-bordered w-full" placeholder={PROMPT[period].title} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} aria-label="Goal" />
            <textarea className="textarea textarea-bordered w-full" rows={2} placeholder={PROMPT[period].why} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={2000} aria-label="Why it matters" />
            {parentOptions.length > 0 && (
                <select className="select select-bordered select-sm w-full" value={parent} onChange={(e) => setParent(e.target.value)} aria-label="Supports">
                    <option value="">Doesn't support a higher goal</option>
                    {parentOptions.map((g) => <option key={g._id} value={g._id}>Supports: {g.title}</option>)}
                </select>
            )}
            <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={!title.trim()}>{submitLabel}</button>
            </div>
        </form>
    );
};

const GoalModal = ({ goal, parentOptions, onSave, onClose }) => {
    const ref = useRef(null);
    useEffect(() => {
        const d = ref.current;
        if (goal && !d.open) d.showModal();
        if (!goal && d.open) d.close();
    }, [goal]);
    return (
        <dialog ref={ref} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
            <div className="modal-box">
                <h3 className="font-semibold text-lg mb-4">Edit goal</h3>
                {goal && <GoalForm key={goal._id} period={goal.period} initial={goal} parentOptions={parentOptions} submitLabel="Save"
                    onSubmit={(data) => onSave(goal._id, data)} onCancel={onClose} />}
            </div>
            <form method="dialog" className="modal-backdrop"><button aria-label="Close">close</button></form>
        </dialog>
    );
};

// Goals for one period, with progress from linked tasks. parentOptions = goals of the level above.
const GoalSection = ({ period, periodKey, goals, parentOptions, allGoals, onAdd, onUpdate, onDelete }) => {
    const [adding, setAdding] = useState(false);
    const [editing, setEditing] = useState(null);
    const byId = new Map(allGoals.map((g) => [g._id, g]));

    return (
        <section className="space-y-3" aria-label={`${PERIOD_LABEL[period]} goals`}>
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{PERIOD_LABEL[period]} goals</h3>
                {!adding && goals.length > 0 && <button className="btn btn-sm btn-ghost gap-1" onClick={() => setAdding(true)}><Plus className="size-4" />Add goal</button>}
            </div>

            {goals.length === 0 && !adding && (
                <div className="surface p-6 text-center">
                    <p className="font-medium">No {period} goals yet</p>
                    <p className="text-sm text-base-content/60 mt-1 mb-4">A goal that isn't written down is just a wish. Add one and link your daily tasks to it.</p>
                    <button className="btn btn-primary btn-sm gap-1" onClick={() => setAdding(true)}><Plus className="size-4" />Add your first goal</button>
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-3">
                {goals.map((g) => {
                    const pct = g.total ? Math.round((g.done / g.total) * 100) : 0;
                    const dim = g.status !== "active";
                    const parent = g.parent && byId.get(g.parent);
                    return (
                        <article key={g._id} className={`surface p-4 space-y-2 ${dim ? "opacity-60" : ""}`}>
                            <div className="flex items-start justify-between gap-2">
                                <h4 className={`font-semibold leading-snug ${g.status === "done" ? "line-through" : ""}`}>{g.title}</h4>
                                <div className="flex shrink-0 -mr-1">
                                    <button className="btn btn-ghost btn-xs btn-square" aria-label={g.status === "done" ? "Reopen goal" : "Mark goal achieved"} title={g.status === "done" ? "Reopen" : "Mark achieved"}
                                        onClick={() => onUpdate(g._id, { status: g.status === "done" ? "active" : "done" })}>
                                        {g.status === "done" ? <Undo2 className="size-4" /> : <Check className="size-4" />}
                                    </button>
                                    <button className="btn btn-ghost btn-xs btn-square" aria-label="Edit goal" onClick={() => setEditing(g)}><Pencil className="size-4" /></button>
                                    <button className="btn btn-ghost btn-xs btn-square text-error" aria-label="Delete goal"
                                        onClick={() => window.confirm(`Delete "${g.title}"? Its tasks are kept.`) && onDelete(g._id)}><Trash2 className="size-4" /></button>
                                </div>
                            </div>
                            {g.why && <p className="text-sm text-base-content/70 whitespace-pre-line">{g.why}</p>}
                            {parent && <p className="text-xs text-primary/80">↳ {PERIOD_LABEL[parent.period]}: {parent.title}</p>}
                            <div className="flex items-center gap-2 text-xs text-base-content/60">
                                <progress className="progress progress-primary flex-1" value={pct} max="100" aria-label="Progress" />
                                <span className="tabular whitespace-nowrap">{g.total ? `${g.done}/${g.total} tasks` : "no tasks yet"}</span>
                            </div>
                        </article>
                    );
                })}
            </div>

            {adding && (
                <div className="surface p-4 border-dashed">
                    <GoalForm period={period} parentOptions={parentOptions} submitLabel="Add goal" onCancel={() => setAdding(false)}
                        onSubmit={async (data) => { if (await onAdd({ ...data, period, periodKey })) setAdding(false); }} />
                </div>
            )}

            <GoalModal goal={editing} parentOptions={parentOptions} onClose={() => setEditing(null)}
                onSave={async (id, data) => { await onUpdate(id, data); setEditing(null); }} />
        </section>
    );
};

export default GoalSection;
