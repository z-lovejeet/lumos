'use client'

import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { 
  CalendarDays, 
  MoreVertical, 
  Pencil, 
  Trash, 
  CheckCircle, 
  BookOpen, 
  Library
} from 'lucide-react'
import { SemesterDialog } from './SemesterDialog'
import { SemesterHeroBarometer } from './SemesterHeroBarometer'
import { deleteSemester, setActiveSemester } from '@/app/(app)/semesters/actions'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { toast } from 'sonner'

interface SemesterWithData {
  id: string
  number: number
  name: string
  status: string
  startDate?: string | Date | null
  endDate?: string | Date | null
  totalCredits?: number
  subjects?: any[]
  sgpa?: number
}

interface SemesterClientProps {
  initialSemesters: SemesterWithData[]
  cumulativeCgpa?: number
  totalDegreeCredits?: number
}

export function SemesterClient({ 
  initialSemesters,
  cumulativeCgpa = 0,
  totalDegreeCredits = 0
}: SemesterClientProps) {
  const [semesters, setSemesters] = useState<SemesterWithData[]>(initialSemesters)
  const [prevInitialSemesters, setPrevInitialSemesters] = useState<SemesterWithData[]>(initialSemesters)
  if (prevInitialSemesters !== initialSemesters) {
    setPrevInitialSemesters(initialSemesters)
    setSemesters(initialSemesters)
  }
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [isSettingActive, setIsSettingActive] = useState<string | null>(null)
  const [editingSemester, setEditingSemester] = useState<SemesterWithData | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const activeSemester = useMemo(() => {
    return semesters.find(s => s.status === 'active') || semesters[0]
  }, [semesters])

  const activeSemesterCredits = useMemo(() => {
    if (!activeSemester?.subjects) return 0
    return activeSemester.subjects.reduce((sum: number, s: any) => sum + (s.credits || 0), 0)
  }, [activeSemester])

  const completedCount = useMemo(() => {
    return semesters.filter(s => s.status === 'completed').length
  }, [semesters])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this semester? All related subjects and marks will also be permanently deleted.")) {
      return
    }
    
    setIsDeleting(id)
    try {
      const res = await deleteSemester(id)
      if (res?.success) {
        setSemesters(prev => prev.filter(s => s.id !== id))
        toast.success("Semester deleted successfully")
      } else {
        toast.error(res?.error || "Failed to delete semester")
      }
    } finally {
      setIsDeleting(null)
    }
  }

  const handleSetActive = async (id: string) => {
    setIsSettingActive(id)
    try {
      const res = await setActiveSemester(id)
      if (res?.success) {
        setSemesters(prev => prev.map(s => ({
          ...s,
          status: s.id === id ? 'active' : 'completed'
        })))
        toast.success("Active semester updated")
      } else {
        toast.error(res?.error || "Failed to set active semester")
      }
    } finally {
      setIsSettingActive(null)
    }
  }

  const filteredSemesters = useMemo(() => {
    return semesters.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [semesters, searchQuery])

  return (
    <div className="space-y-6">
      {/* 1. Hero Intelligence Barometer */}
      <SemesterHeroBarometer
        totalSemesters={semesters.length}
        activeSemesterName={activeSemester?.name || ''}
        activeSemesterSgpa={activeSemester?.sgpa || 0}
        activeSemesterCredits={activeSemesterCredits}
        activeSemesterSubjectCount={activeSemester?.subjects?.length || 0}
        completedSemestersCount={completedCount}
        cumulativeCgpa={cumulativeCgpa}
        totalDegreeCredits={totalDegreeCredits}
      />

      {/* 2. Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-3.5 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex items-center gap-2">
          <Library className="h-4 w-4 text-primary" />
          <span className="font-bold text-sm text-foreground">
            Curriculum Semesters ({semesters.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search semesters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 text-xs w-full sm:w-48"
          />
          <SemesterDialog />
        </div>
      </div>

      {editingSemester && (
        <SemesterDialog 
          semester={editingSemester} 
          open={true} 
          onOpenChange={(open) => {
            if (!open) setEditingSemester(null)
          }} 
          onSuccess={() => setEditingSemester(null)}
        />
      )}

      {/* 3. Semester Cards Grid */}
      {semesters.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
          <CalendarDays className="h-10 w-10 text-muted-foreground mx-auto" />
          <CardTitle>No Semesters Added</CardTitle>
          <CardDescription>Start by creating your first curriculum semester to organize courses and grades.</CardDescription>
          <div className="pt-2">
            <SemesterDialog />
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSemesters.map((semester) => {
            const isActive = semester.status === 'active'
            const credits = semester.subjects?.reduce((sum: number, sub: any) => sum + (sub.credits || 0), 0) || 0
            const subjectCount = semester.subjects?.length || 0

            return (
              <Card 
                key={semester.id} 
                className={`relative overflow-hidden border transition-all duration-200 shadow-sm flex flex-col justify-between ${
                  isActive 
                    ? "bg-gradient-to-br from-primary/10 via-card to-background border-primary/40 shadow-md" 
                    : "bg-card/80 hover:bg-card hover:border-border"
                }`}
              >
                <div>
                  <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0 gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-bold">
                          Term {semester.number}
                        </Badge>
                        {isActive && (
                          <Badge className="text-[10px] px-2 py-0 bg-primary text-primary-foreground font-extrabold shadow-xs">
                            Active
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg font-bold tracking-tight mt-1 truncate">
                        {semester.name}
                      </CardTitle>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 p-0 shrink-0 inline-flex items-center justify-center rounded-lg hover:bg-muted outline-none">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[160px]">
                        {!isActive && (
                          <DropdownMenuItem 
                            onClick={() => handleSetActive(semester.id)}
                            disabled={isSettingActive === semester.id}
                          >
                            <CheckCircle className="mr-2 h-4 w-4 text-primary" />
                            <span>{isSettingActive === semester.id ? 'Setting...' : 'Set Active'}</span>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => setEditingSemester(semester)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(semester.id)}
                          disabled={isDeleting === semester.id}
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          <span>{isDeleting === semester.id ? 'Deleting...' : 'Delete'}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>

                  <CardContent className="p-4 pt-1 space-y-3">
                    {/* Metrics row */}
                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-muted/40 text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground block font-medium">Workload</span>
                        <span className="font-bold text-foreground">{credits} Credits ({subjectCount} Subs)</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block font-medium">Term SGPA</span>
                        <span className="font-bold text-primary">
                          {semester.sgpa && semester.sgpa > 0 ? `${semester.sgpa.toFixed(2)} pts` : 'In Progress'}
                        </span>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 opacity-70 shrink-0" />
                      <span>
                        {semester.startDate ? format(new Date(semester.startDate), "MMM yyyy") : 'TBD'}
                        {' — '}
                        {semester.endDate ? format(new Date(semester.endDate), "MMM yyyy") : 'TBD'}
                      </span>
                    </div>
                  </CardContent>
                </div>

                {/* Footer Action */}
                <CardFooter className="p-3 pt-0 border-t border-border/40 flex items-center justify-between gap-2 mt-auto">
                  <Link href={`/subjects`} className="w-full">
                    <Button size="sm" variant="outline" className="w-full text-xs h-8 font-medium">
                      <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                      View Enrolled Courses
                    </Button>
                  </Link>

                  {!isActive && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => handleSetActive(semester.id)}
                      disabled={isSettingActive === semester.id}
                      className="text-xs h-8 text-muted-foreground hover:text-foreground shrink-0 px-2.5"
                    >
                      Set Active
                    </Button>
                  )}
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
