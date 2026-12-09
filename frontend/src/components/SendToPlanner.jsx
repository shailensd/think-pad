import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ListPlus, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { toDay, addDays } from "../lib/dates";
import { PRIORITIES, PRIORITY_STYLE } from "../lib/goals";
import { noteLines } from "../lib/noteLines";

// Pick lines from a note and turn each ticked one into its own task. The note is never changed.
const SendToPlanner = ({ content, onClose }) => {
    const [lines, setLines] = useState(() => noteLines(content).map((text) => ({ text, on: false })));
    const [day, setDay] = useState(toDay());
    const [priority, setPriority] = useState("B");
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(null);
    const count = useMemo(() => lines.filter((l) => l.on && l.text.trim()).length, [lines]);
    const patch = (i, p) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...p } : l)));

    const send = async () => {
        setBusy(true);
        try {
            // sequential so tasks keep the note's order
            for (const l of lines.filter((x) => x.on && x.text.trim())) {
                await api.post("/tasks", { title: l.text.trim().slice(0, 300), priority, date: day, estimate: 1 });
            }
            setSent(count);
            toast.success(`${count} task${count === 1 ? "" : "s"} added`);
        } catch {
            toast.error("Couldn't add all tasks. Check your Today list before retrying.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="modal modal-open" role="dialog" aria-modal="true" aria-label="Send lines to planner">
            <div className="modal-box max-w-xl">
                <button className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3" onClick={onClose} aria-label="Close"><X className="size-4" /></button>
                <h3 className="font-bold text-lg">Send to planner</h3>
                {sent !== null ? (
                    <div className="py-6 space-y-4 text-center">
                        <p>{sent} task{sent === 1 ? "" : "s"} added for {day === toDay() ? "today" : day}.</p>
                        <div className="flex justify-center gap-2">
                            <Link to="/" className="btn btn-primary btn-sm">Open Today</Link>
                            <button className="btn btn-ghost btn-sm" onClick={onClose}>Done</button>
                        </div>
                    </div>
                ) : lines.length === 0 ? (
                    <p className="py-6 text-base-content/70">This note has no lines to send.</p>
                ) : (
                    <>
                        <p className="text-sm text-base-content/60 mt-1">Tick the lines that are tasks. Edit any line first. The note stays as it is.</p>
                        <ul className="mt-3 space-y-1 max-h-64 overflow-y-auto">
                            {lines.map((l, i) => (
                                <li key={i} className="flex items-center gap-2">
                                    <input type="checkbox" className="checkbox checkbox-sm" checked={l.on} onChange={(e) => patch(i, { on: e.target.checked })} aria-label={`Include line ${i + 1}`} />
                                    <input className="input input-ghost input-sm flex-1 min-w-0" value={l.text} maxLength={300} onChange={(e) => patch(i, { text: e.target.value })} />
                                </li>
                            ))}
                        </ul>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <div className="flex gap-1" role="radiogroup" aria-label="Priority">
                                {Object.keys(PRIORITIES).map((k) => (
                                    <button type="button" key={k} role="radio" aria-checked={priority === k} title={`${k}: ${PRIORITIES[k]}`} onClick={() => setPriority(k)}
                                        className={`h-8 min-w-8 px-2 rounded-lg text-sm font-semibold ${priority === k ? `${PRIORITY_STYLE[k]} ring-2 ring-current` : "bg-base-200 text-base-content/50"}`}>{k}</button>
                                ))}
                            </div>
                            <input type="date" className="input input-bordered input-sm" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} aria-label="Day" />
                            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setDay(addDays(toDay(), 1))}>Tomorrow</button>
                        </div>
                        <div className="modal-action">
                            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
                            <button className="btn btn-primary" disabled={!count || busy} onClick={send}>
                                <ListPlus className="size-4" />{busy ? "Adding..." : `Add ${count || ""} task${count === 1 ? "" : "s"}`}
                            </button>
                        </div>
                    </>
                )}
            </div>
            <div className="modal-backdrop" onClick={onClose} />
        </div>
    );
};

export default SendToPlanner;
