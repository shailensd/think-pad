import express from "express";
import { listTasks, createTask, updateTask, deleteTask, carryOver } from "../controllers/tasksControllers.js";
import { validateId } from "../utils/http.js";

const router = express.Router();
router.get("/", listTasks);
router.post("/", createTask);
router.post("/carry-over", carryOver);
router.put("/:id", validateId, updateTask);
router.delete("/:id", validateId, deleteTask);
export default router;
