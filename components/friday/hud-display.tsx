"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface HudDisplayProps {
  status: "idle" | "listening" | "processing" | "speaking";
  transcript?: string;
  response?: string;
  activeIntent?: string;
}

export function HudDisplay({ status, transcript, response, activeIntent }: HudDisplayProps) {
  const [currentTime, setCurrentTime] = useState("");
  const [displayedResponse, setDisplayedResponse] = useState<string | undefined>(response);

  useEffect(() => {
    let isMounted = true;
    
    const updateTime = async () => {
      try {
        const timeResponse = await fetch("/api/time");
        if (timeResponse.ok && isMounted) {
          const data = await timeResponse.json();
          setCurrentTime(data.time);
        }
      } catch {
        // Fallback to server time if API fails
        if (isMounted) {
          const now = new Date();
          setCurrentTime(
            now.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })
          );
        }
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const statusConfig = {
    idle: {
      text: "STANDBY",
      color: "text-muted-foreground",
      glow: "",
    },
    listening: {
      text: "LISTENING",
      color: "text-primary",
      glow: "drop-shadow-[0_0_10px_rgba(0,220,255,0.8)]",
    },
    processing: {
      text: "PROCESSING",
      color: "text-amber-400",
      glow: "drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]",
    },
    speaking: {
      text: "SPEAKING",
      color: "text-emerald-400",
      glow: "drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]",
    },
  };

  const currentStatus = statusConfig[status];

  useEffect(() => {
    setDisplayedResponse(response);
  }, [response]);

  return (
    <div className="relative w-full">
      {/* Scan line effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="w-full h-px bg-primary animate-scan" />
      </div>

      {/* Main HUD container */}
      <div className="relative border border-primary/30 rounded-lg bg-card/50 backdrop-blur-sm overflow-hidden">
        {/* Top status bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-primary/20 bg-secondary/50">
          <div className="flex items-center gap-4">
            <div className={cn("flex items-center gap-2", currentStatus.color, currentStatus.glow)}>
              <div className={cn(
                "w-2 h-2 rounded-full",
                status === "idle" ? "bg-muted-foreground" : "bg-current animate-pulse"
              )} />
              <span className="font-mono text-xs tracking-widest">{currentStatus.text}</span>
            </div>
            {activeIntent && (
              <span className="font-mono text-xs text-muted-foreground">
                {"// "}{activeIntent.toUpperCase()}
              </span>
            )}
          </div>
          <div className="font-mono text-xs text-muted-foreground tracking-wider animate-flicker">
            {currentTime}
          </div>
        </div>

        {/* Content area */}
        <div className="p-6 min-h-[200px]">
          {/* User transcript */}
          {transcript && (
            <div className="mb-4">
              <div className="font-mono text-xs text-muted-foreground mb-1">{">"} USER INPUT</div>
              <p className="font-mono text-sm text-foreground/80">{transcript}</p>
            </div>
          )}

          {/* AI Response */}
          {response && (
            <div>
              <div className="font-mono text-xs text-primary mb-1">{">"} F.R.I.D.A.Y.</div>
              <p className="font-mono text-sm text-foreground leading-relaxed">
                {response}
                {status === "speaking" && (
                  <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse" />
                )}
              </p>
            </div>
          )}

          {/* Idle state */}
          {status === "idle" && !transcript && !response && (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <div className="font-mono text-xs text-muted-foreground mb-2">AWAITING VOICE COMMAND</div>
              <div className="font-mono text-lg text-primary animate-flicker">
                {"Say \"FRIDAY\" to activate"}
              </div>
            </div>
          )}
        </div>

        {/* Corner decorations */}
        <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-primary/50" />
        <div className="absolute top-0 right-0 w-4 h-4 border-r-2 border-t-2 border-primary/50" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-l-2 border-b-2 border-primary/50" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-primary/50" />
      </div>
    </div>
  );
}
