import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { PageTransition } from '@/components/motion/PageTransition'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-[100dvh] w-full bg-background relative">
      {/* Subtle fixed ceramic grain overlay */}
      <div className="fixed inset-0 z-0 bg-noise pointer-events-none" />

      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 md:pl-64 lg:pl-72 pt-16 relative z-10">
        <Header />
        <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  )
}
