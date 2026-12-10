'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash, FileText, CircleNotch, Sparkle } from '@phosphor-icons/react'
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
      <Card className="clay-surface">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Sparkle className="h-4 w-4 text-primary" weight="duotone" />
            Add Course Note or Formula
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-1">
          <form onSubmit={handleCreateNote} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  placeholder="Note / Formula Title (e.g. Master Theorem formula)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xs h-9"
                  required
                />
              </div>
              <div>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="clay-well w-full text-xs h-9 rounded-full border border-input bg-background px-3.5 py-1 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="formula">Formula Sheet</option>
                  <option value="important-topic">Core Concept</option>
                  <option value="revision-checklist">Exam Checklist</option>
                  <option value="note">General Note</option>
                </select>
              </div>
            </div>

            <Textarea
              placeholder="Content, equations, or revision points..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="text-xs min-h-[84px]"
            />

            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isCreating || !title.trim()} className="text-xs h-9 px-4 font-semibold gap-1.5">
                {isCreating ? <CircleNotch className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" weight="bold" />}
                Save Note
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Notes List */}
      {isLoading ? (
        <div className="clay-well rounded-2xl p-8 text-center text-xs text-muted-foreground">Loading course notes...</div>
      ) : notes.length === 0 ? (
        <Card className="clay-surface p-8 text-center space-y-2.5">
          <div className="clay-well h-11 w-11 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
            <FileText className="h-5 w-5" weight="duotone" />
          </div>
          <CardTitle className="text-sm">No Notes Added Yet</CardTitle>
          <CardDescription className="text-xs">Add equations, quick formulas, or revision summaries for this subject.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {notes.map((note) => (
            <Card key={note.id} className="clay-surface flex flex-col justify-between">
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-foreground">{note.title}</span>
                      <Badge variant="outline" className="text-[10px] px-2 py-0 capitalize">
                        {note.type}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteNote(note.id)}
                    aria-label="Delete note"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive shrink-0"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {note.content || 'No content.'}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
