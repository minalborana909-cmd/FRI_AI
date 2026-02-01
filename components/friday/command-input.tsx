"use client";

import { useState, useCallback, KeyboardEvent } from "react";
import { Send, Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandInputProps {
  onSubmit: (command: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function CommandInput({ onSubmit, disabled, placeholder = "Type a command..." }: CommandInputProps) {
  const [input, setInput] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = useCallback(() => {
    if (input.trim() && !disabled) {
      onSubmit(input.trim());
      setInput("");
    }
  }, [input, disabled, onSubmit]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Toggle button for keyboard input */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded border transition-all duration-300",
          isExpanded
            ? "border-primary/50 bg-primary/10 text-primary"
            : "border-primary/20 text-muted-foreground hover:border-primary/40 hover:text-foreground"
        )}
      >
        <Keyboard className="w-4 h-4" />
        <span className="font-mono text-xs">
          {isExpanded ? "HIDE KEYBOARD" : "USE KEYBOARD"}
        </span>
      </button>

      {/* Input field */}
      <div
        className={cn(
          "w-full max-w-xl overflow-hidden transition-all duration-300",
          isExpanded ? "max-h-20 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="flex items-center gap-2 mt-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder={placeholder}
              className={cn(
                "w-full px-4 py-2 rounded border bg-card/50 backdrop-blur-sm font-mono text-sm",
                "border-primary/30 text-foreground placeholder:text-muted-foreground",
                "focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all duration-200"
              )}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground/50">
              ENTER
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={disabled || !input.trim()}
            className={cn(
              "p-2 rounded border transition-all duration-200",
              input.trim() && !disabled
                ? "border-primary/50 bg-primary/20 text-primary hover:bg-primary/30"
                : "border-primary/20 text-muted-foreground/50 cursor-not-allowed"
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
