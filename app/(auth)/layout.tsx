import Link from 'next/link'
import { ArrowLeft, GraduationCap } from '@phosphor-icons/react/ssr'
import { ThemeToggle } from '@/components/theme-toggle'
import { buttonVariants } from '@/components/ui/button'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-background text-foreground">
      <div className="fixed inset-0 z-0 bg-noise pointer-events-none" />

      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'gap-2' })}
        >
          <ArrowLeft className="size-4" />
          Lumos
        </Link>
        <ThemeToggle />
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center gap-2">
            <span className="clay-surface flex size-12 items-center justify-center rounded-2xl text-primary">
              <GraduationCap weight="duotone" className="size-6" />
            </span>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
