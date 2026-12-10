import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        title: { type: String, required: true, trim: true, maxlength: 300 },
        notes: { type: String, default: "", trim: true, maxlength: 2000 },
        date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true }, // local day, YYYY-MM-DD
        // ABCDE method: A must do, B should do, C nice to do, D delegate, E eliminate
        priority: { type: String, enum: ["A", "B", "C", "D", "E"], default: "B" },
        order: { type: Number, default: 1 }, // A-1, A-2, ... within a priority; A-1 is the frog
        estimate: { type: Number, default: 0, min: 0, max: 50 }, // planned pomodoros
        pomodorosDone: { type: Number, default: 0, min: 0 },
        status: { type: String, enum: ["todo", "done"], default: "todo" },
        completedAt: { type: Date, default: null },
        goal: { type: mongoose.Schema.Types.ObjectId, ref: "Goal", default: null, index: true },
    },
    { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
