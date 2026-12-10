"use client";

import { Button } from "@/components/ui/button";

interface SuggestedQueriesProps {
  onSelect: (query: string) => void;
}

export function SuggestedQueries({ onSelect }: SuggestedQueriesProps) {
  const queries = [
    "What is my current SGPA?",
    "Am I at risk of failing?",
    "Best subject to improve?",
    "Can I get 8.5 SGPA?",
    "How to increase my SGPA?",
    "What should I focus on?"
  ];

  return (
    <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-2">
      {queries.map((q, i) => (
        <Button
          key={i}
          variant="outline"
          size="sm"
          className="text-xs h-8 px-3.5"
          onClick={() => onSelect(q)}
        >
          {q}
        </Button>
      ))}
    </div>
  );
}
