import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import cookieParser from "cookie-parser";

import notesRoutes from "./routes/notesRoutes.js";
import goalsRoutes from "./routes/goalsRoutes.js";
import tasksRoutes from "./routes/tasksRoutes.js";
import pomodoroRoutes from "./routes/pomodoroRoutes.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { requireAuth, requireVerified } from "./middleware/auth.js";
import { userRateLimiter, authRateLimiter } from "./middleware/rateLimiter.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1); // behind a host proxy, so req.ip is the real client
const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

// middleware
if (process.env.NODE_ENV !== "production") {
    app.use(
        cors({
            origin: "http://localhost:5173",
            credentials: true,
        })
    );
}
app.use(express.json({ limit: "100kb" })); // this middleware will parse JSON bodies: req.body
app.use(cookieParser());

// only API calls are limited, not the static frontend
app.use("/api/auth", authRateLimiter, authRoutes);
app.use("/api", requireAuth, requireVerified, userRateLimiter); // everything below needs a login and is limited per user

// our simple custom middleware
// app.use((req, res, next) => {
//   console.log(`Req method is ${req.method} & Req URL is ${req.url}`);
//   next();
// });

app.use("/api/notes", notesRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/pomodoros", pomodoroRoutes);

if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../frontend/dist")));

    app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
    });
}

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server started on PORT:", PORT);
    });
});