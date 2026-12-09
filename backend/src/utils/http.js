import mongoose from "mongoose";

// Reject malformed ids with 400 instead of letting Mongoose throw a CastError (500).
export function validateId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid id" });
    }
    next();
}

// Wrap async handlers so errors become a clean 500 and are logged once.
export const handle = (name, fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        console.error(`Error in ${name}:`, error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

// Pick only allowed keys so clients can't write _id, __v, timestamps, etc.
export const pick = (obj = {}, keys) =>
    Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
