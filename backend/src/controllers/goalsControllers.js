import Goal from "../models/Goal.js";
import Task from "../models/Task.js";
import { handle, pick } from "../utils/http.js";

const FIELDS = ["title", "why", "period", "periodKey", "parent", "status"];

// GET /api/goals?period=week&periodKey=2027-W02  (both optional)
// Each goal comes back with task progress: { total, done }.
export const listGoals = handle("listGoals", async (req, res) => {
    const filter = {};
    if (req.query.period) filter.period = String(req.query.period);
    if (req.query.periodKey) filter.periodKey = String(req.query.periodKey);
    const goals = await Goal.find(filter).sort({ createdAt: 1 }).lean();

    const progress = await Task.aggregate([
        { $match: { goal: { $in: goals.map((g) => g._id) } } },
        { $group: { _id: "$goal", total: { $sum: 1 }, done: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } } } },
    ]);
    const byGoal = new Map(progress.map((p) => [String(p._id), p]));
    res.json(goals.map((g) => ({
        ...g,
        total: byGoal.get(String(g._id))?.total ?? 0,
        done: byGoal.get(String(g._id))?.done ?? 0,
    })));
});

export const createGoal = handle("createGoal", async (req, res) => {
    const goal = await Goal.create(pick(req.body, FIELDS));
    res.status(201).json(goal);
});

export const updateGoal = handle("updateGoal", async (req, res) => {
    const goal = await Goal.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true });
    if (!goal) return res.status(404).json({ message: "Goal not found" });
    res.json(goal);
});

// Deleting a goal detaches its tasks and children rather than deleting them.
export const deleteGoal = handle("deleteGoal", async (req, res) => {
    const goal = await Goal.findByIdAndDelete(req.params.id);
    if (!goal) return res.status(404).json({ message: "Goal not found" });
    await Promise.all([
        Task.updateMany({ goal: goal._id }, { goal: null }),
        Goal.updateMany({ parent: goal._id }, { parent: null }),
    ]);
    res.json({ message: "Goal deleted" });
});
