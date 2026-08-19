'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { 
  simulateAttendanceForecast, 
  calculateSubjectAttendanceMetrics 
} from '@/lib/calculations/attendance'
import { 
  Sliders, 
  RotateCcw, 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  Check, 
  X,
  Sparkles
} from 'lucide-react'

interface SubjectForSimulator {
  id: string
  code: string
  name: string
  credits: number
  attended: number
  delivered: number
  totalInSemester?: number
}

interface AttendanceBunkSimulatorProps {
  subjects: SubjectForSimulator[]
  selectedSubjectId?: string
  onClose?: () => void
}

export function AttendanceBunkSimulator({
  subjects,
  selectedSubjectId,
  onClose
}: AttendanceBunkSimulatorProps) {
  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    selectedSubjectId || subjects[0]?.id || ''
  )
  const [futureMissed, setFutureMissed] = useState<number>(0)
  const [futureAttended, setFutureAttended] = useState<number>(0)

  const activeSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0]

  if (!activeSubject) {
    return null
  }

  const baseMetrics = calculateSubjectAttendanceMetrics(
    activeSubject.attended,
    activeSubject.delivered,
    activeSubject.totalInSemester || 0,
    75
  )

  const simulation = simulateAttendanceForecast(
    activeSubject.attended,
    activeSubject.delivered,
    futureAttended,
    futureMissed
  )

  const simMetrics = calculateSubjectAttendanceMetrics(
    simulation.projectedAttended,
    simulation.projectedDelivered,
    activeSubject.totalInSemester || 0,
    75
  )

  const isSimSafe = simMetrics.currentPercentage >= 75
  const isSimWarning = simMetrics.currentPercentage >= 75 && simMetrics.currentPercentage < 80
  const isSimCritical = simMetrics.currentPercentage < 75

  const delta = Number((simMetrics.currentPercentage - baseMetrics.currentPercentage).toFixed(1))

  return (
    <Card className="border shadow-md bg-card/90">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" />
              Interactive Bunk & Recovery Simulator
            </CardTitle>
            <CardDescription className="text-xs">
              Test "What if I miss $X$ or attend $Y$ upcoming classes?" to plan leaves safely.
            </CardDescription>
          </div>

          {/* Subject Switcher Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {subjects.map((sub) => (
              <Button
                key={sub.id}
                size="sm"
                variant={sub.id === activeSubjectId ? 'default' : 'outline'}
                onClick={() => {
                  setActiveSubjectId(sub.id)
                  setFutureMissed(0)
                  setFutureAttended(0)
                }}
                className="text-xs h-7 px-2.5 rounded-md"
              >
                {sub.code}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-1">
        {/* Simulation Hero Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl border bg-muted/30">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Current Baseline
            </span>
            <div className="text-2xl font-extrabold text-foreground mt-0.5">
              {baseMetrics.currentPercentage.toFixed(1)}%
            </div>
            <span className="text-[11px] text-muted-foreground">
              {activeSubject.attended} / {activeSubject.delivered} classes
            </span>
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
              Simulated Future
            </span>
            <div className={`text-2xl font-extrabold mt-0.5 ${
              isSimCritical ? 'text-destructive' : isSimWarning ? 'text-amber-500' : 'text-emerald-500'
            }`}>
              {simMetrics.currentPercentage.toFixed(1)}%
            </div>
            <span className="text-[11px] text-muted-foreground">
              {simulation.projectedAttended} / {simulation.projectedDelivered} classes
            </span>
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
              Net Impact
            </span>
            <div className="text-2xl font-extrabold mt-0.5">
              <Badge 
                variant="outline" 
                className={`text-sm px-2 py-0.5 font-bold ${
                  delta > 0 
                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                    : delta < 0
                    ? 'bg-destructive/10 text-destructive border-destructive/30'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {delta > 0 ? `+${delta}%` : `${delta}%`}
              </Badge>
            </div>
            <span className="text-[11px] text-muted-foreground">
              {simMetrics.status === 'safe' ? 'Safe from Debarment' : 'Risk of Debarment'}
            </span>
          </div>
        </div>

        {/* Interactive Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Slider 1: Future Classes to Miss */}
          <div className="space-y-2 p-3.5 rounded-xl border bg-destructive/5 border-destructive/20">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-destructive flex items-center gap-1.5">
                <X className="h-4 w-4" />
                Upcoming Classes to Miss / Bunk:
              </span>
              <span className="font-extrabold text-base text-destructive">{futureMissed}</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={futureMissed}
              onChange={(e) => setFutureMissed(parseInt(e.target.value))}
              className="w-full accent-destructive h-2 bg-muted-foreground/20 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] text-muted-foreground block">
              Safe maximum without dropping below 75%: <strong>{baseMetrics.safeMissable}</strong> classes
            </span>
          </div>

          {/* Slider 2: Future Classes to Attend */}
          <div className="space-y-2 p-3.5 rounded-xl border bg-emerald-500/5 border-emerald-500/20">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Check className="h-4 w-4" />
                Upcoming Classes to Attend:
              </span>
              <span className="font-extrabold text-base text-emerald-600 dark:text-emerald-400">{futureAttended}</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={futureAttended}
              onChange={(e) => setFutureAttended(parseInt(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-muted-foreground/20 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] text-muted-foreground block">
              {baseMetrics.currentPercentage < 75 
                ? `Need ${baseMetrics.needToAttend} consecutive classes to reach 75%`
                : `Maintains solid buffer above 75%`}
            </span>
          </div>
        </div>

        {/* Reset Buttons */}
        <div className="flex justify-between items-center pt-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setFutureMissed(0)
              setFutureAttended(0)
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset Simulator
          </Button>

          {onClose && (
            <Button size="sm" variant="outline" onClick={onClose} className="text-xs">
              Close Simulator
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
