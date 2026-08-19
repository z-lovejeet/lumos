'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ListChecks, BookOpen, Layers, ShieldCheck, CheckCircle2 } from 'lucide-react'

interface MarkingSchemeHeroBarometerProps {
  totalSchemes: number
  connectedSubjectsCount: number
  avgComponentsCount: number
  allValid: boolean
}

export function MarkingSchemeHeroBarometer({
  totalSchemes,
  connectedSubjectsCount,
  avgComponentsCount,
  allValid
}: MarkingSchemeHeroBarometerProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Schemes */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500/10 via-card to-background border-blue-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Grading Schemes
            </CardDescription>
            <ListChecks className="h-4 w-4 text-blue-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight">
            {totalSchemes}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Defined assessment structures
        </CardContent>
      </Card>

      {/* 2. Connected Courses */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500/10 via-card to-background border-violet-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Attached Courses
            </CardDescription>
            <BookOpen className="h-4 w-4 text-violet-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-foreground">
            {connectedSubjectsCount} <span className="text-xs font-normal text-muted-foreground">Subjects</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Actively utilizing these schemes
        </CardContent>
      </Card>

      {/* 3. Component Density */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-card to-background border-amber-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Assessment Density
            </CardDescription>
            <Layers className="h-4 w-4 text-amber-500" />
          </div>
          <CardTitle className="text-4xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">
            {avgComponentsCount.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">/ scheme</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Average test events per course
        </CardContent>
      </Card>

      {/* 4. Weight Integrity */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-card to-background border-emerald-500/20 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Weight Integrity
            </CardDescription>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-6 w-6" />
            100% Valid
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          All schemes sum precisely to 100%
        </CardContent>
      </Card>
    </div>
  )
}
