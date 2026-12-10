import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Note from "../models/Note.js";
import Goal from "../models/Goal.js";
import Task from "../models/Task.js";
import Pomodoro from "../models/Pomodoro.js";
import { handle } from "../utils/http.js";
import { setSession, clearSession } from "../middleware/auth.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// compared against when the email is unknown, so response time doesn't reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

export const register = handle("register", async (req, res) => {
    const name = String(req.body.name ?? "").trim();
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");
    if (!name || name.length > 80) return res.status(400).json({ message: "Please enter your name" });
    if (!EMAIL.test(email) || email.length > 254) return res.status(400).json({ message: "Please enter a valid email" });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ message: "Password must be 8 to 72 characters" });

    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists" });
    const isFirst = !(await User.exists({}));
    let user;
    try {
        user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    } catch (e) {
        if (e.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
        throw e;
    }
    if (isFirst) {
        // Data created before accounts existed belongs to the first person to sign up.
        const orphan = { user: { $exists: false } };
        await Promise.all([Note, Goal, Task, Pomodoro].map((M) => M.collection.updateMany(orphan, { $set: { user: user._id } })));
    }
    setSession(res, user._id);
    res.status(201).json(publicUser(user));
});

export const login = handle("login", async (req, res) => {
    const email = String(req.body.email ?? "").trim().toLowerCase();
    const password = String(req.body.password ?? "");
    const user = await User.findOne({ email });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ message: "Wrong email or password" });
    setSession(res, user._id);
    res.json(publicUser(user));
});

export const logout = (_req, res) => {
    clearSession(res);
    res.json({ message: "Logged out" });
};

export const me = handle("me", async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) {
        clearSession(res);
        return res.status(401).json({ message: "Please log in" });
    }
    res.json(publicUser(user));
});
