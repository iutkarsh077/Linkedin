"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatMessageList } from "@/components/chat/ChatMessageList";
import { ChatInput } from "@/components/chat/ChatInput";
import { cn } from "@/lib/utils";

const WELCOME_MESSAGE = {
  role: "assistant",
  content: `Hi! I'm your **career assistant**. I can help with career growth, explain what's on your profile, and answer general professional questions.

**Try asking:**
- How can I grow in my current role?
- Summarize my profile strengths
- Tips to improve my headline`,
};

const MAX_MESSAGES = 30;

export function CareerChatbot() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (!cancelled) {
          setIsAuthenticated(res.ok);
        }
      } catch {
        if (!cancelled) setIsAuthenticated(false);
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    }

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  const closePanel = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;

    function onKeyDown(e) {
      if (e.key === "Escape") closePanel();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closePanel]);

  async function handleSend(text) {
    const userMessage = { role: "user", content: text };
    const nextMessages = [...messages, userMessage].slice(-MAX_MESSAGES);

    setMessages(nextMessages);
    setError(null);
    setIsLoading(true);

    const apiMessages = nextMessages.filter((m) => m.role !== "system");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get a response");
      }

      setMessages((prev) =>
        [...prev, data.message].slice(-MAX_MESSAGES)
      );
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }

  if (!authChecked || !isAuthenticated) {
    return null;
  }

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close chat overlay"
          className="fixed inset-0 z-40 bg-black/30"
          onClick={closePanel}
        />
      )}

      {isOpen && (
        <aside
          className={cn(
            "fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col",
            "border-l border-border bg-card shadow-xl"
          )}
          role="dialog"
          aria-label="Career assistant"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bot className="size-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Career Assistant
                </h2>
                <p className="text-xs text-muted-foreground">
                  Career growth & professional advice
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="linkedinGhost"
              size="icon"
              className="size-9 rounded-full"
              onClick={closePanel}
              aria-label="Close career assistant"
            >
              <X className="size-5" />
            </Button>
          </header>

          {error && (
            <div
              className="mx-4 mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {error}
            </div>
          )}

          <ChatMessageList messages={messages} isLoading={isLoading} />

          <ChatInput
            onSend={handleSend}
            disabled={isLoading}
            placeholder="Ask about your career..."
          />
        </aside>
      )}

      {!isOpen && (
        <Button
          type="button"
          variant="linkedin"
          size="icon"
          className="fixed bottom-6 right-6 z-50 size-14 rounded-full shadow-lg"
          onClick={() => setIsOpen(true)}
          aria-label="Open career assistant"
        >
          <Bot className="size-6" />
        </Button>
      )}
    </>
  );
}
