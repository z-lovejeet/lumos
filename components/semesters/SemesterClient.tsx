'use client'

import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import {
  BookOpen,
  Books,
  CalendarBlank,
  CheckCircle,
  DotsThreeVertical,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react'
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
      <div className="clay-surface rounded-2xl flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <span className="clay-well flex size-8 items-center justify-center rounded-xl text-primary">
            <Books weight="duotone" className="size-4" />
          </span>
          <span className="font-semibold text-sm text-foreground">
            Curriculum semesters (<span className="font-mono tabular-nums">{semesters.length}</span>)
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Input
            placeholder="Search semesters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 text-xs w-full sm:w-52"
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
        <Card className="p-12 text-center space-y-3 rounded-3xl">
          <span className="clay-well flex size-14 items-center justify-center rounded-2xl text-primary mx-auto">
            <CalendarBlank weight="duotone" className="size-7" />
          </span>
          <CardTitle>No semesters added</CardTitle>
          <CardDescription>Start by creating your first curriculum semester to organize courses and grades.</CardDescription>
          <div className="pt-2">
            <SemesterDialog />
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSemesters.map((semester) => {
            const isActive = semester.status === 'active'
            const credits = semester.subjects?.reduce((sum: number, sub: any) => sum + (sub.credits || 0), 0) || 0
            const subjectCount = semester.subjects?.length || 0

            return (
              <Card 
                key={semester.id} 
                className={`clay-surface-interactive flex flex-col justify-between ${
                  isActive ? "border-primary/40 ring-1 ring-primary/15" : ""
                }`}
              >
                <div>
                  <CardHeader className="p-5 pb-2 flex flex-row items-start justify-between space-y-0 gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[11px] font-mono tabular-nums">
                          Term {semester.number}
                        </Badge>
                        {isActive && (
                          <Badge className="text-[11px] bg-primary text-primary-foreground">
                            Active
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg font-bold tracking-tight mt-2 truncate">
                        {semester.name}
                      </CardTitle>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger className="size-8 p-0 shrink-0 inline-flex items-center justify-center rounded-xl hover:bg-muted outline-none">
                        <span className="sr-only">Open menu</span>
                        <DotsThreeVertical className="size-4 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[165px]">
                        {!isActive && (
                          <DropdownMenuItem 
                            onClick={() => handleSetActive(semester.id)}
                            disabled={isSettingActive === semester.id}
                          >
                            <CheckCircle className="size-4 text-primary" />
                            <span>{isSettingActive === semester.id ? 'Setting...' : 'Set active'}</span>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => setEditingSemester(semester)}>
                          <PencilSimple className="size-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          variant="destructive"
                          onClick={() => handleDelete(semester.id)}
                          disabled={isDeleting === semester.id}
                        >
                          <Trash className="size-4" />
                          <span>{isDeleting === semester.id ? 'Deleting...' : 'Delete'}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>

                  <CardContent className="p-5 pt-2 space-y-3">
                    <div className="clay-well grid grid-cols-2 gap-3 p-3 rounded-xl text-xs">
                      <div>
                        <span className="text-[11px] text-muted-foreground block font-medium">Workload</span>
                        <span className="font-semibold font-mono tabular-nums text-foreground">
                          {credits} cr ({subjectCount} subs)
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-muted-foreground block font-medium">Term SGPA</span>
                        <span className="font-semibold font-mono tabular-nums text-primary">
                          {semester.sgpa && semester.sgpa > 0 ? `${semester.sgpa.toFixed(2)} pts` : 'In progress'}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <CalendarBlank className="size-3.5 opacity-75 shrink-0" />
                      <span>
                        {semester.startDate ? format(new Date(semester.startDate), "MMM yyyy") : 'TBD'}
                        {' to '}
                        {semester.endDate ? format(new Date(semester.endDate), "MMM yyyy") : 'TBD'}
                      </span>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="p-4 pt-3 flex items-center justify-between gap-2 mt-auto">
                  <Link href={`/semesters/${semester.id}`} className="w-full">
                    <Button size="sm" variant="outline" className="w-full text-xs font-medium">
                      <BookOpen className="size-3.5" />
                      View term courses
                    </Button>
                  </Link>

                  {!isActive && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => handleSetActive(semester.id)}
                      disabled={isSettingActive === semester.id}
                      className="text-xs text-muted-foreground hover:text-foreground shrink-0"
                    >
                      Set active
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
