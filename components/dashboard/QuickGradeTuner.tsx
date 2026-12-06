'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GradeRange } from '@/lib/calculations/sgpa'
import { updateSubjectSavedGrade } from '@/app/(app)/profile/actions'
import { toast } from 'sonner'
import { 
  SlidersHorizontal, 
  BookOpen, 
  RotateCcw, 
  Sparkles, 
  PenTool, 
  ArrowUp, 
  ArrowDown,
  CheckCircle2,
  Loader2
} from 'lucide-react'

export interface TunableSubject {
  id: string
  name: string
  code: string
  credits: number
  category?: string
  currentPercentage: number
  autoGrade: string
  savedGrade: string | null
  attendancePercentage: number
  evaluatedWeight: number
}

interface QuickGradeTunerProps {
  subjects: TunableSubject[]
  gradeScale: GradeRange[]
  onGradeChange: (subjectId: string, newGrade: string | null) => void
}

export function QuickGradeTuner({ subjects, gradeScale, onGradeChange }: QuickGradeTunerProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const handleGradeSelect = async (subjectId: string, value: string) => {
    const newGrade = value === 'auto' ? null : value
    onGradeChange(subjectId, newGrade)
    setUpdatingId(subjectId)

    try {
      const res = await updateSubjectSavedGrade(subjectId, newGrade)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(newGrade ? `Grade updated to ${newGrade}` : 'Reset to auto-calculated grade')
      }
    } catch {
      toast.error('Failed to update grade.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleNudge = (subject: TunableSubject, direction: 'up' | 'down') => {
    const currentGrade = subject.savedGrade || subject.autoGrade
    const sortedGrades = gradeScale.map(g => g.grade) // already sorted descending e.g. ['O', 'A+', 'A', 'B+', 'B', 'C', 'F']
    const currentIndex = sortedGrades.indexOf(currentGrade)

    if (currentIndex === -1) return

    let targetIndex = currentIndex
    if (direction === 'up' && currentIndex > 0) {
      targetIndex = currentIndex - 1 // higher grade (e.g. index 0 is 'O')
    } else if (direction === 'down' && currentIndex < sortedGrades.length - 1) {
      targetIndex = currentIndex + 1 // lower grade
    }

    if (targetIndex !== currentIndex) {
      const nextGrade = sortedGrades[targetIndex]
      handleGradeSelect(subject.id, nextGrade)
    }
  }

  const handleResetAll = async () => {
    subjects.forEach(s => {
      if (s.savedGrade) onGradeChange(s.id, null)
    })
    try {
      const promises = subjects.filter(s => s.savedGrade).map(s => updateSubjectSavedGrade(s.id, null))
      await Promise.all(promises)
      toast.success('All grades reset to auto-calculated marks')
    } catch {
      toast.error('Failed to reset grades')
    }
  }

  const hasAnyOverrides = subjects.some(s => s.savedGrade !== null)

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-primary" />
              Active Term Grade Tuner & Curve Manager
            </CardTitle>
            <CardDescription>
              Adjust grades to reflect university grading curves or override individual course grades with live SGPA/CGPA sync.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyOverrides && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleResetAll}
                className="text-xs h-8 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Reset All to Auto
              </Button>
            )}
            <Link href="/marks">
              <Button size="sm" variant="outline" className="text-xs h-8">
                <PenTool className="h-3.5 w-3.5 mr-1.5" />
                Detailed Marks Entry
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {subjects.length === 0 ? (
          <div className="p-8 border border-dashed rounded-lg text-center space-y-2 bg-muted/10">
            <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
            <p className="font-semibold text-sm">No subjects enrolled in active semester</p>
            <p className="text-xs text-muted-foreground">Add subjects to tune grades and calculate real-time performance.</p>
            <Link href="/subjects/new" className="inline-block pt-2">
              <Button size="sm">Add Course</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {subjects.map((sub) => {
              const isOverridden = sub.savedGrade !== null
              const currentEffectiveGrade = sub.savedGrade || sub.autoGrade
              const isSaving = updatingId === sub.id

              return (
                <div
                  key={sub.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                    isOverridden 
                      ? 'bg-primary/5 border-primary/30 shadow-xs' 
                      : 'bg-card border-border/70 hover:border-border'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-sm truncate block">{sub.code}</span>
                        <span className="text-xs text-muted-foreground truncate block">{sub.name}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-semibold shrink-0">
                        {sub.credits} Credits
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                      <span>Attendance: <strong className={sub.attendancePercentage < 75 ? 'text-destructive' : 'text-foreground'}>{sub.attendancePercentage}%</strong></span>
                      <span>Marks: <strong>{sub.currentPercentage.toFixed(1)}%</strong> ({sub.evaluatedWeight}% eval)</span>
                    </div>
                  </div>

                  {/* Grade Tuning Control */}
                  <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7 rounded-md"
                        title="Nudge Grade Up (+1 step)"
                        disabled={isSaving}
                        onClick={() => handleNudge(sub, 'up')}
                      >
                        <ArrowUp className="h-3.5 w-3.5 text-emerald-500" />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7 rounded-md"
                        title="Nudge Grade Down (-1 step)"
                        disabled={isSaving}
                        onClick={() => handleNudge(sub, 'down')}
                      >
                        <ArrowDown className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>

                    <div className="flex-1 max-w-[130px]">
                      <Select 
                        value={sub.savedGrade || 'auto'} 
                        onValueChange={(val) => { if (val) handleGradeSelect(sub.id, val) }}
                        disabled={isSaving}
                      >
                        <SelectTrigger className="h-7 text-xs font-semibold px-2">
                          {isSaving ? (
                            <Loader2 className="h-3 w-3 animate-spin mx-auto" />
                          ) : (
                            <SelectValue placeholder="Auto">
                              {sub.savedGrade ? `${sub.savedGrade} (Manual)` : `Auto (${sub.autoGrade})`}
                            </SelectValue>
                          )}
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">
                            Auto ({sub.autoGrade})
                          </SelectItem>
                          {gradeScale.map((g) => (
                            <SelectItem key={g.grade} value={g.grade}>
                              Grade {g.grade} ({g.gpaValue} pts)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
