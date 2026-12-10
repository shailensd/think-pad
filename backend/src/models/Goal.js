import mongoose from "mongoose";

// A goal lives at one planning level. Year goals are the "table setting";
// month goals point at a year goal, week goals at a month goal (via parent).
const goalSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        title: { type: String, required: true, trim: true, maxlength: 200 },
        why: { type: String, default: "", trim: true, maxlength: 2000 }, // benefits / reasons (Tracy's goal step 2)
        period: { type: String, enum: ["year", "month", "week"], required: true },
        // "2027", "2027-03", "2027-W09"
        periodKey: { type: String, required: true, index: true },
        parent: { type: mongoose.Schema.Types.ObjectId, ref: "Goal", default: null },
        status: { type: String, enum: ["active", "done", "dropped"], default: "active" },
    },
    { timestamps: true }
);

export default mongoose.model("Goal", goalSchema);
