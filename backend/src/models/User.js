import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
        passwordHash: { type: String, required: true },
        passwordChangedAt: { type: Date, default: null }, // logins issued before this stop working
        verified: { type: Boolean, default: false },
        // only a hash of the emailed token is stored, so a database leak can't be used to verify accounts
        verifyTokenHash: { type: String, default: null },
        verifyExpires: { type: Date, default: null },
        verifySentAt: { type: Date, default: null },
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);
