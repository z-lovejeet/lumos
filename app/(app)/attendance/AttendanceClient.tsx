'use client'

import { useState, useMemo } from 'react'
import { AttendanceHeroBarometer } from '@/components/attendance/AttendanceHeroBarometer'
import { SubjectAttendanceCard } from '@/components/attendance/SubjectAttendanceCard'
import { AttendanceBunkSimulator } from '@/components/attendance/AttendanceBunkSimulator'
import { ManualAttendanceManager } from '@/components/attendance/ManualAttendanceManager'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardTitle, CardDescription } from '@/components/ui/card'
import { calculateSubjectAttendanceMetrics } from '@/lib/calculations/attendance'
import {
  MagnifyingGlass,
  Sliders,
  Stack,
  BookOpen,
  PencilSimple,
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface AttendanceRecord {
  id: string
  attended: boolean
}

interface AttendanceSubject {
  id: string
  code: string
  name: string
  credits: number
  totalClassesConducted: number
  totalClassesAttended: number
  totalClassesInSemester: number
  attendance?: AttendanceRecord[]
}

interface AttendanceSemester {
  id: string
  name: string
  status: string
  subjects: AttendanceSubject[]
}

interface AttendanceClientProps {
  allSemesters: AttendanceSemester[]
}

export function AttendanceClient({ allSemesters }: AttendanceClientProps) {
  const activeSemester = allSemesters.find(s => s.status === 'active') || allSemesters[allSemesters.length - 1]
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(activeSemester?.id || allSemesters[0]?.id || '')

  // Local state for optimistic attendance updates
  const [subjectsData, setSubjectsData] = useState<Record<string, { attended: number; conducted: number; totalInSemester: number }>>(() => {
    const initial: Record<string, { attended: number; conducted: number; totalInSemester: number }> = {}
    allSemesters.forEach(sem => {
      (sem.subjects || []).forEach((sub) => {
        let conducted = sub.totalClassesConducted || 0
        let attended = sub.totalClassesAttended || 0
        if (sub.attendance && sub.attendance.length > 0) {
          conducted += sub.attendance.length
          attended += sub.attendance.filter((a) => a.attended).length
        }
        initial[sub.id] = {
          attended,
          conducted,
          totalInSemester: sub.totalClassesInSemester || 40
        }
      })
    })
    return initial
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'critical' | 'warning' | 'safe'>('all')
  const [activeTab, setActiveTab] = useState<string>('cards')
  const [simulatorSubjectId, setSimulatorSubjectId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const selectedSemester = useMemo(() => {
    return allSemesters.find(s => s.id === selectedSemesterId) || allSemesters[0]
  }, [allSemesters, selectedSemesterId])

  // Calculated metrics for subjects in the selected semester
  const processedSubjects = useMemo(() => {
    if (!selectedSemester) return []

    return (selectedSemester.subjects || []).map((sub) => {
      const local = subjectsData[sub.id] || {
        attended: sub.totalClassesAttended || 0,
        conducted: sub.totalClassesConducted || 0,
        totalInSemester: sub.totalClassesInSemester || 40
      }

      const metrics = calculateSubjectAttendanceMetrics(
        local.attended,
        local.conducted,
        local.totalInSemester,
        75
      )

      return {
        id: sub.id,
        code: sub.code,
        name: sub.name,
        credits: sub.credits,
        attended: local.attended,
        delivered: local.conducted,
        totalInSemester: local.totalInSemester,
        metrics
      }
    })
  }, [selectedSemester, subjectsData])

  // Semester level aggregate metrics
  const semesterAggregates = useMemo(() => {
    let totalAttended = 0
    let totalConducted = 0
    let totalSafeMissable = 0
    let criticalCount = 0
    let warningCount = 0
    let safeCount = 0

    processedSubjects.forEach(s => {
      totalAttended += s.attended
      totalConducted += s.delivered
      totalSafeMissable += s.metrics.safeMissable

      if (s.metrics.status === 'critical' || s.metrics.status === 'danger') criticalCount++
      else if (s.metrics.status === 'warning') warningCount++
      else safeCount++
    })

    const overallPercentage = totalConducted === 0 ? 100 : Math.round(((totalAttended / totalConducted) * 100) * 10) / 10

    return {
      overallPercentage,
      totalAttended,
      totalConducted,
      totalSafeMissable,
      criticalCount,
      warningCount,
      safeCount
    }
  }, [processedSubjects])

  // Quick Log Action (+1 Present / +1 Absent)
  const handleQuickLog = async (subjectId: string, type: 'attended' | 'missed') => {
    const current = subjectsData[subjectId] || { attended: 0, conducted: 0, totalInSemester: 40 }
    const newAttended = type === 'attended' ? current.attended + 1 : current.attended
    const newConducted = current.conducted + 1

    // Optimistic state update
    setSubjectsData(prev => ({
      ...prev,
      [subjectId]: {
        ...current,
        attended: newAttended,
        conducted: newConducted
      }
    }))

    setUpdatingId(subjectId)
    try {
      const res = await fetch('/api/attendance/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          totalClassesConducted: newConducted,
          totalClassesAttended: newAttended,
          totalClassesInSemester: current.totalInSemester
        })
      })

      if (!res.ok) {
        throw new Error('Failed to update attendance')
      }

      toast.success(
        type === 'attended' 
          ? `Marked Present (+1) in ${processedSubjects.find(s => s.id === subjectId)?.code}` 
          : `Marked Absent (+1) in ${processedSubjects.find(s => s.id === subjectId)?.code}`
      )
    } catch (err: any) {
      toast.error(err.message || 'Error updating attendance')
      // Rollback
      setSubjectsData(prev => ({ ...prev, [subjectId]: current }))
    } finally {
      setUpdatingId(null)
    }
  }

  // Filtered Subject List
  const filteredSubjects = useMemo(() => {
    return processedSubjects.filter(sub => {
      const matchesSearch = 
        sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.code.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (filterType === 'critical') return sub.metrics.status === 'critical' || sub.metrics.status === 'danger'
      if (filterType === 'warning') return sub.metrics.status === 'warning'
      if (filterType === 'safe') return sub.metrics.status === 'safe'

      return true
    })
  }, [processedSubjects, searchQuery, filterType])

  if (allSemesters.length === 0) {
    return (
      <Card className="clay-surface p-12 text-center space-y-4">
        <div className="clay-well h-14 w-14 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
          <BookOpen className="h-7 w-7" weight="duotone" />
        </div>
        <div className="space-y-1.5">
          <CardTitle className="text-xl">No Semesters Found</CardTitle>
          <CardDescription>Add academic terms and course subjects to activate the Attendance Manager.</CardDescription>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 1. Top Hero Attendance Barometer */}
      <AttendanceHeroBarometer
        overallPercentage={semesterAggregates.overallPercentage}
        totalAttended={semesterAggregates.totalAttended}
        totalConducted={semesterAggregates.totalConducted}
        totalSafeMissable={semesterAggregates.totalSafeMissable}
        criticalCount={semesterAggregates.criticalCount}
        warningCount={semesterAggregates.warningCount}
        safeCount={semesterAggregates.safeCount}
        activeSemesterName={selectedSemester?.name || ''}
      />

      {/* 2. Term Selector Toolbar */}
      <div className="clay-surface rounded-3xl p-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
            Select Term:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {allSemesters.map((sem) => {
              const isSelected = sem.id === selectedSemesterId
              return (
                <Button
                  key={sem.id}
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  onClick={() => setSelectedSemesterId(sem.id)}
                  className={`text-xs h-8 px-3 ${isSelected ? 'font-semibold' : 'text-muted-foreground'}`}
                >
                  {sem.name}
                  {sem.status === 'active' && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0 rounded-full bg-primary-foreground/20 text-current">
                      Active
                    </span>
                  )}
                </Button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 3. Main Attendance Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <TabsList className="clay-well p-1.5 rounded-2xl grid grid-cols-3 w-full sm:w-auto h-auto gap-1">
            <TabsTrigger value="cards" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <Stack className="h-3.5 w-3.5 hidden sm:inline" />
              Course Tracker ({processedSubjects.length})
            </TabsTrigger>
            <TabsTrigger value="simulator" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <Sliders className="h-3.5 w-3.5 hidden sm:inline" />
              Bunk Simulator
            </TabsTrigger>
            <TabsTrigger value="batch" className="text-xs font-semibold py-1.5 px-3 gap-1.5 rounded-xl">
              <PencilSimple className="h-3.5 w-3.5 hidden sm:inline" />
              Batch Editor
            </TabsTrigger>
          </TabsList>

          {/* Search bar */}
          <div className="relative w-full sm:w-52">
            <MagnifyingGlass className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 text-xs pl-9"
            />
          </div>
        </div>

        {/* Tab 1: Course Attendance Cards */}
        <TabsContent value="cards" className="space-y-4 pt-1">
          {/* Quick Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant={filterType === 'all' ? 'default' : 'outline'}
              onClick={() => setFilterType('all')}
              className="text-xs h-8 px-3"
            >
              All Courses ({processedSubjects.length})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'critical' ? 'default' : 'outline'}
              onClick={() => setFilterType('critical')}
              className={`text-xs h-8 px-3 ${filterType === 'critical' ? '' : 'text-destructive'}`}
            >
              At Risk ({semesterAggregates.criticalCount})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'warning' ? 'default' : 'outline'}
              onClick={() => setFilterType('warning')}
              className={`text-xs h-8 px-3 ${filterType === 'warning' ? '' : 'text-secondary-accent'}`}
            >
              Near Cutoff ({semesterAggregates.warningCount})
            </Button>
            <Button
              size="sm"
              variant={filterType === 'safe' ? 'default' : 'outline'}
              onClick={() => setFilterType('safe')}
              className={`text-xs h-8 px-3 ${filterType === 'safe' ? '' : 'text-primary'}`}
            >
              Safe Buffer ({semesterAggregates.safeCount})
            </Button>
          </div>

          {filteredSubjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSubjects.map((sub) => (
                <SubjectAttendanceCard
                  key={sub.id}
                  subjectId={sub.id}
                  subjectCode={sub.code}
                  subjectName={sub.name}
                  credits={sub.credits}
                  metrics={sub.metrics}
                  onQuickLog={handleQuickLog}
                  onOpenSimulator={(id) => {
                    setSimulatorSubjectId(id)
                    setActiveTab('simulator')
                  }}
                  isUpdating={updatingId === sub.id}
                />
              ))}
            </div>
          ) : (
            <Card className="clay-surface p-10 text-center space-y-2.5">
              <div className="clay-well h-11 w-11 rounded-2xl mx-auto flex items-center justify-center text-muted-foreground">
                <MagnifyingGlass className="h-5 w-5" />
              </div>
              <CardTitle className="text-sm">No Courses Matched Filter</CardTitle>
              <CardDescription className="text-xs">Try selecting &apos;All Courses&apos; or clearing your search query.</CardDescription>
            </Card>
          )}
        </TabsContent>

        {/* Tab 2: Interactive Bunk Simulator */}
        <TabsContent value="simulator" className="space-y-4 pt-1">
          <AttendanceBunkSimulator
            subjects={processedSubjects}
            selectedSubjectId={simulatorSubjectId || processedSubjects[0]?.id}
          />
        </TabsContent>

        {/* Tab 3: Batch Table Editor */}
        <TabsContent value="batch" className="space-y-4 pt-1">
          <ManualAttendanceManager
            subjects={processedSubjects.map(s => ({
              id: s.id,
              name: s.name,
              totalClassesConducted: s.delivered,
              totalClassesAttended: s.attended,
              totalClassesInSemester: s.totalInSemester,
              total: s.delivered,
              attended: s.attended,
              buffer: {
                canMiss: s.metrics.safeMissable,
                needToAttend: s.metrics.needToAttend,
                status: s.metrics.status === 'warning' ? 'safe' : s.metrics.status === 'danger' ? 'danger' : s.metrics.status
              }
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
