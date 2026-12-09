import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Play, Trash2 } from "lucide-react";
import { PRIORITIES, PRIORITY_STYLE } from "../lib/goals";
import Pips from "./Pips";

const TaskRow = ({ task, label, goal, active, onToggle, onOpen, onStart, onDelete, onPriority }) => {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: task._id });
    const done = task.status === "done";

    return (
        <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
            className={`group surface flex items-center gap-2 pl-1 pr-2 py-2 ${active ? "!border-primary ring-1 ring-primary/40" : ""} ${isDragging ? "opacity-60 shadow-xl relative z-20" : ""} ${task.priority === "E" ? "opacity-60" : ""}`}>
            <button ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label="Drag to reorder"
                className="touch-none cursor-grab active:cursor-grabbing p-1 text-base-content/30 hover:text-base-content/70 rounded">
                <GripVertical className="size-4" />
            </button>

            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm rounded-full" checked={done}
                onChange={() => onToggle(task)} aria-label={`Mark "${task.title}" ${done ? "not done" : "done"}`} />

            <div className="dropdown">
                <button tabIndex={0} className={`h-6 px-1.5 rounded-md text-xs font-semibold tabular ${PRIORITY_STYLE[task.priority]}`} aria-label={`Priority ${label}. Change priority`}>{label}</button>
                <ul tabIndex={0} className="dropdown-content menu menu-sm z-30 mt-1 w-44 rounded-xl border border-base-content/10 bg-base-100 p-1 shadow-xl">
                    {Object.entries(PRIORITIES).map(([k, v]) => (
                        <li key={k}><button className={task.priority === k ? "active" : ""} onClick={(e) => { e.currentTarget.blur(); onPriority(task, k); }}>
                            <b className={`w-4 ${PRIORITY_STYLE[k].split(" ")[1]}`}>{k}</b> {v}
                        </button></li>
                    ))}
                </ul>
            </div>

            <button className="flex-1 min-w-0 text-left rounded py-0.5" onClick={() => onOpen(task)} aria-label={`Edit "${task.title}"`}>
                <span className={`block line-clamp-2 sm:truncate ${done || task.priority === "E" ? "line-through text-base-content/45" : ""}`}>{task.title}</span>
                <Pips done={task.pomodorosDone} planned={task.estimate} className="flex sm:hidden mt-1" />
                {(goal || task.notes) && (
                    <span className="block truncate text-xs text-base-content/50">
                        {goal && <span className="text-primary/80">↳ {goal.title}</span>}{goal && task.notes && " · "}{task.notes}
                    </span>
                )}
            </button>

            <Pips done={task.pomodorosDone} planned={task.estimate} className="hidden sm:flex" />

            {!done && task.priority !== "D" && task.priority !== "E" && (
                <button className="btn btn-primary btn-sm btn-circle" onClick={() => onStart(task)} aria-label={`Start a pomodoro on "${task.title}"`} title="Start a pomodoro">
                    <Play className="size-3.5 fill-current" />
                </button>
            )}
            <button className="btn btn-ghost btn-sm btn-circle text-base-content/40 hover:text-error sm:opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100"
                onClick={() => onDelete(task)} aria-label={`Delete "${task.title}"`}>
                <Trash2 className="size-4" />
            </button>
        </div>
    );
};

export default TaskRow;
