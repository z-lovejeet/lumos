'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { 
  Target, 
  Activity, 
  Scale, 
  PenTool, 
  ScanLine, 
  BrainCircuit, 
  ArrowRight,
  TrendingUp
} from 'lucide-react'

const actions = [
  {
    title: 'Target Grade Predictor',
    description: 'Reverse-calculate exact marks needed in remaining exams for your desired target grade.',
    href: '/target-grade',
    icon: Target,
    color: 'text-blue-500 bg-blue-500/10 border-blue-500/20'
  },
  {
    title: 'Semester Health Analysis',
    description: '3-pillar diagnostic breakdown of attendance safety, grade velocity, and course risks.',
    href: '/health',
    icon: Activity,
    color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    title: 'Semester Comparison',
    description: 'Side-by-side progression analysis across multiple academic terms.',
    href: '/compare',
    icon: Scale,
    color: 'text-violet-500 bg-violet-500/10 border-violet-500/20'
  },
  {
    title: 'What-If Strategy Simulator',
    description: 'Interactive exam sliders to simulate hypothetical SGPA/CGPA outcomes.',
    href: '/what-if',
    icon: TrendingUp,
    color: 'text-amber-500 bg-amber-500/10 border-amber-500/20'
  },
  {
    title: 'Smart Scanner & OCR',
    description: 'Upload transcripts, syllabus sheets, or tests to auto-parse marks with AI.',
    href: '/scanner',
    icon: ScanLine,
    color: 'text-pink-500 bg-pink-500/10 border-pink-500/20'
  },
  {
    title: 'AI Academic Copilot',
    description: 'Context-aware AI advising on study allocation, subject strategy, and career pathways.',
    href: '/chat',
    icon: BrainCircuit,
    color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20'
  }
]

export function DashboardActionHub() {
  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-bold">Academic Action Hub</CardTitle>
        <CardDescription>
          Quick access to predictive calculators, simulators, and academic management tools.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {actions.map((act) => {
            const Icon = act.icon
            return (
              <Link key={act.href} href={act.href} className="group">
                <div className="p-3.5 rounded-xl border bg-card/60 hover:bg-muted/40 transition-all flex flex-col justify-between h-full space-y-3 group-hover:border-primary/40 group-hover:shadow-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg border ${act.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                        {act.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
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
