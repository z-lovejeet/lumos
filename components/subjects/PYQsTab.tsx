'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Database, ArrowRight } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export function PYQsTab() {
  return (
    <div className="space-y-6">
      <Card className="clay-surface">
        <CardHeader className="p-6 pb-3">
          <div className="flex justify-between items-start gap-3">
            <div className="space-y-1">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" weight="duotone" />
                Previous Year Question (PYQ) Topic Analyzer
              </CardTitle>
              <CardDescription className="text-xs">
                Upload past exam papers to extract high-frequency questions and topic weightage heatmaps.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-xs font-semibold bg-primary/10 text-primary border-primary/25 shrink-0">
              AI Powered
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6 pt-2 space-y-4">
          <div className="clay-well p-4 rounded-2xl space-y-2 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">
              What you can do in the PYQ Analyzer:
            </p>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Analyze question frequency across multiple past semester exam papers.</li>
              <li>Categorize questions by difficulty level (Easy, Medium, Hard).</li>
              <li>Identify recurring high-weightage topics to focus your revision schedule.</li>
            </ul>
          </div>

          <div className="flex justify-end">
            <Link
              href="/pyq"
              className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5 font-semibold text-xs h-9')}
            >
              <span>Open Dedicated PYQ Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
