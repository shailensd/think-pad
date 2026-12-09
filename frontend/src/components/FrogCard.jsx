import { Play } from "lucide-react";
import Pips from "./Pips";

const FrogCard = ({ frog, onStart, onOpen }) => {
    if (!frog) {
        return (
            <div className="rounded-box border-2 border-dashed border-base-content/15 p-4 text-sm text-base-content/60">
                <b className="text-base-content">🐸 No frog yet.</b> Add your most important task as an <b>A</b>. It's the one with the biggest payoff, and the one you most want to put off.
            </div>
        );
    }
    const done = frog.status === "done";
    return (
        <div className={`rounded-box border p-4 sm:p-5 ${done ? "border-success/40 bg-success/10" : "border-primary/50 bg-primary/10"}`}>
            <div className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
                {done ? "Frog eaten 🎉 nice work" : "Your frog · do this first"}
            </div>
            <button className="mt-1 text-left text-xl sm:text-2xl font-semibold leading-snug hover:underline decoration-primary/50 underline-offset-4" onClick={() => onOpen(frog)}>
                <span aria-hidden>🐸</span> <span className={done ? "line-through opacity-60" : ""}>{frog.title}</span>
            </button>
            {!done && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button className="btn btn-primary btn-sm" onClick={() => onStart(frog)}><Play className="size-4 fill-current" />Eat it now</button>
                    <Pips done={frog.pomodorosDone} planned={frog.estimate} className="flex" />
                </div>
            )}
        </div>
    );
};

export default FrogCard;
