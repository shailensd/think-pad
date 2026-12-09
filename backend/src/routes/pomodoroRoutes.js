import express from "express";
import { createPomodoro, listPomodoros } from "../controllers/pomodoroControllers.js";

const router = express.Router();
router.get("/", listPomodoros);
router.post("/", createPomodoro);
export default router;
