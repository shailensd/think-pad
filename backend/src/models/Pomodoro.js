import mongoose from "mongoose";

const pomodoroSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null, index: true },
        kind: { type: String, enum: ["focus", "short", "long"], default: "focus" },
        plannedSeconds: { type: Number, required: true, min: 1 },
        actualSeconds: { type: Number, required: true, min: 0 },
        completed: { type: Boolean, default: true }, // false = stopped early
        date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
        startedAt: { type: Date, required: true },
    },
    { timestamps: true }
);

export default mongoose.model("Pomodoro", pomodoroSchema);
