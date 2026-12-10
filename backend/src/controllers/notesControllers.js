import Note from "../models/Note.js";

export async function getAllNotes(req, res) { // Route = GET / - this is server rule
    // req is never read here, so we can use _ to indicate that
    try {
        const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 }); // Fetch all notes from the database, sorted by creation date in descending order
        res.status(200).json(notes); // Send the notes as JSON response
    }
    catch (error) {
        console.error("Error in getAllNotes controller:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export async function getNoteById(req, res) {
    try {
        const note = await Note.findOne({ _id: req.params.id, user: req.userId });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.status(200).json(note);
    } catch (error) {
        console.error("Error in getNoteById controller:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}
export async function createNote(req, res) {
    try {
        const { title, content } = req.body;
        const note = new Note({ title, content, user: req.userId });
        const savedNote = await note.save();
        res.status(201).json(savedNote);
    } catch (error) {
        console.error("Error in createNote controller:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }

}

export async function updateNote(req, res) {
    try {
        const { title, content } = req.body;
        const updatedNote = await Note.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { title, content },
            { new: true, runValidators: true }
        );
        if (!updatedNote) return res.status(404).json({ message: 'Note not found' });
        res.status(200).json(updatedNote);
    } catch (error) {
        console.error("Error in updateNote controller:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export async function deleteNote(req, res) {
    try {
        const deletedNote = await Note.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deletedNote) return res.status(404).json({ message: 'Note not found' });
        res.status(200).json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error("Error in deleteNote controller:", error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}