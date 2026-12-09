import Task from "../models/Task.js";
import { handle, pick, isDay } from "../utils/http.js";

const FIELDS = ["title", "notes", "date", "priority", "order", "estimate", "status", "goal", "pomodorosDone"];

// GET /api/tasks?date=YYYY-MM-DD | ?from=&to= | ?goal=<id>
export const listTasks = handle("listTasks", async (req, res) => {
    const { date, from, to, goal } = req.query;
    const filter = {};
    if (date) {
        if (!isDay(date)) return res.status(400).json({ message: "Invalid date" });
        filter.date = date;
    } else if (from && to) {
        if (!isDay(from) || !isDay(to)) return res.status(400).json({ message: "Invalid range" });
        filter.date = { $gte: from, $lte: to };
    }
    if (goal) filter.goal = goal;
    const tasks = await Task.find(filter).sort({ date: 1, priority: 1, order: 1, createdAt: 1 });
    res.json(tasks);
});

export const createTask = handle("createTask", async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (data.order === undefined) {
        // append after the last task of the same priority that day
        const last = await Task.findOne({ date: data.date, priority: data.priority || "B" }).sort({ order: -1 });
        data.order = (last?.order ?? 0) + 1;
    }
    const task = await Task.create(data);
    res.status(201).json(task);
});

export const updateTask = handle("updateTask", async (req, res) => {
    const data = pick(req.body, FIELDS);
    if (data.status) data.completedAt = data.status === "done" ? new Date() : null;
    const task = await Task.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
});

export const deleteTask = handle("deleteTask", async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
});

// POST /api/tasks/carry-over { from, to }: move unfinished A/B/C tasks to another day.
export const carryOver = handle("carryOver", async (req, res) => {
    const { from, to } = req.body;
    if (!isDay(from) || !isDay(to)) return res.status(400).json({ message: "Invalid date" });
    const result = await Task.updateMany(
        { date: from, status: "todo", priority: { $in: ["A", "B", "C"] } },
        { date: to }
    );
    res.json({ moved: result.modifiedCount });
});
