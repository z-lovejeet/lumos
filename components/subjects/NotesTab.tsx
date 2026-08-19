'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { BookOpen, Plus, Trash, FileText, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

interface NotesTabProps {
  subjectId: string
}

export function NotesTab({ subjectId }: NotesTabProps) {
  const [notes, setNotes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState('formula')

  useEffect(() => {
    async function fetchNotes() {
      try {
        const res = await fetch(`/api/notes?subjectId=${subjectId}`)
        if (res.ok) {
          const data = await res.json()
          setNotes(data)
        }
      } catch (err) {
        console.error('Failed to load notes', err)
      } finally {
        setIsLoading(false)
      }
    }
    if (subjectId) {
      fetchNotes()
    }
  }, [subjectId])

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsCreating(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          title,
          content,
          type,
          tags: [type]
        })
      })

      if (!res.ok) throw new Error('Failed to create note')
      const newNote = await res.json()
      setNotes(prev => [newNote, ...prev])
      setTitle('')
      setContent('')
      toast.success('Note added successfully')
    } catch (err: any) {
      toast.error(err.message || 'Error creating note')
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    try {
      const res = await fetch(`/api/notes/${noteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete note')
      setNotes(prev => prev.filter(n => n.id !== noteId))
      toast.success('Note deleted')
    } catch (err: any) {
      toast.error(err.message || 'Error deleting note')
    }
  }

  return (
    <div className="space-y-6">
      {/* Note Creation Form */}
      <Card className="border shadow-xs bg-muted/20">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Add Course Note or Formula
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-1">
          <form onSubmit={handleCreateNote} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  placeholder="Note / Formula Title (e.g. Master Theorem formula)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xs h-8"
                  required
                />
              </div>
              <div>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full text-xs h-8 rounded-md border border-input bg-background px-3 py-1 text-foreground"
                >
                  <option value="formula">Formula Sheet</option>
                  <option value="important-topic">Core Concept</option>
                  <option value="revision-checklist">Exam Checklist</option>
                  <option value="note">General Note</option>
                </select>
              </div>
            </div>

            <Textarea
              placeholder="Content, LaTeX equation, or revision points..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="text-xs min-h-[70px]"
            />

            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isCreating || !title.trim()} className="text-xs h-8 font-semibold">
                {isCreating ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Plus className="h-3.5 w-3.5 mr-1" />}
                Save Note
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Notes List */}
      {isLoading ? (
        <div className="p-8 text-center text-xs text-muted-foreground">Loading course notes...</div>
      ) : notes.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/10 p-8 text-center space-y-2">
          <FileText className="h-8 w-8 text-muted-foreground mx-auto" />
          <CardTitle className="text-sm">No Notes Added Yet</CardTitle>
          <CardDescription className="text-xs">Add equations, quick formulas, or revision summaries for this subject.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notes.map((note) => (
            <Card key={note.id} className="border shadow-xs flex flex-col justify-between">
              <CardHeader className="p-3.5 pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-foreground">{note.title}</span>
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                        {note.type}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteNote(note.id)}
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash className="h-3 w-3" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-3.5 pt-0 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {note.content || 'No content.'}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
