import { ArrowDown, ArrowUp, Play, Trash2 } from "lucide-react";
import { PRIORITIES } from "../lib/goals";

const TaskRow = ({ task, label, goal, isFirst, isLast, active, onToggle, onPriority, onMove, onDelete, onStart }) => {
    const done = task.status === "done";
    return (
        <div className={`flex items-center gap-3 rounded-lg border px-3 py-2 bg-base-100 ${active ? "border-primary" : "border-base-content/10"} ${task.priority === "E" ? "opacity-50" : ""}`}>
            <input type="checkbox" className="checkbox checkbox-primary" checked={done} onChange={() => onToggle(task)} aria-label="Complete task" />
            <span className="badge badge-outline font-mono">{label}</span>
            <div className="flex-1 min-w-0">
                <div className={`truncate ${done || task.priority === "E" ? "line-through text-base-content/50" : ""}`}>{task.title}</div>
                {goal && <div className="text-xs text-primary/80 truncate">↳ {goal.title}</div>}
            </div>
            {(task.estimate > 0 || task.pomodorosDone > 0) && (
                <span className="text-sm whitespace-nowrap" title="Pomodoros done / planned">
                    🍅 {task.pomodorosDone}{task.estimate > 0 ? `/${task.estimate}` : ""}
                </span>
            )}
            <select className="select select-ghost select-xs w-14" value={task.priority} aria-label="Priority"
                onChange={(e) => onPriority(task, e.target.value)}>
                {Object.entries(PRIORITIES).map(([k, v]) => <option key={k} value={k} title={v}>{k}</option>)}
            </select>
            <div className="flex">
                <button className="btn btn-ghost btn-xs" disabled={isFirst} onClick={() => onMove(task, -1)} aria-label="Move up"><ArrowUp className="size-3" /></button>
                <button className="btn btn-ghost btn-xs" disabled={isLast} onClick={() => onMove(task, 1)} aria-label="Move down"><ArrowDown className="size-3" /></button>
            </div>
            {!done && <button className="btn btn-primary btn-xs" onClick={() => onStart(task)} title="Start a pomodoro on this task"><Play className="size-3" /></button>}
            <button className="btn btn-ghost btn-xs text-error" onClick={() => onDelete(task)} aria-label="Delete task"><Trash2 className="size-3" /></button>
        </div>
    );
};

export default TaskRow;
