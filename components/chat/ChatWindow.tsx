"use client";

import { useState, useRef, useEffect } from "react";
import { MessageBubble } from "./MessageBubble";
import { SuggestedQueries } from "./SuggestedQueries";
import { PaperPlaneTilt, CircleNotch, ArrowsClockwise, Robot } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: string;
}

export function ChatWindow() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial history
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch('/api/ai/chat');
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch (e) {
        console.error("Failed to fetch chat history:", e);
      } finally {
        setIsFetchingHistory(false);
      }
    }
    fetchHistory();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          source: data.source
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        const errorMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.error || "Failed to process request.",
          source: 'error'
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Network error occurred.",
        source: 'error'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    // We don't have an API to delete all yet, just clear UI for now
    setMessages([]);
  };

  return (
    <div className="clay-surface flex flex-col min-h-[540px] h-[calc(100vh-11.5rem)] rounded-3xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:px-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center text-primary">
            <Robot className="h-5 w-5" weight="duotone" />
          </div>
          <div>
            <h2 className="font-semibold text-base flex items-center gap-2">
              Lumos Copilot
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">BETA</span>
            </h2>
            <p className="text-xs text-muted-foreground">AI Academic Assistant</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={clearChat} title="Clear Screen" aria-label="Clear chat">
          <ArrowsClockwise className="h-4 w-4" />
        </Button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {isFetchingHistory ? (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            <CircleNotch className="animate-spin w-5 h-5 mr-2" /> Loading history...
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4 max-w-md mx-auto text-center">
            <div className="clay-well w-16 h-16 rounded-3xl flex items-center justify-center text-primary mb-1">
              <Robot className="h-8 w-8" weight="duotone" />
            </div>
            <h3 className="font-semibold text-foreground text-lg">Welcome to Lumos Copilot</h3>
            <p className="text-sm">I can instantly analyze your grades, predict your SGPA, and recommend exactly what you need to study.</p>
            <div className="pt-4 w-full">
              <SuggestedQueries onSelect={sendMessage} />
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map(msg => (
              <MessageBubble key={msg.id} role={msg.role} content={msg.content} source={msg.source} />
            ))}

            {isLoading && (
              <div className="flex w-full mb-6 justify-start">
                <div className="clay-well flex max-w-[85%] rounded-2xl p-4 gap-3 mr-12">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Robot className="h-4 w-4" weight="duotone" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 w-full justify-center">
                    <div className="flex space-x-1.5 py-2">
                      <div className="w-2 h-2 bg-primary/45 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-2 h-2 bg-primary/45 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-2 h-2 bg-primary/45 rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 sm:px-6 border-t border-border/50 bg-muted/15">
        <div className="max-w-3xl mx-auto">
          {messages.length > 0 && !isLoading && (
            <div className="mb-3">
              <SuggestedQueries onSelect={sendMessage} />
            </div>
          )}
          <div className="relative flex items-end gap-2.5">
            <Textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about your SGPA, grades, or strategy..."
              className="min-h-[48px] max-h-[150px] resize-none py-3 px-4 rounded-2xl"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
            />
            <Button
              size="icon"
              className="h-12 w-12 rounded-full shrink-0"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              <PaperPlaneTilt className="h-5 w-5" weight="fill" />
            </Button>
          </div>
          <p className="text-center text-[11px] text-muted-foreground mt-2">
            AI can make mistakes. Always double-check important mathematical predictions.
          </p>
        </div>
      </div>

    </div>
  );
}
