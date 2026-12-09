import Pomodoro from "../models/Pomodoro.js";
import Task from "../models/Task.js";
import { handle, pick, isDay } from "../utils/http.js";

const FIELDS = ["task", "kind", "plannedSeconds", "actualSeconds", "completed", "date", "startedAt"];

// Log a finished (or abandoned) timer. A completed focus session bumps the task's pomodoro count.
export const createPomodoro = handle("createPomodoro", async (req, res) => {
    const session = await Pomodoro.create(pick(req.body, FIELDS));
    if (session.task && session.kind === "focus" && session.completed) {
        await Task.findByIdAndUpdate(session.task, { $inc: { pomodorosDone: 1 } });
    }
    res.status(201).json(session);
});

// GET /api/pomodoros?from=&to=
export const listPomodoros = handle("listPomodoros", async (req, res) => {
    const { from, to } = req.query;
    if (!isDay(from) || !isDay(to)) return res.status(400).json({ message: "from and to are required" });
    const sessions = await Pomodoro.find({ date: { $gte: from, $lte: to } }).sort({ startedAt: 1 });
    res.json(sessions);
});
