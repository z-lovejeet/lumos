'use client';

import { useState } from 'react';
import { ChartBar, CircleNotch } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/layout/PageHeader';
import { PYQAnalysisResult } from '@/lib/ai/pyq-analyzer';
import { toast } from 'sonner';

export default function PYQPage() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PYQAnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const lines = text.split('\n')
        .filter(l => l.trim().length > 15)
        .map(l => ({ text: l.trim() }));

      const res = await fetch('/api/ai/pyq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: lines }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setResult(data.data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to analyze PYQs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="PYQ Analyzer"
        description="Paste previous year questions to analyze topic weightage, frequency, and difficulty to prioritize revision."
      />

      <Card className="clay-surface">
        <CardHeader>
          <CardTitle>Input Questions</CardTitle>
          <CardDescription>Paste the raw text of question papers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Q1. Explain the differences between TCP and UDP.&#10;Q2. What is a binary search tree?"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[200px]"
          />
          <Button onClick={handleAnalyze} disabled={loading || !text.trim()} className="w-full gap-2">
            {loading ? <><CircleNotch className="w-4 h-4 animate-spin" /> Analyzing...</> : 'Analyze Topic Weightage'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="clay-surface md:col-span-1">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ChartBar className="w-5 h-5 text-primary" weight="duotone" />
                Topic Importance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {result.importanceRanking.map((item, i) => (
                  <div key={i} className="clay-well flex items-center justify-between px-3 py-2 rounded-xl">
                    <span className="font-medium text-sm capitalize">{item.topic}</span>
                    <Badge variant={i < 3 ? 'default' : 'secondary'} className="tabular-nums">Score: {item.score}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="clay-surface md:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Tagged Questions</CardTitle>
              <CardDescription>AI-classified difficulty and topics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.questions.map((q, i) => (
                <div key={i} className="clay-well p-3.5 rounded-2xl space-y-2">
                  <p className="text-sm font-medium">{q.text}</p>
                  <div className="flex gap-2 items-center flex-wrap">
                    <Badge variant={
                      q.difficulty === 'Hard' ? 'destructive' :
                      q.difficulty === 'Medium' ? 'default' : 'secondary'
                    }>
                      {q.difficulty}
                    </Badge>
                    {q.topics.map((t, idx) => (
                      <Badge key={idx} variant="outline" className="capitalize">{t}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
