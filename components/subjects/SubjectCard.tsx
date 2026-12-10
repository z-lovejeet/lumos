'use client'

import Link from 'next/link'
import {
  DotsThreeVertical,
  Trash,
  BookOpen,
  PenNib,
  ShieldCheck,
  Warning,
  ArrowRight,
} from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface SubjectCardProps {
  subject: any
  onDelete?: (id: string) => void
  isDeleting?: string | null
}

export function SubjectCard({ subject, onDelete, isDeleting }: SubjectCardProps) {
  const currentPct = typeof subject.evaluatedPercentage === 'number'
    ? subject.evaluatedPercentage
    : 0

  const grade = subject.savedGrade || subject.predictedGrade || 'N/A'
  const attPct = typeof subject.attendancePercentage === 'number'
    ? subject.attendancePercentage
    : 100

  const isAttendanceCritical = attPct < 75

  return (
    <Card className="clay-surface-interactive flex flex-col justify-between group">
      <div>
        <CardHeader className="p-5 pb-3">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-sm text-foreground tracking-tight group-hover:text-primary transition-colors">
                  {subject.code}
                </span>
                <Badge variant="outline" className="text-[11px] font-semibold tabular-nums">
                  {subject.credits} cr
                </Badge>
                {subject.category && (
                  <Badge variant="secondary" className="text-[10px] capitalize">
                    {subject.category}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-sm line-clamp-1 mt-1 font-medium text-foreground/90" title={subject.name}>
                {subject.name}
              </CardDescription>
            </div>

            {/* Expected Grade Badge & Dropdown */}
            <div className="flex items-center gap-1 shrink-0">
              <Badge
                variant="outline"
                className="text-xs font-bold px-2.5 py-0.5 bg-primary/10 text-primary border-primary/25"
              >
                {grade}
              </Badge>

              <DropdownMenu>
                <DropdownMenuTrigger className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-muted/80 outline-none text-muted-foreground transition-colors">
                  <span className="sr-only">Open menu</span>
                  <DotsThreeVertical className="h-4 w-4" weight="bold" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem>
                    <Link href={`/subjects/${subject.id}`} className="flex w-full items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      <span>360° Hub</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link href="/marks" className="flex w-full items-center gap-2">
                      <PenNib className="h-4 w-4" />
                      <span>Enter Marks</span>
                    </Link>
                  </DropdownMenuItem>
                  {onDelete && (
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive gap-2"
                      onClick={() => onDelete(subject.id)}
                      disabled={isDeleting === subject.id}
                    >
                      <Trash className="h-4 w-4" />
                      <span>{isDeleting === subject.id ? 'Deleting...' : 'Delete'}</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-5 pb-4 pt-1 space-y-3.5">
          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Evaluated Score</span>
              <span className="font-semibold tabular-nums text-foreground">{currentPct.toFixed(1)}%</span>
            </div>
            <Progress value={Math.min(100, currentPct)} className="h-2 rounded-full" />
          </div>

          {/* Attendance Safety / Faculty row */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border/50 text-xs">
            <div className="flex items-center gap-1.5">
              {isAttendanceCritical ? (
                <span className="text-destructive font-semibold flex items-center gap-1 tabular-nums">
                  <Warning className="h-3.5 w-3.5" weight="fill" />
                  {attPct.toFixed(0)}% Att.
                </span>
              ) : (
                <span className="text-primary font-semibold flex items-center gap-1 tabular-nums">
                  <ShieldCheck className="h-3.5 w-3.5" weight="fill" />
                  {attPct.toFixed(0)}% Att.
                </span>
              )}
            </div>

            {subject.facultyName && (
              <span className="text-muted-foreground truncate max-w-[130px]" title={subject.facultyName}>
                Prof. {subject.facultyName}
              </span>
            )}
          </div>
        </CardContent>
      </div>

      {/* Action Footer */}
      <CardFooter className="px-5 py-3.5 pt-2 mt-auto">
        <Link
          href={`/subjects/${subject.id}`}
          className={cn(
            buttonVariants({ variant: 'outline', size: 'sm' }),
            'w-full gap-1.5 text-xs font-medium'
          )}
        >
          <span>Course Command Center</span>
          <ArrowRight className="h-3.5 w-3.5 opacity-75 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardFooter>
    </Card>
  )
}
