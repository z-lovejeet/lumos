'use client'

import { useEffect } from 'react'
import { Warning, ArrowCounterClockwise } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container flex items-center justify-center min-h-[400px]">
      <Card className="clay-surface border-destructive/30 w-full max-w-lg mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Warning className="h-5 w-5" weight="duotone" />
            Something went wrong
          </CardTitle>
          <CardDescription>
            An unexpected error occurred while loading this subject.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="clay-well p-4 text-sm text-muted-foreground overflow-auto font-mono">
            <code>{error.message || 'Unknown error'}</code>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={() => reset()} className="w-full gap-2">
            <ArrowCounterClockwise className="h-4 w-4" />
            Try Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
