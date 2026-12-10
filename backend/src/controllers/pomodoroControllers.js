import Pomodoro from "../models/Pomodoro.js";
import Task from "../models/Task.js";
import { handle, pick, isDay, ownsRef } from "../utils/http.js";

const FIELDS = ["task", "kind", "plannedSeconds", "actualSeconds", "completed", "date", "startedAt"];

// Log a finished (or abandoned) timer. A completed focus session bumps the task's pomodoro count.
export const createPomodoro = handle("createPomodoro", async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (!(await ownsRef(Task, data.task, req.userId))) return res.status(400).json({ message: "Invalid task" });
    const session = await Pomodoro.create({ ...data, user: req.userId });
    if (session.task && session.kind === "focus" && session.completed) {
        await Task.findOneAndUpdate({ _id: session.task, user: req.userId }, { $inc: { pomodorosDone: 1 } });
    }
    res.status(201).json(session);
});

// GET /api/pomodoros?from=&to=
export const listPomodoros = handle("listPomodoros", async (req, res) => {
    const { from, to } = req.query;
    if (!isDay(from) || !isDay(to)) return res.status(400).json({ message: "from and to are required" });
    const sessions = await Pomodoro.find({ user: req.userId, date: { $gte: from, $lte: to } }).sort({ startedAt: 1 });
    res.json(sessions);
});
