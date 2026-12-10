'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ListChecks, BookOpen, Stack, ShieldCheck, CheckCircle, WarningCircle } from '@phosphor-icons/react'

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
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Grading Schemes
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <ListChecks className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums pt-1">
            {totalSchemes}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Defined assessment structures
        </CardContent>
      </Card>

      {/* 2. Connected Courses */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Attached Courses
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-primary">
              <BookOpen className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {connectedSubjectsCount} <span className="text-xs font-normal text-muted-foreground">Subjects</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Actively utilizing these schemes
        </CardContent>
      </Card>

      {/* 3. Component Density */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Assessment Density
            </CardDescription>
            <div className="clay-well h-7 w-7 rounded-xl flex items-center justify-center text-secondary-accent">
              <Stack className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight tabular-nums text-foreground pt-1">
            {avgComponentsCount.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">/ scheme</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          Average test events per course
        </CardContent>
      </Card>

      {/* 4. Weight Integrity */}
      <Card className="clay-surface">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Weight Integrity
            </CardDescription>
            <div className={`clay-well h-7 w-7 rounded-xl flex items-center justify-center ${
              allValid ? 'text-primary' : 'text-secondary-accent'
            }`}>
              <ShieldCheck className="h-4 w-4" weight="duotone" />
            </div>
          </div>
          <CardTitle className={`text-2xl font-bold tracking-tight flex items-center gap-1.5 pt-1 ${
            allValid ? 'text-primary' : 'text-secondary-accent'
          }`}>
            {allValid ? (
              <>
                <CheckCircle className="h-5 w-5" weight="fill" />
                100% Valid
              </>
            ) : (
              <>
                <WarningCircle className="h-5 w-5" weight="fill" />
                Needs Review
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground pt-0">
          {allValid ? 'All schemes sum precisely to 100%' : 'Some schemes need weight balancing'}
        </CardContent>
      </Card>
    </div>
  )
}
