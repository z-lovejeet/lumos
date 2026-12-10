'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, ArrowLeft, FloppyDisk, Trash } from '@phosphor-icons/react';
import { toast } from 'sonner';

interface Note {
  id: string;
  title: string;
  content: string;
  type: string;
  subjectId: string;
}

export default function SubjectNotesPage() {
  const { subjectId } = useParams();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadNotes() {
      try {
        const res = await fetch(`/api/notes?subjectId=${subjectId}`);
        if (res.ok && !cancelled) {
          const data = await res.json();
          setNotes(data);
          if (data.length > 0) setActiveNote(data[0]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadNotes();
    return () => {
      cancelled = true;
    };
  }, [subjectId]);

  const createNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Untitled Note',
          content: '',
          subjectId,
          type: 'note'
        })
      });
      if (res.ok) {
        const newNote = await res.json();
        setNotes([newNote, ...notes]);
        setActiveNote(newNote);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const saveNote = async () => {
    if (!activeNote) return;
    try {
      const res = await fetch(`/api/notes/${activeNote.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeNote.title,
          content: activeNote.content
        })
      });
      if (!res.ok) throw new Error('Failed to save note');
      // Update local state
      setNotes(notes.map(n => n.id === activeNote.id ? activeNote : n));
      toast.success('Note saved');
    } catch (error) {
      console.error(error);
      toast.error('Could not save note');
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await fetch(`/api/notes/${id}`, { method: 'DELETE' });
      const newNotes = notes.filter(n => n.id !== id);
      setNotes(newNotes);
      if (activeNote?.id === id) {
        setActiveNote(newNotes.length > 0 ? newNotes[0] : null);
      }
      toast.success('Note deleted');
    } catch (error) {
      console.error(error);
      toast.error('Could not delete note');
    }
  };

  return (
    <div className="flex-1 space-y-5 min-h-[600px] lg:h-[calc(100vh-11rem)] flex flex-col">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => router.push('/notes')} aria-label="Back to Notes">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <PageHeader title="Subject Notes" description="Manage notes for this subject" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 flex-1 min-h-0">
        {/* Sidebar */}
        <Card className="clay-surface col-span-1 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border/50 flex justify-between items-center">
            <h3 className="font-semibold text-sm">Notes List</h3>
            <Button size="icon" variant="ghost" onClick={createNote} aria-label="Create note">
              <Plus className="h-4 w-4" weight="bold" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {loading ? (
              <p className="p-4 text-sm text-muted-foreground">Loading...</p>
            ) : notes.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">No notes found.</p>
            ) : (
              notes.map(n => (
                <div
                  key={n.id}
                  onClick={() => setActiveNote(n)}
                  className={`p-3 rounded-2xl cursor-pointer transition-colors ${
                    activeNote?.id === n.id ? 'clay-well border border-primary/25' : 'hover:bg-muted/60'
                  }`}
                >
                  <p className="font-semibold text-sm truncate">{n.title || 'Untitled'}</p>
                  <p className="text-xs text-muted-foreground truncate">{n.content || 'Empty...'}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Editor */}
        <Card className="clay-surface col-span-1 md:col-span-3 flex flex-col overflow-hidden">
          {activeNote ? (
            <>
              <div className="p-4 border-b border-border/50 flex justify-between items-center gap-3 bg-muted/20">
                <Input
                  value={activeNote.title}
                  onChange={e => setActiveNote({ ...activeNote, title: e.target.value })}
                  className="font-semibold text-base border-none shadow-none focus-visible:ring-0 bg-transparent px-1 w-full max-w-md"
                  placeholder="Note Title"
                />
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={saveNote} className="gap-1.5">
                    <FloppyDisk className="h-4 w-4" /> Save
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => deleteNote(activeNote.id)} aria-label="Delete note">
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex-1 p-0">
                <textarea
                  value={activeNote.content}
                  onChange={e => setActiveNote({ ...activeNote, content: e.target.value })}
                  className="w-full h-full min-h-[320px] p-5 border-0 rounded-none focus-visible:ring-0 resize-none font-mono text-sm bg-transparent outline-none"
                  placeholder="Start typing your notes here..."
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground p-8">
              Select or create a note to start editing.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
