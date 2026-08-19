'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { calculateSubjectAttendanceMetrics, simulateAttendanceForecast } from '@/lib/calculations/attendance'
import { ShieldCheck, AlertTriangle, AlertOctagon, Check, X, CalendarCheck, Sliders } from 'lucide-react'
import { toast } from 'sonner'

interface AttendanceTabProps {
  subjectId: string
  initialAttended?: number
  initialConducted?: number
  totalInSemester?: number
}

export function AttendanceTab({
  subjectId,
  initialAttended = 0,
  initialConducted = 0,
  totalInSemester = 40
}: AttendanceTabProps) {
  const [attended, setAttended] = useState(initialAttended)
  const [conducted, setConducted] = useState(initialConducted)
  const [futureMissed, setFutureMissed] = useState(0)
  const [futureAttended, setFutureAttended] = useState(0)
  const [isUpdating, setIsUpdating] = useState(false)

  const metrics = calculateSubjectAttendanceMetrics(attended, conducted, totalInSemester, 75)
  const simulation = simulateAttendanceForecast(attended, conducted, futureAttended, futureMissed)
  const simMetrics = calculateSubjectAttendanceMetrics(simulation.projectedAttended, simulation.projectedDelivered, totalInSemester, 75)

  const isSafe = metrics.status === 'safe'
  const isWarning = metrics.status === 'warning'
  const isDanger = metrics.status === 'danger' || metrics.status === 'critical'

  const handleQuickLog = async (type: 'attended' | 'missed') => {
    const newAttended = type === 'attended' ? attended + 1 : attended
    const newConducted = conducted + 1

    setAttended(newAttended)
    setConducted(newConducted)
    setIsUpdating(true)

    try {
      const res = await fetch('/api/attendance/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          totalClassesConducted: newConducted,
          totalClassesAttended: newAttended,
          totalClassesInSemester: totalInSemester
        })
      })

      if (!res.ok) throw new Error('Failed to update attendance')
      toast.success(type === 'attended' ? 'Marked Present (+1)' : 'Marked Absent (+1)')
    } catch (err: any) {
      toast.error(err.message || 'Error updating attendance')
      setAttended(attended)
      setConducted(conducted)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Top Metrics Barometer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className={`border ${
          isDanger ? 'border-destructive/30 bg-destructive/5' : isWarning ? 'border-amber-500/30 bg-amber-500/5' : 'border-emerald-500/30 bg-emerald-500/5'
        }`}>
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Current Rate
            </CardDescription>
            <CardTitle className="text-3xl font-black">
              {metrics.currentPercentage.toFixed(1)}%
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            {attended} of {conducted} classes attended
          </CardContent>
        </Card>

        <Card className="border bg-card/80">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Safe Bunk Allowance
            </CardDescription>
            <CardTitle className="text-3xl font-black text-primary">
              {metrics.safeMissable} <span className="text-xs font-normal text-muted-foreground">classes</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            Can miss while staying $\ge 75\%$
          </CardContent>
        </Card>

        <Card className="border bg-card/80">
          <CardHeader className="p-4 pb-1">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Recovery Needed
            </CardDescription>
            <CardTitle className="text-3xl font-black text-foreground">
              {metrics.needToAttend} <span className="text-xs font-normal text-muted-foreground">classes</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1 text-xs text-muted-foreground">
            {metrics.currentPercentage < 75 ? 'Consecutive classes required' : 'No recovery needed'}
          </CardContent>
        </Card>
      </div>

      {/* 2. Quick Log Buttons */}
      <Card className="border shadow-xs">
        <CardHeader className="p-4 pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-primary" />
            Quick Attendance Logger
          </CardTitle>
          <CardDescription className="text-xs">
            Log today's lecture status with instant database synchronization.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 flex gap-3">
          <Button
            onClick={() => handleQuickLog('attended')}
            disabled={isUpdating}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs h-9 shadow-xs"
          >
            <Check className="h-4 w-4 mr-1.5" />
            +1 Present (Attended)
          </Button>
          <Button
            onClick={() => handleQuickLog('missed')}
            disabled={isUpdating}
            variant="outline"
            className="flex-1 text-destructive hover:bg-destructive/10 hover:border-destructive/30 font-semibold text-xs h-9 shadow-xs"
          >
            <X className="h-4 w-4 mr-1.5" />
            +1 Absent (Bunked/Missed)
          </Button>
        </CardContent>
      </Card>

      {/* 3. Interactive Bunk Simulator */}
      <Card className="border shadow-xs bg-muted/20">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Sliders className="h-4 w-4 text-primary" />
            Course Bunk & Leave Simulator
          </CardTitle>
          <CardDescription className="text-xs">
            Plan leaves safely: test what happens if you miss or attend upcoming classes.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-1 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg border bg-destructive/5 border-destructive/20 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-destructive">Classes to Miss:</span>
                <span className="font-extrabold text-destructive">{futureMissed}</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={futureMissed}
                onChange={(e) => setFutureMissed(parseInt(e.target.value))}
                className="w-full accent-destructive h-2 bg-muted-foreground/20 rounded-lg cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-lg border bg-emerald-500/5 border-emerald-500/20 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Classes to Attend:</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{futureAttended}</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={futureAttended}
                onChange={(e) => setFutureAttended(parseInt(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-muted-foreground/20 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-background border flex justify-between items-center text-xs">
            <span>Projected Result:</span>
            <Badge 
              variant="outline" 
              className={`text-xs font-bold px-2 py-0.5 ${
                simMetrics.status === 'safe' 
                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                  : 'bg-destructive/10 text-destructive border-destructive/30'
              }`}
            >
              {simMetrics.currentPercentage.toFixed(1)}% ({simulation.projectedAttended}/{simulation.projectedDelivered})
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
