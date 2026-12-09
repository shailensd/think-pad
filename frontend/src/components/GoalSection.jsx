import { useState } from "react";
import { Check, Trash2, Undo2 } from "lucide-react";
import { PERIOD_LABEL } from "../lib/goals";

const PROMPT = {
    year: { title: "e.g. Run a half marathon in under 2 hours", why: "Why does this matter? What will you gain? (Tracy: write down every benefit)" },
    month: { title: "e.g. Run 3x a week, build to 15 km", why: "How does this move the year goal forward?" },
    week: { title: "e.g. Three runs: Mon, Wed, Sat", why: "What does done look like this week?" },
};

// Goals for one period (a year, month or week), with progress from linked tasks.
// parentOptions: goals from the level above this one can be linked to (the "table setting" cascade).
const GoalSection = ({ period, periodKey, goals, parentOptions, allGoals, onAdd, onUpdate, onDelete }) => {
    const [title, setTitle] = useState("");
    const [why, setWhy] = useState("");
    const [parent, setParent] = useState("");
    const byId = new Map(allGoals.map((g) => [g._id, g]));

    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        const ok = await onAdd({ title: title.trim(), why: why.trim(), period, periodKey, parent: parent || null });
        if (ok) { setTitle(""); setWhy(""); }
    };

    return (
        <section className="space-y-3">
            <h3 className="text-lg font-semibold">{PERIOD_LABEL[period]} goals</h3>
            {goals.length === 0 && <p className="text-base-content/60 text-sm">No goals yet. Unwritten goals are just wishes: write them down.</p>}

            <div className="grid md:grid-cols-2 gap-3">
                {goals.map((g) => {
                    const pct = g.total ? Math.round((g.done / g.total) * 100) : 0;
                    const dim = g.status !== "active";
                    return (
                        <div key={g._id} className={`card bg-base-100 border border-base-content/10 ${dim ? "opacity-60" : ""}`}>
                            <div className="card-body p-4 gap-2">
                                <div className="flex items-start justify-between gap-2">
                                    <h4 className={`font-semibold ${g.status === "done" ? "line-through" : ""}`}>{g.title}</h4>
                                    <div className="flex shrink-0">
                                        <button className="btn btn-ghost btn-xs" title={g.status === "done" ? "Reopen" : "Mark achieved"}
                                            onClick={() => onUpdate(g._id, { status: g.status === "done" ? "active" : "done" })}>
                                            {g.status === "done" ? <Undo2 className="size-4" /> : <Check className="size-4" />}
                                        </button>
                                        <button className="btn btn-ghost btn-xs text-error" aria-label="Delete goal"
                                            onClick={() => window.confirm(`Delete "${g.title}"? Its tasks are kept.`) && onDelete(g._id)}>
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                </div>
                                {g.why && <p className="text-sm text-base-content/70 whitespace-pre-line">{g.why}</p>}
                                {g.parent && byId.get(g.parent) && <p className="text-xs text-primary/80">↳ {PERIOD_LABEL[byId.get(g.parent).period]}: {byId.get(g.parent).title}</p>}
                                <div className="flex items-center gap-2 text-xs text-base-content/60">
                                    <progress className="progress progress-primary flex-1" value={pct} max="100" />
                                    {g.total ? `${g.done}/${g.total} tasks` : "no tasks yet"}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <form onSubmit={submit} className="card bg-base-100 border border-dashed border-base-content/20">
                <div className="card-body p-4 gap-2">
                    <input className="input input-bordered input-sm" placeholder={PROMPT[period].title} value={title}
                        onChange={(e) => setTitle(e.target.value)} maxLength={200} />
                    <textarea className="textarea textarea-bordered textarea-sm" rows={2} placeholder={PROMPT[period].why}
                        value={why} onChange={(e) => setWhy(e.target.value)} maxLength={2000} />
                    <div className="flex gap-2">
                        {parentOptions.length > 0 && (
                            <select className="select select-bordered select-sm flex-1" value={parent} onChange={(e) => setParent(e.target.value)}>
                                <option value="">Supports no higher goal</option>
                                {parentOptions.map((g) => <option key={g._id} value={g._id}>{g.title}</option>)}
                            </select>
                        )}
                        <button className="btn btn-primary btn-sm" type="submit">Add goal</button>
                    </div>
                </div>
            </form>
        </section>
    );
};

export default GoalSection;
