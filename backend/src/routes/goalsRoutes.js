import express from "express";
import { listGoals, createGoal, updateGoal, deleteGoal } from "../controllers/goalsControllers.js";
import { validateId } from "../utils/http.js";

const router = express.Router();
router.get("/", listGoals);
router.post("/", createGoal);
router.put("/:id", validateId, updateGoal);
router.delete("/:id", validateId, deleteGoal);
export default router;
