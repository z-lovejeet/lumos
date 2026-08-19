'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { WhatIfSubject, STANDARD_SCENARIOS } from '@/lib/strategy/what-if-engine'
import { 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  Calculator, 
  ArrowUpRight, 
  ArrowDownRight, 
  Zap,
  TrendingUp,
  CheckCircle2
} from 'lucide-react'
import Link from 'next/link'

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
      <Card className="border shadow-xs bg-card/60 p-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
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
                className="text-xs h-8 px-3 rounded-lg hover:border-primary/40 font-semibold shadow-xs"
              >
                <Zap className="h-3 w-3 mr-1.5 text-primary" />
                {sc.name}
              </Button>
            ))}

            <Button
              size="sm"
              variant="ghost"
              onClick={onReset}
              className="text-xs h-8 text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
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
              className={`border transition-all duration-200 shadow-xs ${
                isShifted ? 'bg-primary/5 border-primary/30' : 'bg-card'
              }`}
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-foreground">{sub.code}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-semibold">
                        {sub.credits} cr
                      </Badge>
                    </div>
                    <CardDescription className="text-xs line-clamp-1 mt-0.5 font-normal">
                      {sub.name}
                    </CardDescription>
                  </div>

                  {/* Simulated Grade Badge */}
                  <div className="text-right shrink-0">
                    <Badge 
                      variant="outline" 
                      className={`text-xs font-bold px-2 py-0.5 shadow-xs ${
                        sub.pointsDelta > 0 
                          ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' 
                          : sub.pointsDelta < 0
                          ? 'bg-destructive/10 text-destructive border-destructive/30'
                          : 'bg-primary/10 text-primary border-primary/30'
                      }`}
                    >
                      Grade {sub.simulatedGrade} ({sub.simulatedGpa} pts)
                    </Badge>
                    {sub.pointsDelta !== 0 && (
                      <span className={`text-[10px] block mt-0.5 font-bold ${
                        sub.pointsDelta > 0 ? 'text-emerald-500' : 'text-destructive'
                      }`}>
                        {sub.pointsDelta > 0 ? `+${sub.pointsDelta} pts` : `${sub.pointsDelta} pts`}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-1 space-y-3">
                {/* Score Input & Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground text-[11px]">Simulated Mark (%)</span>
                    <div className="flex items-center gap-1">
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
                        className="h-7 w-16 text-xs font-bold text-center"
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
                <div className="flex justify-between items-center pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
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
