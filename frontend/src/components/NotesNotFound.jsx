import { NotebookIcon } from "lucide-react";
import { Link } from "react-router";

const NotesNotFound = () => (
    <div className="surface flex flex-col items-center py-14 px-6 space-y-4 text-center">
        <div className="bg-primary/10 rounded-full p-5"><NotebookIcon className="size-8 text-primary" /></div>
        <h3 className="text-xl font-bold">No notes yet</h3>
        <p className="text-base-content/60 max-w-sm text-sm">Jot down ideas, meeting notes or anything that doesn't belong on your daily list.</p>
        <Link to="/create" className="btn btn-primary btn-sm">Write your first note</Link>
    </div>
);
export default NotesNotFound;
