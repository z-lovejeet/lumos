"use client";

import { cn } from "@/lib/utils";
import { User, Robot, Lightning, Brain } from "@phosphor-icons/react";
import { motion } from "framer-motion";

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  source?: string; // 'rule', 'llm-gemini', 'llm-groq', 'error'
}

export function MessageBubble({ role, content, source }: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className={cn("flex w-full mb-5", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn(
        "flex max-w-[85%] rounded-2xl p-4 gap-3",
        isUser ? "bg-primary text-primary-foreground shadow-sm ml-12" : "clay-well mr-12"
      )}>

        {!isUser && (
          <div className="flex-shrink-0 mt-0.5">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Robot className="h-4 w-4" weight="duotone" />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1 w-full">
          <div className="text-sm whitespace-pre-wrap leading-relaxed">
            {content}
          </div>

          {!isUser && source && (
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
              {source === 'rule' && <><Lightning className="h-3 w-3 text-secondary-accent" weight="fill" /> Instant Calculation</>}
              {source.startsWith('llm') && <><Brain className="h-3 w-3 text-primary" weight="duotone" /> AI Generated ({source.replace('llm-', '')})</>}
              {source === 'error' && <span className="text-destructive">System Error</span>}
            </div>
          )}
        </div>

        {isUser && (
          <div className="flex-shrink-0 mt-0.5">
            <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
              <User className="h-4 w-4" weight="bold" />
            </div>
          </div>
        )}

      </div>
    </motion.div>
  );
}
