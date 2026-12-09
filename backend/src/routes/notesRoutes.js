import express from 'express';
import { validateId } from '../utils/http.js';
import { getAllNotes, getNoteById, createNote, updateNote, deleteNote } from '../controllers/notesControllers.js';

const router = express.Router(); // mini express app instance that defines routes

router.get('/', getAllNotes);
router.get('/:id', validateId, getNoteById);
router.post('/', createNote);
router.put('/:id', validateId, updateNote);
router.delete('/:id', validateId, deleteNote);

export default router;
