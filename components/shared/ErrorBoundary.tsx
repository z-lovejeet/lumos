"use client";

import React from 'react';
import { Warning } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="border-destructive/35 w-full max-w-lg mx-auto mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Warning weight="duotone" className="size-5" />
              Something went wrong
            </CardTitle>
            <CardDescription>
              This section encountered an unexpected error and could not render.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="clay-well text-xs p-3.5 rounded-xl overflow-auto text-muted-foreground font-mono">
              <code>{this.state.error?.message || 'Unknown error'}</code>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              variant="outline"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="w-full"
            >
              Try again
            </Button>
          </CardFooter>
        </Card>
      );
    }

    return this.props.children;
  }
}
