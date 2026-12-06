'use client'

import { useState, useMemo } from 'react'
import { BookOpen, Search, Plus, Filter } from 'lucide-react'
import { SubjectCard } from './SubjectCard'
import { SubjectsHeroBarometer } from './SubjectsHeroBarometer'
import { SubjectDialog } from './SubjectDialog'
import { deleteSubject } from '@/app/(app)/subjects/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

interface SubjectClientProps {
  initialSubjects: any[]
  initialSemesters: any[]
  markingSchemes?: any[]
}

export function SubjectClient({ 
  initialSubjects, 
  initialSemesters,
  markingSchemes = [] 
}: SubjectClientProps) {
  const [subjects, setSubjects] = useState<any[]>(initialSubjects)
  const [prevInitialSubjects, setPrevInitialSubjects] = useState<any[]>(initialSubjects)
  if (prevInitialSubjects !== initialSubjects) {
    setPrevInitialSubjects(initialSubjects)
    setSubjects(initialSubjects)
  }
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  
  // Filter states
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subject? All related assessment marks and records will be lost.")) {
      return
    }
    
    setIsDeleting(id)
    try {
      const res = await deleteSubject(id)
      if (res?.success) {
        setSubjects(prev => prev.filter(s => s.id !== id))
        toast.success("Subject deleted successfully")
      } else {
        toast.error(res?.error || "Failed to delete subject")
      }
    } finally {
      setIsDeleting(null)
    }
  }

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>()
    subjects.forEach(s => {
      if (s.category) set.add(s.category.toLowerCase())
    })
    return Array.from(set)
  }, [subjects])

  // Filtered list
  const filteredSubjects = useMemo(() => {
    return subjects.filter(s => {
      // Semester filter
      if (selectedSemesterId !== 'all') {
        if (selectedSemesterId === 'active') {
          const activeSem = initialSemesters.find(sem => sem.status === 'active')
          if (activeSem && s.semesterId !== activeSem.id) return false
        } else if (s.semesterId !== selectedSemesterId) {
          return false
        }
      }

      // Category filter
      if (selectedCategory !== 'all' && (s.category || '').toLowerCase() !== selectedCategory.toLowerCase()) {
        return false
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesCode = s.code?.toLowerCase().includes(query)
        const matchesName = s.name?.toLowerCase().includes(query)
        const matchesFaculty = s.facultyName?.toLowerCase().includes(query)
        if (!matchesCode && !matchesName && !matchesFaculty) return false
      }

      return true
    })
  }, [subjects, selectedSemesterId, selectedCategory, searchQuery, initialSemesters])

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const count = filteredSubjects.length
    const credits = filteredSubjects.reduce((sum, s) => sum + (s.credits || 0), 0)
    
    let totalScore = 0
    let evaluatedCount = 0
    let safeCount = 0

    filteredSubjects.forEach(s => {
      if (typeof s.evaluatedPercentage === 'number') {
        totalScore += s.evaluatedPercentage
        evaluatedCount++
      }
      const att = typeof s.attendancePercentage === 'number' ? s.attendancePercentage : 100
      if (att >= 75) safeCount++
    })

    const avgScore = evaluatedCount > 0 ? totalScore / evaluatedCount : 0

    const activeSem = initialSemesters.find(sem => sem.status === 'active')
    const activeSemName = selectedSemesterId === 'all' 
      ? 'All Semesters' 
      : selectedSemesterId === 'active' 
      ? activeSem?.name || 'Active' 
      : initialSemesters.find(sem => sem.id === selectedSemesterId)?.name || 'Term'

    return {
      count,
      credits,
      avgScore,
      safeCount,
      activeSemName
    }
  }, [filteredSubjects, selectedSemesterId, initialSemesters])

  return (
    <div className="space-y-6">
      {/* 1. Hero Subject Intelligence Barometer */}
      <SubjectsHeroBarometer
        totalSubjects={summaryMetrics.count}
        totalCredits={summaryMetrics.credits}
        averagePercentage={summaryMetrics.avgScore}
        safeAttendanceCount={summaryMetrics.safeCount}
        activeSemesterName={summaryMetrics.activeSemName}
      />

      {/* 2. Filter & Navigation Toolbar */}
      <div className="space-y-3 p-3.5 rounded-xl border bg-card/60 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          {/* Term Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant={selectedSemesterId === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedSemesterId('all')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              All Terms ({subjects.length})
            </Button>
            <Button
              size="sm"
              variant={selectedSemesterId === 'active' ? 'default' : 'outline'}
              onClick={() => setSelectedSemesterId('active')}
              className="text-xs h-7 px-2.5 rounded-md"
            >
              Active Term
            </Button>
            {initialSemesters.map(sem => (
              <Button
                key={sem.id}
                size="sm"
                variant={selectedSemesterId === sem.id ? 'default' : 'outline'}
                onClick={() => setSelectedSemesterId(sem.id)}
                className="text-xs h-7 px-2.5 rounded-md"
              >
                {sem.name}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-48">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-2 text-muted-foreground" />
              <Input
                placeholder="Search course or prof..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-7 text-xs pl-8"
              />
            </div>

            <SubjectDialog 
              semesters={initialSemesters} 
              markingSchemes={markingSchemes}
              trigger={
                <Button size="sm" className="text-xs h-7 font-semibold shadow-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Subject
                </Button>
              } 
            />
          </div>
        </div>

        {/* Category Filter Chips */}
        {categories.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-border/40">
            <span className="text-[11px] text-muted-foreground font-medium mr-1 flex items-center gap-1">
              <Filter className="h-3 w-3" />
              Category:
            </span>
            <Badge
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('all')}
              className="text-[10px] px-2 py-0.5 cursor-pointer capitalize font-semibold transition-colors"
            >
              All
            </Badge>
            {categories.map(cat => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(cat)}
                className="text-[10px] px-2 py-0.5 cursor-pointer capitalize font-semibold transition-colors"
              >
                {cat}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* 3. Subjects Grid */}
      {filteredSubjects.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/10 p-12 text-center space-y-3">
          <BookOpen className="h-10 w-10 text-muted-foreground mx-auto" />
          <CardTitle>No Subjects Found</CardTitle>
          <CardDescription>
            {subjects.length === 0 
              ? "Start by enrolling your first course for this curriculum." 
              : "No subjects matched your selected filters or search query."}
          </CardDescription>
          {subjects.length === 0 && initialSemesters.length > 0 && (
            <div className="pt-2">
              <SubjectDialog 
                semesters={initialSemesters} 
                markingSchemes={markingSchemes} 
              />
            </div>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSubjects.map((subject) => (
            <SubjectCard 
              key={subject.id} 
              subject={subject} 
              onDelete={handleDelete}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      )}
    </div>
  )
}
