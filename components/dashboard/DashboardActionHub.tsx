'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  ArrowUpRight,
  Compass,
  Heartbeat,
  Robot,
  Scales,
  Scan,
  Sliders,
  Target,
} from '@phosphor-icons/react'

const actions = [
  {
    title: 'Target grade predictor',
    description: 'Reverse-calculate exact marks needed in upcoming exams to reach your goal.',
    href: '/target-grade',
    icon: Target,
    badge: 'Planner',
    tone: 'text-primary',
  },
  {
    title: 'Semester health check',
    description: 'Three-pillar diagnostic of attendance safety, grade velocity, and course risk.',
    href: '/health',
    icon: Heartbeat,
    badge: 'Diagnostic',
    tone: 'text-warning',
  },
  {
    title: 'Compare semesters',
    description: 'Side-by-side progression comparing SGPA, credit loads, and course averages.',
    href: '/compare',
    icon: Scales,
    badge: 'Analytics',
    tone: 'text-info',
  },
  {
    title: 'What-if simulator',
    description: 'Interactive score sliders to test hypothetical exam outcomes in real time.',
    href: '/what-if',
    icon: Sliders,
    badge: 'Simulator',
    tone: 'text-primary',
  },
  {
    title: 'Smart OCR scanner',
    description: 'Upload marksheets or syllabus images to extract component scores.',
    href: '/scanner',
    icon: Scan,
    badge: 'OCR',
    tone: 'text-warning',
  },
  {
    title: 'AI academic copilot',
    description: 'Ask study strategy and workload questions grounded in your actual records.',
    href: '/chat',
    icon: Robot,
    badge: 'Copilot',
    tone: 'text-primary',
  },
]

export function DashboardActionHub() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Compass weight="duotone" className="size-5 text-primary" />
              Academic action hub
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Direct shortcuts to diagnostic tools, planners, and AI utilities.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((act) => {
            const Icon = act.icon
            return (
              <Link key={act.href} href={act.href} className="group min-w-0">
                <div className="clay-well rounded-2xl p-4 h-full flex flex-col justify-between gap-3 transition-all duration-200 group-hover:bg-card group-hover:border-primary/35 group-hover:-translate-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="clay-surface flex size-10 items-center justify-center rounded-xl">
                      <Icon weight="duotone" className={`size-5 ${act.tone}`} />
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                      <span className="rounded-full bg-card border border-border px-2.5 py-0.5 text-[11px] font-medium">
                        {act.badge}
                      </span>
                      <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {act.description}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
