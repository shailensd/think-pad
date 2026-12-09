import { Trash2Icon } from "lucide-react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { formatDate } from "../lib/utils";
import api from "../lib/axios";

const NoteCard = ({ note, setNotes }) => {
    const handleDelete = async (e, id) => {
        e.preventDefault();
        if (!window.confirm("Delete this note?")) return;
        try {
            await api.delete(`/notes/${id}`);
            toast.success("Note deleted");
            setNotes((prev) => prev.filter((n) => n._id !== id));
        } catch {
            toast.error("Couldn't delete the note");
        }
    };

    return (
        <Link to={`/note/${note._id}`} className="surface group block p-4 hover:!border-primary/60 transition-colors">
            <h3 className="font-semibold truncate">{note.title}</h3>
            <p className="text-sm text-base-content/70 line-clamp-3 mt-1 whitespace-pre-line">{note.content}</p>
            <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-base-content/50">{formatDate(new Date(note.createdAt))}</span>
                <button className="btn btn-ghost btn-xs btn-square text-base-content/40 hover:text-error sm:opacity-0 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100"
                    onClick={(e) => handleDelete(e, note._id)} aria-label={`Delete note "${note.title}"`}>
                    <Trash2Icon className="size-4" />
                </button>
            </div>
        </Link>
    );
};

export default NoteCard;
