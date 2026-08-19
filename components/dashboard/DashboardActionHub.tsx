'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { 
  Target, 
  Activity, 
  Scale, 
  ScanLine, 
  BrainCircuit, 
  ArrowRight,
  TrendingUp,
  Sparkles
} from 'lucide-react'

const actions = [
  {
    title: 'Target Grade Predictor',
    description: 'Reverse-calculate exact marks needed in upcoming assessments to secure your target grade.',
    href: '/target-grade',
    icon: Target,
    badge: 'Calculator',
    color: 'text-blue-500 bg-blue-500/10 border-blue-500/20'
  },
  {
    title: 'Semester Health Analysis',
    description: '3-pillar diagnostic breakdown of attendance safety, grade velocity, and course risk factors.',
    href: '/health',
    icon: Activity,
    badge: 'Diagnostic',
    color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    title: 'Semester Comparison',
    description: 'Side-by-side progression analysis comparing SGPA, credit workload, and course performance.',
    href: '/compare',
    icon: Scale,
    badge: 'Analytics',
    color: 'text-violet-500 bg-violet-500/10 border-violet-500/20'
  },
  {
    title: 'What-If Strategy Simulator',
    description: 'Interactive score sliders to simulate hypothetical exam outcomes and grade sensitivities.',
    href: '/what-if',
    icon: TrendingUp,
    badge: 'Simulator',
    color: 'text-amber-500 bg-amber-500/10 border-amber-500/20'
  },
  {
    title: 'Smart Scanner & OCR',
    description: 'Upload test papers, syllabus sheets, or transcripts to automatically extract marks with AI.',
    href: '/scanner',
    icon: ScanLine,
    badge: 'AI Vision',
    color: 'text-pink-500 bg-pink-500/10 border-pink-500/20'
  },
  {
    title: 'AI Academic Copilot',
    description: 'Context-aware AI advising on study time allocation, exam prep, and degree pathway planning.',
    href: '/chat',
    icon: BrainCircuit,
    badge: 'AI Advisor',
    color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20'
  }
]

export function DashboardActionHub() {
  return (
    <Card className="border border-border/60 shadow-sm overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Academic Action Hub
            </CardTitle>
            <CardDescription className="text-xs">
              Quick access to intelligent predictors, diagnostic health tools, and AI simulators.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {actions.map((act) => {
            const Icon = act.icon
            return (
              <Link key={act.href} href={act.href} className="group min-w-0">
                <div className="p-4 rounded-xl border border-border/60 bg-gradient-to-br from-card/80 via-card to-muted/20 hover:from-primary/5 hover:to-primary/10 hover:border-primary/40 transition-all flex flex-col justify-between h-full space-y-3 shadow-xs hover:shadow-sm">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className={`p-2.5 rounded-lg border ${act.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                        <span className="text-[10px] font-semibold uppercase tracking-wider bg-muted/60 px-2 py-0.5 rounded-full border border-border/40">
                          {act.badge}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                        {act.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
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
