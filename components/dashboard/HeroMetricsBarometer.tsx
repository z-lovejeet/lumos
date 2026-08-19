'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  GraduationCap, 
  Activity, 
  TrendingUp, 
  CalendarDays, 
  Sparkles, 
  Award, 
  Target,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react'

interface HeroMetricsBarometerProps {
  currentSgpa: number
  predictedSgpa: number
  targetSgpa: number
  cgpa: number
  totalCreditsCompleted: number
  attendancePercentage: number
  healthScore: number
  healthStatus: string
  activeSemesterName: string
}

export function HeroMetricsBarometer({
  currentSgpa,
  predictedSgpa,
  targetSgpa,
  cgpa,
  totalCreditsCompleted,
  attendancePercentage,
  healthScore,
  healthStatus,
  activeSemesterName
}: HeroMetricsBarometerProps) {
  const isSgpaOnTrack = currentSgpa >= targetSgpa || predictedSgpa >= targetSgpa
  const isAttSafe = attendancePercentage >= 75

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Active SGPA Card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Active Term SGPA
            </CardDescription>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600 dark:text-blue-400 font-semibold">
              {activeSemesterName}
            </Badge>
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{currentSgpa.toFixed(2)}</span>
            <span className="text-xs font-medium text-muted-foreground">
              (Proj: {predictedSgpa.toFixed(2)})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Target: {targetSgpa.toFixed(1)}</span>
            <span className={isSgpaOnTrack ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
              {isSgpaOnTrack ? '✓ On Track' : `${(targetSgpa - currentSgpa).toFixed(2)} pts needed`}
            </span>
          </div>
          <Progress value={Math.min(100, (currentSgpa / (targetSgpa || 10)) * 100)} className="h-1.5 bg-blue-500/20" />
        </CardContent>
      </Card>

      {/* Cumulative CGPA Card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Cumulative CGPA
            </CardDescription>
            <Award className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{cgpa.toFixed(2)}</span>
            <span className="text-xs font-normal text-muted-foreground">/ 10.00</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Total Degree Credits</span>
            <span className="font-bold text-foreground">{totalCreditsCompleted} cr</span>
          </div>
          <Progress value={Math.min(100, (cgpa / 10) * 100)} className="h-1.5 bg-violet-500/20" />
        </CardContent>
      </Card>

      {/* Attendance Barometer */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Overall Attendance
            </CardDescription>
            {isAttSafe ? (
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-destructive" />
            )}
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span className={isAttSafe ? 'text-foreground' : 'text-destructive'}>
              {attendancePercentage}%
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Statutory Minimum</span>
            <span className={isAttSafe ? 'text-emerald-500 font-semibold' : 'text-destructive font-bold'}>
              {isAttSafe ? '75% (Passed)' : 'Below 75% Cutoff'}
            </span>
          </div>
          <Progress 
            value={attendancePercentage} 
            className={`h-1.5 ${isAttSafe ? 'bg-emerald-500/20' : 'bg-destructive/20'}`} 
          />
        </CardContent>
      </Card>

      {/* Semester Health Score */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Semester Health
            </CardDescription>
            <Activity className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-baseline gap-2">
            <span>{healthScore}</span>
            <span className="text-xs font-medium text-muted-foreground">/ 100</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground pt-0">
          <div className="flex justify-between items-center text-[11px]">
            <span>Diagnostic Status</span>
            <span className="font-bold text-foreground">{healthStatus}</span>
          </div>
          <Progress value={healthScore} className="h-1.5 bg-amber-500/20" />
        </CardContent>
      </Card>
    </div>
  )
}
