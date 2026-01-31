import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Save, FileCheck } from "lucide-react";

export function NotesPanel({ moduleId }: { moduleId: string }) {
    const [note, setNote] = useState("");
    const [status, setStatus] = useState("saved"); // saved, saving, unsaved

    useEffect(() => {
        // Load note for this module
        const saved = localStorage.getItem(`note_${moduleId}`);
        if (saved) setNote(saved);
        else setNote("");
    }, [moduleId]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNote(e.target.value);
        setStatus("unsaved");
    };

    const handleSave = () => {
        setStatus("saving");
        localStorage.setItem(`note_${moduleId}`, note);
        setTimeout(() => setStatus("saved"), 500);
    };

    // Auto-save every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (status === 'unsaved') {
                handleSave();
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [status, note]);

    return (
        <div className="flex flex-col h-full bg-yellow-50/50 relative">
            <div className="flex-1 overflow-y-auto pb-16">
                <div className="p-3 border-b border-yellow-100 flex justify-between items-center bg-yellow-50">
                    <span className="text-xs font-bold text-yellow-800 uppercase tracking-wider">My Notes</span>
                    <div className="text-xs text-yellow-600 flex items-center gap-1">
                        {status === 'saved' ? <FileCheck className="h-3 w-3" /> : null}
                        {status === 'saved' ? 'Saved locally' : status === 'saving' ? 'Saving...' : 'Unsaved'}
                    </div>
                </div>
                <textarea
                    className="w-full bg-transparent p-4 resize-none outline-none text-sm text-gray-700 leading-relaxed font-mono placeholder:text-yellow-700/30 min-h-[500px]"
                    placeholder="Type your notes here... (They auto-save!)"
                    value={note}
                    onChange={handleChange}
                />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-yellow-100 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.03)] z-10">
                <Button size="sm" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black border border-yellow-600 shadow-sm" onClick={handleSave}>
                    <Save className="h-4 w-4 mr-2" /> Save Note
                </Button>
            </div>
        </div>
    );
}
