import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  GraduationCap,
  Sliders,
  Sparkle,
} from "@phosphor-icons/react/ssr";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-background text-foreground overflow-x-hidden">
      <div className="fixed inset-0 z-0 bg-noise pointer-events-none" />

      {/* Top Ceramic Header */}
      <header className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold text-lg tracking-tight"
        >
          <span className="clay-surface flex size-10 items-center justify-center rounded-xl text-primary">
            <GraduationCap weight="duotone" className="size-5" />
          </span>
          <span>Lumos</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/about"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            About
          </Link>
          <ThemeToggle />
          <Link
            href="/login"
            className={buttonVariants({ size: "default" })}
          >
            Sign in
            <ArrowRight className="size-4" />
          </Link>
        </nav>
      </header>

      {/* Asymmetric Split Editorial Hero */}
      <main className="relative z-10 flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <span className="clay-well inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkle weight="duotone" className="size-3.5" />
              Studio Academic OS
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.08] text-balance">
              Plan every semester with calm mathematical clarity.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-[46ch] leading-relaxed text-pretty">
              Track live grades, forecast SGPA targets, guard attendance buffers, and test exam scenarios in one quiet workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className={buttonVariants({ size: "lg" })}
              >
                Open workspace
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Explore capabilities
              </Link>
            </div>
          </div>

          {/* Right Sculpted Clay Preview Tray */}
          <div className="lg:col-span-6">
            <div className="clay-well rounded-3xl p-4 sm:p-6 space-y-4">
              {/* Primary SGPA Tile */}
              <div className="clay-surface rounded-[1.25rem] p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">
                      Active semester projection
                    </p>
                    <div className="mt-1 flex items-baseline gap-2.5">
                      <span className="font-mono tabular-nums text-4xl font-bold tracking-tight text-foreground">
                        8.94
                      </span>
                      <span className="text-xs font-semibold text-primary">
                        +0.28 above target
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                    Semester 5
                  </span>
                </div>

                {/* Weight progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Evaluated weight</span>
                    <span className="font-mono tabular-nums font-medium text-foreground">
                      68% complete
                    </span>
                  </div>
                  <div className="clay-well h-2.5 w-full rounded-full overflow-hidden p-0.5">
                    <div className="h-full w-[68%] rounded-full bg-primary" />
                  </div>
                </div>
              </div>

              {/* Paired Ceramic Micro-Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="clay-surface rounded-[1.25rem] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Attendance buffer
                    </span>
                    <span className="clay-well flex size-8 items-center justify-center rounded-xl text-primary">
                      <CalendarCheck weight="duotone" className="size-4" />
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-foreground">
                    +4 classes
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Safe leave margin above the 75% requirement.
                  </p>
                </div>

                <div className="clay-surface rounded-[1.25rem] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Final exam target
                    </span>
                    <span className="clay-well flex size-8 items-center justify-center rounded-xl text-warning">
                      <Sliders weight="duotone" className="size-4" />
                    </span>
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-foreground">
                    78 / 100
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Minimum score to lock an A+ in Algorithms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
