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
  ArrowCounterClockwise,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CircleNotch,
  PenNib,
  SlidersHorizontal,
} from '@phosphor-icons/react'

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
    const sortedGrades = gradeScale.map(g => g.grade)
    const currentIndex = sortedGrades.indexOf(currentGrade)

    if (currentIndex === -1) return

    let targetIndex = currentIndex
    if (direction === 'up' && currentIndex > 0) {
      targetIndex = currentIndex - 1
    } else if (direction === 'down' && currentIndex < sortedGrades.length - 1) {
      targetIndex = currentIndex + 1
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
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <SlidersHorizontal weight="duotone" className="size-5 text-primary" />
              Active term grade tuner & curve manager
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Override individual course grades for university grading curves with instant SGPA and CGPA sync.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyOverrides && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetAll}
                className="text-xs"
              >
                <ArrowCounterClockwise className="size-3.5" />
                Reset all
              </Button>
            )}
            <Link href="/marks">
              <Button size="sm" variant="outline" className="text-xs">
                <PenNib className="size-3.5" />
                Detailed marks
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {subjects.length === 0 ? (
          <div className="clay-well p-8 rounded-2xl text-center space-y-2.5">
            <BookOpen weight="duotone" className="size-8 text-primary mx-auto" />
            <p className="font-semibold text-sm">No courses enrolled in active semester</p>
            <p className="text-xs text-muted-foreground">
              Add courses to tune grades and preview live SGPA impact.
            </p>
            <div className="pt-1">
              <Link href="/subjects/new">
                <Button size="sm">Add course</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {subjects.map((sub) => {
              const isOverridden = sub.savedGrade !== null
              const isSaving = updatingId === sub.id

              return (
                <div
                  key={sub.id}
                  className={`rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all ${
                    isOverridden
                      ? 'bg-accent/70 border border-primary/35 shadow-xs'
                      : 'clay-well'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-sm truncate block text-foreground">
                          {sub.code}
                        </span>
                        <span className="text-xs text-muted-foreground truncate block">
                          {sub.name}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-[11px] font-mono tabular-nums shrink-0">
                        {sub.credits} cr
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 font-mono tabular-nums">
                      <span>
                        Att:{' '}
                        <strong className={sub.attendancePercentage < 75 ? 'text-destructive' : 'text-foreground'}>
                          {sub.attendancePercentage}%
                        </strong>
                      </span>
                      <span>
                        Marks: <strong className="text-foreground">{sub.currentPercentage.toFixed(1)}%</strong> ({sub.evaluatedWeight}%)
                      </span>
                    </div>
                  </div>

                  {/* Grade Tuning Control */}
                  <div className="pt-2.5 border-t border-border/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon-sm"
                        variant="outline"
                        title="Nudge grade up (+1 step)"
                        disabled={isSaving}
                        onClick={() => handleNudge(sub, 'up')}
                      >
                        <ArrowUp className="size-3.5 text-primary" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        title="Nudge grade down (-1 step)"
                        disabled={isSaving}
                        onClick={() => handleNudge(sub, 'down')}
                      >
                        <ArrowDown className="size-3.5 text-destructive" />
                      </Button>
                    </div>

                    <div className="flex-1 max-w-[140px]">
                      <Select
                        value={sub.savedGrade || 'auto'}
                        onValueChange={(val) => { if (val) handleGradeSelect(sub.id, val) }}
                        disabled={isSaving}
                      >
                        <SelectTrigger size="sm" className="w-full bg-card text-xs font-semibold">
                          {isSaving ? (
                            <CircleNotch className="size-3.5 animate-spin mx-auto" />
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
