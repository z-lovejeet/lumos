import { createClient } from '@/lib/supabase/server';
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { BookOpen, Clock, Tag } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

export default async function NotesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get active semester
  const semester = await prisma.semester.findFirst({
    where: { userId: user.id, status: 'active' },
    include: {
      subjects: {
        include: {
          notes: {
            orderBy: { updatedAt: 'desc' }
          }
        }
      }
    }
  });

  if (!semester) {
    return (
      <div className="flex-1 space-y-6">
        <PageHeader title="Study Notes" description="Organize your academic notes" />
        <Card className="clay-surface">
          <CardContent className="flex items-center justify-center h-64 text-sm text-muted-foreground">
            No active semester found. Create a semester to start writing notes.
          </CardContent>
        </Card>
      </div>
    );
  }

  // Flatten notes for global view
  const allNotes = semester.subjects.flatMap(s => s.notes.map(n => ({ ...n, subjectName: s.name })))
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  return (
    <div className="flex-1 space-y-6">
      <PageHeader title="Study Notes" description="Manage notes, formulas, and revision checklists across all subjects" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {semester.subjects.map(sub => (
          <Card key={sub.id} className="clay-surface-interactive flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="truncate text-base">{sub.name}</CardTitle>
              <CardDescription className="tabular-nums">{sub.notes.length} notes</CardDescription>
            </CardHeader>
            <CardFooter className="pt-2">
              <Link href={`/notes/${sub.id}`} className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                View Notes
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold tracking-tight">Recent Notes</h3>
        {allNotes.length === 0 ? (
          <Card className="clay-surface">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="clay-well h-14 w-14 rounded-2xl flex items-center justify-center text-muted-foreground mb-4">
                <BookOpen className="h-7 w-7" weight="duotone" />
              </div>
              <p className="text-lg font-semibold">No notes yet</p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1">
                You haven&apos;t written any notes. Select a subject above to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allNotes.slice(0, 6).map(note => (
              <Card key={note.id} className="clay-surface flex flex-col">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base line-clamp-1">{note.title}</CardTitle>
                  <CardDescription className="text-xs flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" /> {note.subjectName} · {note.type}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {note.content || "Empty note..."}
                  </p>
                </CardContent>
                <CardFooter className="pt-0 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> Updated {note.updatedAt.toLocaleDateString()}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
