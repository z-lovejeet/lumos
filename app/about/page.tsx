import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  ChartLineUp,
  LockKey,
  Robot,
  Sliders,
} from "@phosphor-icons/react/ssr";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AboutPage() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-background text-foreground">
      <div className="fixed inset-0 z-0 bg-noise pointer-events-none" />

      <nav className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <Link
          href="/"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-2" })}
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            Sign in
          </Link>
        </div>
      </nav>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
        {/* Intro Block */}
        <section className="max-w-3xl space-y-4">
          <span className="clay-well inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold text-primary">
            About Lumos
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-balance">
            Built for students who want clear numbers instead of spreadsheet guesswork.
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-[62ch] leading-relaxed">
            Lumos connects marking schemes, attendance records, grade scales, and predictive modeling so you always know where every course stands before exam week.
          </p>
        </section>

        {/* Asymmetric Ceramic Feature Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 clay-surface rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="clay-well size-12 rounded-2xl flex items-center justify-center text-primary">
                <ChartLineUp weight="duotone" className="size-6" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Predictive SGPA & target reverse-engineering
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[58ch]">
                Simulate exam scores across weighted components, lock manual grade overrides, and calculate the exact marks required in remaining finals to hold your target SGPA or degree CGPA.
              </p>
            </div>
            <div className="clay-well rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <span className="font-medium text-foreground">
                3-tier planning engine: Course, Semester, and Degree run-rate
              </span>
              <span className="font-mono tabular-nums font-semibold text-primary">
                Live sync
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            <div className="clay-surface rounded-3xl p-6 space-y-3">
              <div className="clay-well size-11 rounded-xl flex items-center justify-center text-warning">
                <CalendarCheck weight="duotone" className="size-5" />
              </div>
              <h3 className="text-lg font-bold tracking-tight">
                Attendance safety margins
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Track safe missable lectures and recovery streaks in real time before dropping below the 75% cutoff.
              </p>
            </div>

            <div className="clay-surface rounded-3xl p-6 space-y-3">
              <div className="clay-well size-11 rounded-xl flex items-center justify-center text-primary">
                <Robot weight="duotone" className="size-5" />
              </div>
              <h3 className="text-lg font-bold tracking-tight">
                Grounded AI copilot & OCR
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Parse marksheets or PDF transcripts and ask study strategy questions grounded in your actual course data.
              </p>
            </div>
          </div>
        </section>

        {/* Secondary Capabilities Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="clay-surface rounded-[1.25rem] p-6 flex items-start gap-4">
            <div className="clay-well size-11 rounded-xl flex items-center justify-center text-primary shrink-0">
              <Sliders weight="duotone" className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold">Custom schemes & grade scales</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Support both 10-point and 4.0 grading thresholds alongside reusable course marking weight templates.
              </p>
            </div>
          </div>

          <div className="clay-surface rounded-[1.25rem] p-6 flex items-start gap-4">
            <div className="clay-well size-11 rounded-xl flex items-center justify-center text-primary shrink-0">
              <LockKey weight="duotone" className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold">Private student records</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your semesters, marks, notes, and career checklists stay scoped strictly to your authenticated account.
              </p>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="clay-well rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to set up your semester?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Sign in to create your first academic term or import an existing transcript.
            </p>
          </div>
          <Link href="/login" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
            Get started
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Lumos Academic Studio</span>
        <span>All academic records belong to you.</span>
      </footer>
    </div>
  );
}
