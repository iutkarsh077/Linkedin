"use client";

import { useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ChatInput({ onSend, disabled, placeholder }) {
  const textareaRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    const value = textareaRef.current?.value?.trim();
    if (!value || disabled) return;

    onSend(value);
    if (textareaRef.current) {
      textareaRef.current.value = "";
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function handleInput() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-border bg-card p-3"
    >
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          rows={1}
          disabled={disabled}
          placeholder={placeholder}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          className={cn(
            "min-h-11 max-h-[120px] flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-sm",
            "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        />
        <Button
          type="submit"
          variant="linkedin"
          size="icon"
          disabled={disabled}
          className="size-11 shrink-0 rounded-full"
          aria-label="Send message"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </form>
  );
}
