import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

import RateLimitedUI from "../components/RateLimitedUI";
import NoteCard from "../components/NoteCard";
import NotesNotFound from "../components/NotesNotFound";
import { Skeleton } from "../components/Skeleton";
import api from "../lib/axios";

const HomePage = () => {
    const [isRateLimited, setIsRateLimited] = useState(false);
    const [notes, setNotes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchNotes = async () => {
            try {
                const res = await api.get("/notes");
                setNotes(res.data);
                setIsRateLimited(false);
            } catch (error) {
                if (error.response?.status === 429) setIsRateLimited(true);
                else toast.error("Couldn't load your notes");
            } finally {
                setIsLoading(false);
            }
        };
        fetchNotes();
    }, []);

    return (
        <div>
            <div className="flex items-end justify-between gap-3 mb-5">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Notes</h2>
                    <p className="text-sm text-base-content/60 mt-0.5">Free-form thoughts, references and ideas.</p>
                </div>
                <Link to="/create" className="btn btn-primary btn-sm gap-1"><Plus className="size-4" />New note</Link>
            </div>

            {isRateLimited && <RateLimitedUI />}

            {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}
                </div>
            )}

            {!isLoading && notes.length === 0 && !isRateLimited && <NotesNotFound />}

            {notes.length > 0 && !isRateLimited && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {notes.map((note) => <NoteCard key={note._id} note={note} setNotes={setNotes} />)}
                </div>
            )}
        </div>
    );
};

export default HomePage;
