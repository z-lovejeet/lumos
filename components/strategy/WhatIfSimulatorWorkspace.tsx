'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { WhatIfSubject, STANDARD_SCENARIOS } from '@/lib/strategy/what-if-engine'
import {
  ArrowCounterClockwise,
  Sparkle,
  Lightning,
} from '@phosphor-icons/react'

interface WhatIfSimulatorWorkspaceProps {
  subjects: WhatIfSubject[]
  simulatedPercentages: Record<string, number>
  onPercentageChange: (subjectId: string, value: number) => void
  onApplyPreset: (presetId: string) => void
  onReset: () => void
}

export function WhatIfSimulatorWorkspace({
  subjects,
  simulatedPercentages,
  onPercentageChange,
  onApplyPreset,
  onReset
}: WhatIfSimulatorWorkspaceProps) {
  return (
    <div className="space-y-6">
      {/* 1. Preset Scenarios Toolbar */}
      <Card className="clay-surface p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkle className="h-3.5 w-3.5 text-primary" weight="fill" />
              1-Click Strategy Presets
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Instant academic scenario models to evaluate performance targets and stress-test margins.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
            {STANDARD_SCENARIOS.map((sc) => (
              <Button
                key={sc.id}
                size="sm"
                variant="outline"
                onClick={() => onApplyPreset(sc.id)}
                className="text-xs h-8 px-3 hover:border-primary/40 font-semibold gap-1.5"
              >
                <Lightning className="h-3.5 w-3.5 text-primary" weight="fill" />
                {sc.name}
              </Button>
            ))}

            <Button
              size="sm"
              variant="ghost"
              onClick={onReset}
              className="text-xs h-8 text-muted-foreground hover:text-foreground gap-1.5"
            >
              <ArrowCounterClockwise className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. Interactive Course Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subjects.map((sub) => {
          const currentVal = simulatedPercentages[sub.id] !== undefined
            ? simulatedPercentages[sub.id]
            : sub.baselinePercentage

          const isShifted = sub.pointsDelta !== 0

          return (
            <Card
              key={sub.id}
              className={`clay-surface transition-all duration-200 ${
                isShifted ? 'border-primary/35' : ''
              }`}
            >
              <CardHeader className="p-5 pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-foreground">{sub.code}</span>
                      <Badge variant="outline" className="text-[11px] px-2 py-0 font-semibold tabular-nums">
                        {sub.credits} cr
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                      {sub.name}
                    </p>
                  </div>

                  {/* Simulated Grade Badge */}
                  <div className="text-right shrink-0">
                    <Badge
                      variant="outline"
                      className={`text-xs font-bold px-2.5 py-0.5 tabular-nums ${
                        sub.pointsDelta > 0
                          ? 'bg-primary/10 text-primary border-primary/25'
                          : sub.pointsDelta < 0
                          ? 'bg-destructive/10 text-destructive border-destructive/25'
                          : 'bg-primary/10 text-primary border-primary/20'
                      }`}
                    >
                      Grade {sub.simulatedGrade} ({sub.simulatedGpa} pts)
                    </Badge>
                    {sub.pointsDelta !== 0 && (
                      <span className={`text-[11px] block mt-1 font-bold tabular-nums ${
                        sub.pointsDelta > 0 ? 'text-primary' : 'text-destructive'
                      }`}>
                        {sub.pointsDelta > 0 ? `+${sub.pointsDelta} pts` : `${sub.pointsDelta} pts`}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-2 space-y-3">
                {/* Score Input & Slider */}
                <div className="clay-well p-3.5 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground font-medium">Simulated Mark (%)</span>
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={Math.round(currentVal)}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value)
                          if (!isNaN(val)) {
                            onPercentageChange(sub.id, Math.max(0, Math.min(100, val)))
                          }
                        }}
                        className="h-8 w-16 text-xs font-bold text-center tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground font-semibold">%</span>
                    </div>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={Math.round(currentVal)}
                    onChange={(e) => onPercentageChange(sub.id, parseFloat(e.target.value))}
                    className="w-full accent-primary h-2 bg-muted-foreground/20 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Baseline vs Simulated Footer */}
                <div className="flex justify-between items-center pt-1 text-[11px] text-muted-foreground tabular-nums">
                  <span>Baseline: <strong className="text-foreground">{sub.baselinePercentage.toFixed(1)}% (Grade {sub.baselineGrade})</strong></span>
                  <span className="font-semibold text-primary">
                    {sub.roiScore > 0 ? `ROI: ${sub.roiScore.toFixed(2)}` : 'Baseline'}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
